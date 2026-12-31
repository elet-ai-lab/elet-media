"""Check the current or proposed release copy before publishing. No network writes."""
import re
from urllib.parse import unquote, urlsplit

from core import APP, ROOT, candidate, parts, require, signed, version
from docs import END, FILES, HOME, MARK, body, docs, overview, plain

WORKFLOW = HOME+'/actions/workflows/id7-releases.yml'
BADGE = f'[![ID7 release checks]({WORKFLOW}/badge.svg?branch=main)]({WORKFLOW})'
SITE = ROOT.parent.parent


def anchors(text):
    result = set(re.findall(r'<a (?:name|id)="([^"]+)"', text))
    for title in re.findall(r'^#{1,6} +(.+)$',text,re.M):
        slug = re.sub(r'[^\w -]', '',title.strip().lower()).replace(' ','-')
        result.add(slug)
    return result


def links(files, refs, current):
    pages = dict(files)
    for name in ('PRIVACY.md','SECURITY.md','CONNECTION.md'):
        pages[name] = (SITE/name).read_text(encoding='utf8')
    sections = {name:anchors(text) for name,text in pages.items()}
    count = 0
    for name,text in pages.items():
        targets = re.findall(r'\]\(([^ )\n]+)\)',text)
        targets += re.findall(r'(?:href|src|srcset)="([^"]+)"',text)
        for target in targets:
            reason = name+' has a broken link to '+target
            url = urlsplit(target)
            if target.startswith(HOME+'/'):
                rel = url.path.split('/elet-media/',1)[1]
                tag = re.match(r'(?:releases/tag|blob|tree)/(v[0-9.]+)(?:/|$)',rel)
                if tag:
                    require(tag[1]=='v'+current or 'refs/tags/'+tag[1] in refs,reason)
                if rel=='issues/new':
                    require(url.query in ('template=01-playback.yml','template=02-setup.yml')
                            and (SITE/'.github/ISSUE_TEMPLATE'/url.query[9:]).is_file(),reason)
                if rel.startswith('actions/workflows/'):
                    require(target in (WORKFLOW,WORKFLOW+'/badge.svg?branch=main')
                            and (SITE/'.github/workflows/id7-releases.yml').is_file(),reason)
                count+=1
                continue
            if url.scheme:
                require(url.scheme in ('https','mailto'),reason)
                continue
            path = unquote(url.path) or name
            require(not url.netloc and not path.startswith('/') and '..' not in path.split('/'),reason)
            f = SITE/path
            require(path in pages or (f.is_file() and f.resolve().is_relative_to(SITE)
                                      and f.stat().st_size>0),reason)
            if url.fragment:
                require(unquote(url.fragment) in sections.get(path,set()),reason)
            count+=1
    return count


def validate(files, ota, store, refs):
    app = parts(store)[APP]
    v = app['version']
    art = app['artifact']
    requires = app['requires']
    total = sum(row['artifact']['size'] for row in parts(store).values())
    require(len(parts(store))==9 and ota['components'][0]['version']==v,'release identity')
    readme = files['README.md']
    require(overview(readme)==v and readme.count(BADGE)==1 and
            f'[What changed in {v}](CHANGELOG.md)' in readme and
            '[Update status](#update-status)' in readme, 'README version or status')
    route = '**GitHub** → `elet-ai-lab/elet-media` → **Releases**'
    instructions = files['INSTALL.md'].split('## First install',1)[-1].split('## Already installed',1)[0]
    require(route in readme and route in body(ota)
            and 'Add source → GitHub' in instructions
            and '\n   elet-ai-lab/elet-media\n' in instructions
            and 'Select **Releases**' in instructions, 'first install source')
    pages = [*files.values(), body(ota), (SITE/'CONNECTION.md').read_text(encoding='utf8'),
             (SITE/'PRIVACY.md').read_text(encoding='utf8')]
    require(not any(re.search(r'\belet\.ai/(?:7\b|[vf]\b|(?:store/)?id7/)', page, re.I)
                    for page in pages), 'legacy download address')
    require(re.findall(r'^\*\*Open beta ([\d.]+)\*\*',files['ROADMAP.md'],re.M)==[v],
            'Roadmap version')
    log = files['CHANGELOG.md']
    headings = re.findall(r'^## ([0-9.]+) ·',log,re.M)
    require(headings[:1]==[v] and len(set(headings))==len(headings),'CHANGELOG version')
    entry = log.split('\n## ',2)[1]
    require('\n\n'+plain(ota)+'\n\n' in entry and HOME+'/releases/tag/v'+v+')' in entry,
            'CHANGELOG notes or link')
    install = files['INSTALL.md']
    require(install.count(MARK)==install.count(END)==1,'installation block')
    block = install.split(MARK)[1].split(END)[0]
    source = f'({HOME}/tree/v{v}/video-service)'
    require(f'**Store {v}** · All nine packages total {total:,} bytes.' in block
            and f'The app alone is {art["size"]:,} bytes.' in block and source in block
            and re.findall(r'^[a-f0-9]{64}$',block,re.M)==[art['sha256']], 'INSTALL size, hash or source')
    row = (f'| Installation tools | Store {v} requires MGU Updater {requires["mgu-updater"]} '
           f'and mgu-deploy {requires["mgu-deploy"]} or newer. |')
    require(re.findall(r'^\| Installation tools .*$',files['COMPATIBILITY.md'],re.M)==[row],
            'COMPATIBILITY tools')
    notice = re.findall(r'^\*\*Store .*$',files['NOTICE.md'],re.M)
    require(len(notice)==1 and notice[0].startswith(f'**Store {v}**') and source in notice[0],
            'NOTICE version or source')
    return links(files,refs,v)


def prepare(files,ota,store,refs):
    current = overview(files['README.md'])
    target = parts(store)[APP]['version']
    require(version(current)<=version(target),'documentation ahead')
    changes = docs(files,ota,store) if current!=target else None
    n = validate(changes or files,ota,store,refs)
    print('Verified documentation for',target,'including',n,'local and repository links.')
    return changes


def preflight(client,refs,now):
    head = refs['refs/heads/id7']
    raw = client.snapshot(head,'ota.json')
    store = candidate(raw,client.snapshot(head,'catalog.json'),now)
    main = refs['refs/heads/main']
    files = {f:client.snapshot(main,f,262144).decode() for f in FILES}
    prepare(files,signed(raw,now),store,refs)
    return raw,store
