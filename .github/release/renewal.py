"""Mirror a signed extension without changing the app, Store, tags or release assets."""
import os
import time

from core import candidate, compact, digest, parse, require, signed, version
from github import fetch
from origins import verify_receipt
from publish import CANON, ID7, MAIN, MIN, OTA, RELAY, asset_map, dump, origins, render, tag_of

OTA_READER = RELAY[OTA]
FILE = 'ota.json'
DAY = 86400


def check_window(before, after, now):
    def content(doc):
        return compact({k:v for k,v in doc.items() if k not in ('issued','expires')})
    require(content(before)==content(after), 'renewal changed the release')
    require(before['expires']-14*DAY <= after['issued'] <= now < after['expires']
            and after['expires'] > before['expires'], 'early or stale renewal')


def mirror(client, write=False, web=fetch, clock=time.time):
    refs = client.heads()
    head = refs[ID7]
    if write or os.environ.get('GITHUB_ACTIONS')=='true':
        require(refs[MAIN]==os.environ['GITHUB_SHA'], 'stale workflow revision')
    old = client.snapshot(head,FILE)
    before = signed(old)
    fresh = web(OTA_READER)
    now = clock()
    after = signed(fresh,now)
    require(fresh==dump(parse(fresh)), 'noncanonical renewal')
    if fresh==old:
        require(after['expires']-now > 7*DAY, 'upstream renewal overdue')
        print('Signed ID7 mirror current',digest(old),'expires',after['expires'])
        return False

    check_window(before,after,now)
    store = client.snapshot(head,CANON)
    doc = candidate(fresh,store,now)
    tag = tag_of(doc)
    require(version(tag[1:])>=version(MIN), 'release floor')
    asset_map(client.releases()[tag],doc,True)
    require(client.read_asset(client.index()[CANON])==render(doc), 'catalog drift')
    proof = lambda: verify_receipt(client,head,doc,fresh)
    origins(doc,fresh,web,proof)
    if not write:
        print('Signed ID7 renewal ready',digest(fresh))
        return True

    changes = {FILE:fresh.decode('utf8')}
    target = client.commit(head,changes,tag,renewal=True)
    client.check_commit(head,target,changes)
    require(client.snapshot(target,FILE)==fresh and client.snapshot(target,CANON)==store,
            'proposed mirror readback')
    origins(doc,fresh,web,proof)
    require(web(OTA_READER)==fresh, 'upstream changed')
    check_window(before,after,clock())
    require(client.heads()==refs,'repository changed')
    client.api('git/refs/heads/id7','PATCH',{'sha':target,'force':False})
    require(client.heads()=={**refs,ID7:target} and client.snapshot(target,FILE)==fresh
            and client.snapshot(target,CANON)==store, 'mirror readback')
    print('Updated only the ID7 signature window',target,digest(fresh))
    return True
