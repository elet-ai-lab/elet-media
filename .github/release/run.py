"""Reconcile releases with the signed ID7 catalogs from the same public commit."""
import os
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from core import candidate, digest, require, version
from docs import HOME, overview
from audit import preflight
from github import GitHub, REPO
from origins import confirm
from renewal import mirror
from publish import origins, repair
from publish import CANON, ID7, MAIN, MIN, render, sync, tag_of

ENABLE = Path(__file__).with_name('enabled')


def needs_update(client):
    refs = client.heads()
    require(refs[MAIN] == os.environ['GITHUB_SHA'], 'stale workflow revision')
    index = client.index()
    if CANON not in index:
        return True
    head = refs[ID7]
    doc = candidate(client.snapshot(head,'ota.json'), client.snapshot(head,CANON), time.time())
    tag = tag_of(doc)
    require(version(tag[1:]) >= version(MIN), 'release floor')
    rows = client.releases()
    return (index[CANON]['digest'] != 'sha256:'+digest(render(doc))
            or overview(client.snapshot(refs[MAIN],'README.md',262144).decode()) != tag[1:]
            or HOME+'/releases/tag/'+tag+')' not in rows['catalog']['body'])


def main(mode):
    if mode=='confirm':
        require(not os.environ.get('GITHUB_ACTIONS'), 'confirm from the publishing host')
        return confirm(origins)
    require(mode in ('check','inspect','publish'), 'invalid mode')
    enabled = ENABLE.is_file() and ENABLE.read_text().strip() == 'id7-releases-v1'
    if mode != 'check':
        require(os.environ.get('GITHUB_ACTIONS') == 'true' and os.environ.get('GH_TOKEN')
                and os.environ.get('GITHUB_REPOSITORY') == REPO
                and os.environ.get('GITHUB_REF') == 'refs/heads/main'
                and os.environ.get('GITHUB_EVENT_NAME') in ('schedule','repository_dispatch','workflow_dispatch'),
                'only the main workflow can synchronize')
    write = mode == 'publish'
    require(not write or enabled, 'publisher disabled')
    client = GitHub(write)
    missing = mode!='check' and CANON not in client.index()
    if missing:
        require(client.heads()[MAIN]==os.environ['GITHUB_SHA'],'stale recovery revision')
        if write:
            with tempfile.TemporaryDirectory() as state:
                repair(client,Path(state))
    # A missing catalog prevents the renewal guard from reading the active asset.
    renewed = False if missing and not write else mirror(client, write=write)
    if mode == 'check':
        require(not renewed, 'pending signed renewal')
    if mode == 'inspect':
        if missing or renewed or needs_update(client):
            if not renewed and not missing:
                refs = client.heads()
                require(refs[MAIN]==os.environ['GITHUB_SHA'],'stale workflow revision')
                preflight(client,refs,time.time())
            require(enabled, 'publisher disabled for handover')
            with open(os.environ['GITHUB_OUTPUT'],'a') as out:
                print('publish=true',file=out)
            print('A release change or recovery requires reconciliation.')
            return
    with tempfile.TemporaryDirectory() as state:
        result = sync(client, Path(state), apply=write and not renewed, full=(mode=='check'))
    print('ID7',result['version'],result['status'],'main',result['main'],'id7',result['id7'],
          'catalog SHA-256',result['catalog'])
    if mode=='check':
        print('Verified all nine package downloads, sizes and SHA-256 digests.')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv)==2 else 'check')
