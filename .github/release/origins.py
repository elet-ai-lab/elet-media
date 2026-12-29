"""Public ID7 publishing receipt for an edge challenge on a GitHub-hosted runner."""
import re
import time
from core import compact, digest, require, signed
from audit import preflight
from github import GitHub, fetch

CONTEXT = 'elet-media/id7-origins'
PUBLISHER = 7089491


def fingerprint(doc, raw):
    # A timestamp-only renewal must not require a second release.
    payload = signed(raw, time.time())
    for name in ('issued', 'expires'):
        payload.pop(name)
    return 'ID7 catalogs verified '+digest(compact([doc, payload]))


def anchor(client, head):
    commits = client.api('commits?sha='+head+'&path=catalog.json&per_page=1')
    sha = commits[0]['sha']
    require(re.fullmatch('[0-9a-f]{40}', sha), 'invalid Store commit')
    return sha


def receipt(rows, expected):
    matching = [r for r in rows if r['context'] == CONTEXT]
    if not matching:
        return False
    r = matching[0]
    return (r['state']=='success' and r['creator']['id']==PUBLISHER
            and r['description']==expected)


def verify_receipt(client, head, doc, raw):
    sha = anchor(client,head)
    # Use the repository job token through gh, never a shared anonymous API quota.
    try:
        rows = client.api('commits/'+sha+'/statuses?per_page=30')
    except RuntimeError as error:
        raise RuntimeError('GitHub publisher status lookup failed at '+sha) from error
    require(receipt(rows,fingerprint(doc,raw)), 'missing verified origin status for this release')
    print('Verified the publisher receipt at',sha,'for the signed release.')


def confirm(check_live, *, expected_refs=None):
    # This runs on the publishing host, after Store, OTA and both mirrors are live.
    client = GitHub(write=True)
    require(client.api_user()==PUBLISHER, 'unexpected publisher')
    ref = 'refs/heads/id7'
    refs = client.heads()
    require(expected_refs is None or refs==expected_refs, 'release changed before confirmation')
    head = refs[ref]
    raw,doc = preflight(client,refs,time.time())
    check_live(doc,raw,fetch)
    sha = anchor(client,head)
    label = fingerprint(doc,raw)
    rows = client.api('commits/'+sha+'/statuses?per_page=30')
    require(client.heads()==refs, 'release changed during confirmation')
    if not receipt(rows,label):
        client.api('statuses/'+sha,'POST',dict(state='success',context=CONTEXT,description=label))
    rows = client.api('commits/'+sha+'/statuses?per_page=30')
    require(receipt(rows,label) and client.heads()==refs, 'origin status readback')
    client.api('dispatches','POST',dict(event_type='id7-published'))
    print('Verified live catalogs and dispatched ID7 reconciliation at',sha)
