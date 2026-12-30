"""One writer. Only signed public ID7 releases. Never delete or overwrite an asset."""
import io, json, os, re, tarfile, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
from pathlib import Path
from urllib.parse import quote, urljoin
from core import APP, LOCAL, PUBLIC, ROOT, candidate, compare, digest, parse, parts, require, signed, unique, verified, version
from github import CAT, DOWNLOAD, fetch
from docs import FILES, HOME, body, overview
from audit import prepare, validate
from origins import verify_receipt

STORE='https://elet-updates.elet.ai/store/id7/catalog.json'
OTA='https://elet-updates.elet.ai/id7/catalog.json'
SHORT='https://elet.ai/7'
RU='https://ru.elet.ai/7'
RELAY = {OTA: PUBLIC+'id7/ota.json', STORE: PUBLIC+'id7/store.json', SHORT: PUBLIC+'id7/short.json'}
CANON='catalog.json'
MAIN='refs/heads/main'
ID7='refs/heads/id7'
MIN='0.4.100'
BASE=parse((ROOT/'base.json').read_bytes())


def save(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
        f.write(data)
        f.flush()
        os.fsync(f.fileno())
    os.replace(f.name,path)
    fd=os.open(path.parent,os.O_RDONLY)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


def tag_of(doc):
    return 'v'+parts(doc)[APP]['version']


def route(doc, base):
    result=deepcopy(doc)
    for name,row in parts(result).items():
        if name in LOCAL:
            a=row['artifact']
            a['url']=base+(quote(a['name'],safe='') if base.startswith(DOWNLOAD) else a['name'])
    return result


def dump(doc):
    return (json.dumps(doc,ensure_ascii=False,indent=2,allow_nan=False)+'\n').encode()


def render(doc):
    return dump(route(doc,DOWNLOAD+tag_of(doc)+'/'))


def asset_ok(asset, data):
    require(asset['state']=='uploaded' and asset['digest']=='sha256:'+digest(data)
            and asset['size']==len(data),'uploaded asset mismatch')


def origins(doc, raw, get=fetch, proof=None):
    # The publisher checks client-facing URLs directly. Hosted jobs use the
    # exact HTTPS readers plus an independent Store and the publisher receipt.
    hosted = proof is not None
    for url,base in [(OTA,None),(STORE,''),(SHORT,urljoin(STORE,'.')),(RU,PUBLIC)]:
        source = RELAY.get(url,url) if hosted else url
        try:
            data=get(source)
        except RuntimeError as error:
            raise RuntimeError('Catalog read failed at '+source) from error
        if url==OTA:
            require(data==raw,'live OTA differs at '+source)
        else:
            # Existing sources can switch to the exact GitHub catalog after
            # all versioned assets are live. RU remains an independent mirror.
            expected = route(doc,base)
            if url in (STORE,SHORT) and data == render(doc):
                continue
            require(parse(data)==expected,'Store does not match signed release at '+source)
    if hosted:
        proof()
        print('Verified live OTA, Store and /7 via HTTPS relay and independent Store.')


def audit_app(raw, version_text, read_source):
    with tarfile.open(fileobj=io.BytesIO(raw),mode='r:gz') as t:
        members={}
        total=0
        for member in t:
            p=Path(member.name)
            total+=member.size
            require(total<=160*1024*1024 and len(members)<4000 and
                    (member.isfile() or member.isdir()) and not p.is_absolute() and
                    '..' not in p.parts and str(p) not in members,'invalid package structure')
            require(not re.search(r'(^|/)(\.git|\.env|\.ssh|oap-sdk|\.DS_Store)(/|$)|\.(pem|key|sqlite|log|bak)$',member.name,re.I),'unexpected file')
            members[str(p)]=member
            if member.isfile():
                data=t.extractfile(member).read()
                require(not re.search(rb'-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{40,}|gh[pousr]_[A-Za-z0-9]{36}|/(?:Users|home)/[^/\s]{1,60}/',data),'sensitive content')
        manifest=parse(t.extractfile('package/package.json').read())
        require((manifest['name'],manifest['version'])==(APP,version_text),'package identity')
        for f in ['licenses/NOTICE.txt','licenses/FFmpeg-rebuild.txt','hardware-video.js','mgyi.js']:
            data=t.extractfile('package/javascript/'+f).read()
            require(data.strip(),'missing notice')
            if f.endswith('.js'):
                require(data==read_source('video-service/apps/rezka_touch/'+f),'playback source update needed')


def local_assets(doc):
    return {row['artifact']['name']:row['artifact'] for key,row in parts(doc).items() if key in LOCAL}


def asset_map(row,doc,complete):
    tag=tag_of(doc)
    require(row['tag_name']==tag and row['prerelease'],'expected beta release')
    actual=unique([(a['name'],a) for a in row['assets']])
    expected=local_assets(route(doc,DOWNLOAD+tag+'/'))
    require(set(actual)<=set(expected),'unexpected release assets')
    for name,a in actual.items():
        spec=expected[name]
        require(a['state']=='uploaded' and a['size']==spec['size'] and a['digest']=='sha256:'+spec['sha256']
                and (row['draft'] or a['browser_download_url']==spec['url']),'release asset drift')
    if complete:
        require(set(actual)==set(expected) and not row['draft'],'incomplete beta')
    return actual


def check_downloads(doc, get=fetch):
    def one(row):
        spec=row['artifact']
        verified(get(spec['url'],spec['size'],True),spec)
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(one,route(doc,DOWNLOAD+tag_of(doc)+'/')['components']))


def repair(gh,state):
    # A previous interruption may have occurred between the two rename calls.
    journal=state/'switch.json'
    if not journal.exists():
        # A fresh Actions runner has no local journal. The retained asset
        # records both the previous digest and the staged asset's unique ID.
        entries=gh.index()
        if CANON in entries:
            return
        pending={a['id']:a for name,a in entries.items()
                 if re.fullmatch(r'pending-[0-9a-f]{64}\.bin',name)}
        pairs=[]
        for name,old in entries.items():
            match=re.fullmatch(r'previous-([0-9a-f]{64})-([1-9][0-9]*)\.bak',name)
            if match and int(match[2]) in pending:
                pairs.append((old,match[1],pending[int(match[2])]))
        require(len(pairs)==1,'missing or ambiguous catalog recovery pair')
        old,expected,staged=pairs[0]
        require(old['size']<=32768 and staged['size']<=32768,'recovery size')
        data=gh.read_asset(old)
        asset_ok(old,data)
        require(digest(data)==expected and data==render(parse(data)),'recovery digest')
        require(staged['name']=='pending-'+digest(gh.read_asset(staged))+'.bin','recovery stage')
        require(CANON not in gh.index(),'concurrent recovery')
        gh.rename(old,CANON)
        active=gh.index()[CANON]
        require(active['id']==old['id'] and gh.read_asset(active)==data,'recovery readback')
        return
    txn=parse(journal.read_bytes())
    assets=gh.index()
    if CANON not in assets:
        old=assets[txn['backup']]
        require(old['id']==txn['previous'] and old['digest']==txn['digest'],'recovery conflict')
        gh.rename(old,CANON)
        assets=gh.index()
    require(assets[CANON]['id'] in (txn['previous'],txn['next']),'unexpected catalog after rename')
    expected=txn['digest'] if assets[CANON]['id']==txn['previous'] else txn['new_digest']
    require(assets[CANON]['digest']==expected and 'sha256:'+digest(gh.read_asset(assets[CANON]))==expected,
            'catalog recovery digest')
    os.replace(journal,state/('switch-'+str(txn['next'])+'.done'))


def switch(gh,state,old,new,guard):
    require(old!=new,'no change')
    entries=gh.index()
    previous=entries[CANON]
    asset_ok(previous,old)
    pending='pending-'+digest(new)+'.bin'
    if pending not in entries:
        gh.upload('catalog',pending,new)
    staged=gh.index()[pending]
    backup='previous-'+digest(old)+'-'+str(staged['id'])+'.bak'
    require(backup not in entries,'backup collision')
    asset_ok(staged,new)
    require(gh.read_asset(staged)==new,'staged catalog bytes')
    save(state/(digest(old)+'.json'),old)
    guard()
    current=gh.index()
    require(current[CANON]['id']==previous['id'] and current[pending]['id']==staged['id'],'catalog race')
    asset_ok(current[CANON],old)
    save(state/'switch.json',dump(dict(backup=backup,previous=previous['id'],next=staged['id'],digest=previous['digest'],new_digest=staged['digest'])))
    try:
        gh.rename(previous,backup)
        gh.rename(staged,CANON)
    finally:
        repair(gh,state)
    asset_ok(gh.index()[CANON],new)


def sync(gh,state,apply=False,full=False,clock=time.time,web=fetch):
    def phase(name):
        if apply:
            print('Step',name,flush=True)
            save(state/'phase.json',dump(dict(step=name,at=int(clock()))))
    if apply:
        phase('verify')
        # Restore an interrupted catalog switch even if a later document check fails.
        repair(gh,state)
    refs=gh.heads()
    head,main=refs[ID7],refs[MAIN]
    if apply and os.environ.get('GITHUB_ACTIONS')=='true':
        require(main==os.environ['GITHUB_SHA'],'main changed before publication')
    raw=gh.snapshot(head,'ota.json')
    store=gh.snapshot(head,CANON)
    doc=candidate(raw,store,clock())
    ota=signed(raw,clock())
    tag=tag_of(doc)
    v=tag[1:]
    require(version(v)>=version(MIN),'release floor')
    # Never republish a different codec without its matching public source.
    require(parts(doc)['rezka-video-d']['artifact']['sha256']==parts(BASE)['rezka-video-d']['artifact']['sha256'],
            'video-service sources need review')
    proof=None
    if os.environ.get('GITHUB_ACTIONS')=='true':
        proof=lambda: verify_receipt(gh,head,doc,raw)
    origins(doc,raw,web,proof)
    rows=gh.releases()
    require(rows['catalog']['id']==CAT,'wrong catalog release')
    versions=[version(k[1:]) for k in set(rows)|{key[10:] for key in refs if key.startswith('refs/tags/')}
              if re.fullmatch(r'v\d+\.\d+\.\d+',k)]
    require(versions and max(versions)<=version(v),'newer release or tag exists')
    files={f:gh.snapshot(main,f,262144).decode() for f in FILES}
    public=overview(files['README.md'])
    target_files=prepare(files,ota,doc,refs)
    old=gh.read_asset(gh.index()[CANON])
    current=parse(old)
    require(render(current)==old,'unexpected active catalog format')
    previous=route(current,PUBLIC)
    changed=compare(previous,doc)
    require(changed or render(doc)==old,'same version mutation')
    r=rows.get(tag)
    if r:
        asset_map(r,doc,not r['draft'])
    if public==v and v!=MIN:
        require(r and r['body'].strip()==body(ota).strip() and
                refs['refs/tags/'+tag]==r['target_commitish'],'current release metadata')
    if not apply:
        require(not changed and r and not r['draft'] and public==v,'not synchronized')
    require(not changed or public==tag_of(current)[1:],'unexpected previous docs')
    require(not changed or web(DOWNLOAD+'catalog/'+CANON,32768,True)==old,'stale previous catalog')
    if changed:
        prevtag=tag_of(current)
        asset_map(rows[prevtag],current,True)
        payload={}
        for name,spec in local_assets(doc).items():
            data=verified(gh.snapshot(head,name,spec['size']),spec)
            if name.startswith(APP+'@'):
                audit_app(data,v,lambda f:gh.snapshot(main,f,262144))
            payload[name]=data
        require(gh.heads()==refs,'repository changed')
        phase('stage')
        if not r:
            require('refs/tags/'+tag not in refs and target_files,'tag exists')
            target=gh.commit(main,target_files,tag)
            gh.check_commit(main,target,target_files)
            r=gh.draft(tag,target,body(ota))
        require(r['body'].strip()==body(ota).strip(),'unmanaged beta')
        gh.check_commit(main,r['target_commitish'],target_files)
        if r['draft']:
            existing=asset_map(r,doc,False)
            for name,data in payload.items():
                if name not in existing:
                    gh.upload(tag,name,data)
            r=gh.releases()[tag]
            uploaded=asset_map(r,doc,False)
            require(r['draft'] and set(uploaded)==set(payload),'draft assets')
            for name,a in uploaded.items():
                require(gh.read_asset(a)==payload[name],'draft bytes')
            now=gh.heads()
            tagref='refs/tags/'+tag
            require(now.get(tagref,r['target_commitish'])==r['target_commitish'] and
                    (now==refs or now==dict(refs,**{tagref:r['target_commitish']})),
                    'branch or tags changed during staging')
            require(r['body'].strip()==body(ota).strip() and r['prerelease'],'draft changed')
            gh.check_commit(main,r['target_commitish'],target_files)
            signed(raw,clock())
            origins(doc,raw,web,proof)
            phase('publishing-beta')
            r=gh.publish(r)
        asset_map(r,doc,True)
    require(r and not r['draft'],'missing public beta')
    ref='refs/tags/'+tag
    dest=gh.heads()[ref]
    if target_files:
        require(r['body'].strip()==body(ota).strip() and dest==r['target_commitish'],'tag target')
        gh.check_commit(main,dest,target_files)
    if changed or target_files or full:
        phase('verifying-downloads')
        check_downloads(doc,web)
    def guard():
        now=gh.heads()
        require(now[MAIN]==main and now[ID7]==head and now[ref]==dest,'concurrent publication')
        require(now=={**refs,MAIN:main,ref:dest},'concurrent tag')
        asset_map(gh.releases()[tag],doc,True)
        signed(raw,clock())
        origins(doc,raw,web,proof)
    if changed:
        phase('switching-catalog')
        switch(gh,state,old,render(doc),guard)
    require(web(DOWNLOAD+'catalog/'+CANON,32768,True)==render(doc),'catalog CDN mismatch')
    if target_files:
        phase('updating-docs')
        guard()
        gh.advance(dest)
        main=dest
        files=target_files
    cat=gh.releases()['catalog']
    prefix=HOME+'/releases/tag/'
    url=prefix+tag
    if url+')' not in cat['body']:
        text,n=re.subn(re.escape(prefix)+r'v\d+\.\d+\.\d+(?=\))',url,cat['body'])
        require(apply and n==1 and cat['id']==CAT,'catalog description needs review')
        guard()
        gh.catalog_notes(text)
    phase('verifying-publication')
    final=gh.heads()
    require(final[ID7]==head and final[MAIN]==main and final[ref]==dest,'final refs')
    require(gh.read_asset(gh.index()[CANON])==render(doc),'final catalog')
    after=gh.releases()
    require(url+')' in after['catalog']['body'],'catalog release link')
    asset_map(after[tag],doc,True)
    for f,expected in files.items():
        require(gh.snapshot(main,f,262144)==expected.encode(),'public docs readback')
    validate(files,ota,doc,final)
    phase('complete')
    return dict(target=dest,status='published' if changed else 'current',version=v,main=main,id7=head,
                catalog=digest(render(doc)),expires=ota['expires'])
