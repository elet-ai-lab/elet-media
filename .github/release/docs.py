"""Public English beta copy. Change only current release data. Keep dated test evidence."""
import re
from core import APP, parts, require, version

FILES = ['README.md','CHANGELOG.md','INSTALL.md','ROADMAP.md','COMPATIBILITY.md','NOTICE.md']
HOME = 'https://github.com/elet-ai-lab/elet-media'
MARK = '<!-- elet-release-sync -->'
END = '<!-- /elet-release-sync -->'


def plain(ota):
    notes = ota['notes']['en']
    require(isinstance(notes,list) and 1 <= len(notes) <= 16, 'English notes')
    for line in notes:
        require(isinstance(line,str) and 1 <= len(line) <= 600 and line.isprintable()
                and not re.search(r'https?://|www\.|@|[<>]|://|[A-Za-z0-9_]{48}',line,re.I),
                'review release text')
    return '\n'.join('- '+re.sub(r'([\\*_\[\]`~|])',r'\\\1',line.strip()) for line in notes)


def body(ota):
    v = ota['components'][0]['version']
    return f"""**Elet Media {v} · Open beta for BMW iDrive 7**

{plain(ota)}

**First install** · Choose one source in MGU Store. Enter `https://elet.ai/7` or select GitHub → `elet-ai-lab/elet-media` → **Releases**. [Installation guide]({HOME}/blob/main/INSTALL.md#first-install)

**Already installed?** Keep your current source and [update in Elet Media]({HOME}/blob/main/INSTALL.md#already-installed). Use video only while parked in P.

MGU Store checks the four Elet packages and downloads five dependencies from their publishers. [Sizes and SHA-256]({HOME}/blob/v{v}/INSTALL.md#download-sizes) · [Playback sources]({HOME}/tree/v{v}/video-service) · [Notices]({HOME}/blob/main/NOTICE.md) · [Privacy]({HOME}/blob/main/PRIVACY.md)

{MARK}"""


def overview(text):
    m = re.findall(r'\[Open beta ([0-9.]+)\]\(https://github.com/elet-ai-lab/elet-media/releases/tag/v([0-9.]+)\)',text)
    require(len(m)==1 and m[0][0]==m[0][1],'README release anchor')
    return m[0][0]


def replace(text,old,new):
    require(text.count(old)==1,'documentation anchor changed')
    return text.replace(old,new)


def docs(files,ota,store):
    result = dict(files)
    v = parts(store)[APP]['version']
    old = overview(files['README.md'])
    require(version(old)<version(v),'main not older')
    readme = replace(files['README.md'],f'[Open beta {old}]({HOME}/releases/tag/v{old})',
                     f'[Open beta {v}]({HOME}/releases/tag/v{v})')
    readme = replace(readme,f'[What changed in {old}]',f'[What changed in {v}]')
    result['README.md'] = readme.replace('**0.4.100 is awaiting its first in-car check.**',
        '**[Check the tested versions](COMPATIBILITY.md) before installing.**')
    roadmap = files['ROADMAP.md']
    headers = re.findall(r'^\*\*Open beta .*$',roadmap,re.M)
    require(len(headers)==1 and headers[0].startswith(f'**Open beta {old}**'),'roadmap version')
    result['ROADMAP.md'] = replace(roadmap, headers[0], f'**Open beta {v}** · [Release notes](CHANGELOG.md)')
    changelog = files['CHANGELOG.md']
    require(re.findall(r'^## ([0-9.]+) ·',changelog,re.M)[:1]==[old],'changelog version')
    entry = f'## {v} · Store and in-app update\n\n{plain(ota)}\n\n[Release and packages]({HOME}/releases/tag/v{v}) · [Setup](INSTALL.md#first-install)\n\n'
    result['CHANGELOG.md'] = replace(changelog,f'\n## {old} ·',f'\n{entry}## {old} ·')
    install = files['INSTALL.md']
    art = parts(store)[APP]['artifact']
    total = sum(row['artifact']['size'] for row in parts(store).values())
    block = (f'{MARK}\n**Store {v}** · All nine packages total {total:,} bytes. '
             f'The app alone is {art["size"]:,} bytes. Your update plan depends on what is already installed.\n\n'
             f'App SHA-256\n\n```text\n{art["sha256"]}\n```\n\n'
             f'[Playback sources]({HOME}/tree/v{v}/video-service) · [Notices](NOTICE.md#finding-the-source-materials)\n{END}')
    if MARK in install:
        require(install.count(MARK)==install.count(END)==1 and f'**Store {old}**' in install,'size section')
        a,b = install.index(MARK), install.index(END)+len(END)
        require(0 < b-a < 1100, 'size section bounds')
        result['INSTALL.md'] = install[:a]+block+install[b:]
    else:
        require(old=='0.4.100' and END not in install,'install baseline')
        result['INSTALL.md'] = replace(install,'## Download sizes\n','## Download sizes\n\n'+block+'\n\n### Earlier test results\n')
    tools = parts(store)[APP]['requires']
    compatibility = files['COMPATIBILITY.md']
    tool_line = re.findall(r'^\| Installation tools .*$',compatibility,re.M)
    require(len(tool_line)==1,'installation tools row')
    compatibility = replace(compatibility,tool_line[0],
        f'| Installation tools | Store {v} requires MGU Updater {tools["mgu-updater"]} and mgu-deploy {tools["mgu-deploy"]} or newer. |')
    result['COMPATIBILITY.md'] = compatibility.replace('**0.4.100 is still awaiting vehicle verification.**',
        '**Only the builds listed in the vehicle table have been checked in the car.**').replace(
        'Vehicle compatibility for 0.4.100 is still being checked.','See the vehicle table for tested builds.')
    notice = files['NOTICE.md']
    line = f'**Store {v}** · The packaged video service and app socket adapter match the [published playback components]({HOME}/tree/v{v}/video-service). See the version-specific notices inside the packages.'
    if '**Store ' in notice:
        lines = re.findall(r'^\*\*Store .*$',notice,re.M)
        require(len(lines)==1 and lines[0].startswith(f'**Store {old}** · The packaged video service'),'notice anchor')
        result['NOTICE.md'] = replace(notice,lines[0],line)
    else:
        result['NOTICE.md'] = replace(notice,'# Credits and terms\n','# Credits and terms\n\n'+line+'\n')
    return result
