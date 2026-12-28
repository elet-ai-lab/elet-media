"""Fixed GitHub target. Only the GitHub CLI subprocess receives the job token."""
import os, re, json, subprocess, tempfile
from pathlib import Path
import hashlib
from urllib.parse import quote
from core import compact, digest, require, unique

REPO = 'elet-ai-lab/elet-media'
BASE = 'https://github.com/'+REPO
DOWNLOAD = BASE+'/releases/download/'
GH = '/usr/bin/gh' if Path('/usr/bin/gh').is_file() else '/opt/homebrew/bin/gh'
CAT = 500040283
ENV = dict(PATH='/usr/bin:/bin:/opt/homebrew/bin', HOME=str(Path.home()),
           GH_HOST='github.com', GH_NO_UPDATE_NOTIFIER='1', GH_PROMPT_DISABLED='1',
           GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_NOSYSTEM='1', GIT_TERMINAL_PROMPT='0',
           LC_ALL='C', LANG='C')


def cmd(argv, body=b'', timeout=100):
    env = ENV.copy()
    if argv[0] == GH and os.environ.get('GH_TOKEN'):
        env['GH_TOKEN'] = os.environ['GH_TOKEN']
    proc = subprocess.run(argv, env=env, cwd='/', input=body, capture_output=True, timeout=timeout)
    if proc.returncode:
        # Never print a signed redirect, request headers, or process environment.
        code = re.search(rb'(?:HTTP |returned error: )([0-9]{3})', proc.stderr)
        detail = ' HTTP '+code[1].decode() if code else ''
        raise RuntimeError(Path(argv[0]).name+' failed '+str(proc.returncode)+detail)
    return proc.stdout


def fetch(url, limit=32768, redirects=False):
    flags = ['-L','--proto-redir','=https','--max-redirs','5'] if redirects else []
    raw = cmd(['/usr/bin/curl','-q','-fsS','--proto','=https','--connect-timeout','12',
               '--max-time','180','--max-filesize',str(limit),*flags,url], timeout=190)
    require(0 < len(raw) <= limit, 'unexpected download size')
    return raw


def check_id(value):
    require(isinstance(value,int) and value>0,'GitHub ID')
    return str(value)


class GitHub:
    def __init__(self, write=False):
        self.write = write

    def api_user(self):
        return json.loads(cmd([GH,'api','--hostname','github.com','user']))['id']

    def api(self, path, method='GET', obj=None):
        require(self.write or method=='GET','read-only')
        args=[GH,'api','--hostname','github.com','repos/'+REPO+'/'+path,'-X',method]
        if obj is not None:
            args.extend(['--input','-'])
        result=cmd(args, compact(obj) if obj is not None else b'')
        if path=='dispatches' and method=='POST' and not result:
            return None
        return json.loads(result)

    def heads(self):
        raw=cmd(['/usr/bin/git','-c','http.followRedirects=false','ls-remote',BASE+'.git',
                 'refs/heads/main','refs/heads/id7','refs/tags/catalog','refs/tags/v*'])
        result=unique([(line.split()[1],line.split()[0]) for line in raw.decode().splitlines()])
        require(all(re.fullmatch('[a-f0-9]{40}',sha) for sha in result.values()),'remote SHA')
        require(result['refs/tags/catalog']=='c5e299cbf441f4b5e64bd99e8910a2d2789d1fe1','index tag moved')
        return result

    def snapshot(self, sha, name, size=32768):
        require(re.fullmatch('[a-f0-9]{40}',sha) and '..' not in name.split('/'), 'invalid snapshot')
        path='repos/'+REPO+'/contents/'+quote(name,safe='/')+'?ref='+sha
        # The +json representation is not binary-safe with some CLI versions.
        data=cmd([GH,'api','--hostname','github.com',path,'-H','Accept: application/vnd.github.raw'])
        require(0 < len(data) <= size, 'snapshot size')
        return data

    def releases(self):
        rows=[]
        for i in range(1,101):
            page=self.api('releases?per_page=100&page='+str(i))
            rows.extend(page)
            if len(page)<100:
                return unique([(r['tag_name'],r) for r in rows])
        raise ValueError('release pagination')

    def index(self):
        row=self.api('releases/'+str(CAT))
        require(row['tag_name']==row['name']=='catalog' and not any(row[k] for k in ('draft','prerelease','immutable')), 'catalog identity')
        entries=[]
        for i in range(1,101):
            page=self.api('releases/'+str(CAT)+'/assets?per_page=100&page='+str(i))
            entries.extend(page)
            if len(page)<100:
                return unique([(a['name'],a) for a in entries])
        raise ValueError('asset pagination')

    def read_asset(self, asset):
        raw=cmd([GH,'api','--hostname','github.com','repos/'+REPO+'/releases/assets/'+check_id(asset['id']),
                 '-H','Accept: application/octet-stream'])
        require(len(raw)==asset['size'] and 'sha256:'+digest(raw)==asset['digest'],'asset readback')
        return raw

    def upload(self, tag, name, raw):
        require(self.write and re.fullmatch('[a-z0-9_.@-]+',name) and not name.startswith('.'),'upload')
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/name
            path.write_bytes(raw)
            cmd([GH,'release','upload',tag,str(path),'-R',REPO],timeout=240)

    def rename(self, asset, name):
        return self.api('releases/assets/'+check_id(asset['id']),'PATCH',{'name':name})

    def commit(self, parent, changes, tag, *, renewal=False):
        if renewal:
            require(set(changes)=={'ota.json'}, 'mirror files')
        tree=self.api('git/commits/'+parent)['tree']['sha']
        files=[dict(path=k,mode='100644',type='blob',content=v) for k,v in changes.items()]
        result=self.api('git/trees','POST',dict(base_tree=tree,tree=files))
        message = 'Renew signed ID7 metadata for '+tag if renewal else 'Document Elet Media '+tag+' for iDrive 7'
        data=dict(message=message,tree=result['sha'],parents=[parent],
                  author={'name':'Elet Media','email':'elet-ai-lab@users.noreply.github.com'},
                  committer={'name':'Elet Media','email':'elet-ai-lab@users.noreply.github.com'})
        return self.api('git/commits','POST',data)['sha']

    def check_commit(self, parent, target, changes):
        row=self.api('commits/'+target)
        require([p['sha'] for p in row['parents']]==[parent] and
                {f['filename'] for f in row['files']}==set(changes) and
                all(f['status']=='modified' for f in row['files']), 'unexpected commit diff')
        for f in row['files']:
            b=changes[f['filename']].encode()
            require(hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==f['sha'],'commit content')

    def advance(self, sha):
        self.api('git/refs/heads/main','PATCH',{'sha':sha,'force':False})

    def draft(self, tag, target, body):
        return self.api('releases','POST',dict(tag_name=tag,target_commitish=target,
                        name='Elet Media '+tag[1:]+' · Open beta for BMW iDrive 7',
                        body=body,draft=True,prerelease=True,make_latest='false'))

    def publish(self, row):
        return self.api('releases/'+check_id(row['id']),'PATCH',dict(draft=False,prerelease=True,make_latest='false'))

    def catalog_notes(self, text):
        self.api('releases/'+str(CAT),'PATCH',dict(body=text,make_latest='false'))
