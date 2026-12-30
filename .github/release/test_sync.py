"""Offline checks for a clean runner after an interrupted catalog switch."""
import contextlib, io
import sys
import tempfile
from pathlib import Path
from unittest import TestCase, main
from unittest.mock import patch, Mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
from core import digest
from test_docs import TestDocumentation
from renewal import check_window, DAY, mirror, ID7, MAIN
from publish import BASE, CANON, repair, render, origins, RU, OTA, STORE, SHORT, RELAY, PUBLIC, route, dump
from origins import receipt, verify_receipt, CONTEXT, PUBLISHER


class Index:
    def __init__(self):
        self.payload = {11:render(BASE), 22:b'staged'}
        self.old = 'previous-'+digest(self.payload[11])+'-22.bak'
        self.pending = 'pending-'+digest(self.payload[22])+'.bin'
        self.entries = {self.old:11, self.pending:22}

    def index(self):
        return {name:dict(id=k,name=name,size=len(self.payload[k]),state='uploaded',
                          digest='sha256:'+digest(self.payload[k])) for name,k in self.entries.items()}

    def read_asset(self, asset):
        return self.payload[asset['id']]

    def rename(self, asset, name):
        self.entries[name] = self.entries.pop(asset['name'])


class TestRecovery(TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.gh = Index()

    def test_new_runner(self):
        repair(self.gh,self.root)
        repair(self.gh,self.root)
        self.assertEqual(self.gh.entries,{CANON:11,self.gh.pending:22})

    def test_no_match(self):
        del self.gh.entries[self.gh.pending]
        with self.assertRaises(ValueError):
            repair(self.gh,self.root)
        self.assertNotIn(CANON,self.gh.entries)

    def test_mismatch(self):
        self.gh.payload[11] += b' '
        with self.assertRaises(ValueError):
            repair(self.gh,self.root)
        self.assertNotIn(CANON,self.gh.entries)

    def test_receipt(self):
        good = dict(context=CONTEXT, state='success', creator={'id':PUBLISHER},description='verified')
        self.assertTrue(receipt([good],'verified'))
        for change in (dict(creator={'id':0}),dict(state='error'),dict(description='other')):
            self.assertFalse(receipt([dict(good,**change),good],'verified'))
        self.assertFalse(receipt([],'verified'))

    def live(self):
        return {OTA:b'ota',STORE:dump(BASE),SHORT:dump(route(BASE,STORE.rsplit('/',1)[0]+'/')),
                RU:dump(route(BASE,PUBLIC))}

    def test_github_download_routes(self):
        direct=self.live()
        approved=render(BASE)
        for selected in ((SHORT,), (STORE,), (SHORT,STORE)):
            deployed={**direct, **{key:approved for key in selected}}
            origins(BASE,b'ota',deployed.__getitem__)
            relay={RELAY.get(k,k):v for k,v in deployed.items()}
            proof=Mock()
            origins(BASE,b'ota',relay.__getitem__,proof)
            proof.assert_called_once_with()
        wrong=approved.replace(b'/releases/download/',b'/other/download/')
        self.assertNotEqual(wrong,approved)
        for key in (SHORT,STORE,RU):
            for bad in (wrong,approved.replace(b'github.com/',b'github.com.example/')):
                with self.assertRaises(ValueError):
                    origins(BASE,b'ota',{**direct,key:bad}.__getitem__)
        with self.assertRaises(ValueError):
            origins(BASE,b'ota',{**direct,RU:approved}.__getitem__)

    def test_origin_guard(self):
        direct=self.live()
        origins(BASE,b'ota',direct.__getitem__)
        hosted={RELAY.get(k,k):v for k,v in direct.items()}
        self.assertEqual(set(hosted),{RU, PUBLIC+'id7/ota.json', PUBLIC+'id7/store.json', PUBLIC+'id7/short.json'})
        calls=[]
        with contextlib.redirect_stdout(io.StringIO()):
            origins(BASE,b'ota',lambda u:(calls.append(u),hosted[u])[1],lambda:calls.append('proof'))
        self.assertEqual(calls,[RELAY[OTA],RELAY[STORE],RELAY[SHORT],RU,'proof'])
        for data,proof in ((direct,None),(hosted,Mock())):
            for endpoint in data:
                for code in (403,500):
                    def failed(url):
                        if url==endpoint:
                            raise RuntimeError('curl failed 22 HTTP '+str(code))
                        return data[url]
                    with self.assertRaisesRegex(RuntimeError,'Catalog read failed'):
                        origins(BASE,b'ota',failed,proof)
                with self.assertRaises(ValueError):
                    origins(BASE,b'ota',{**data,endpoint:b'{}'}.__getitem__,proof)
            if proof:
                proof.assert_not_called()
        with self.assertRaisesRegex(ValueError,'receipt refused'):
            origins(BASE,b'ota',hosted.__getitem__,Mock(side_effect=ValueError('receipt refused')))

    def test_status_uses_repository_api(self):
        client=Mock()
        sha='d'*40
        good=dict(context=CONTEXT,state='success',creator={'id':PUBLISHER},description='verified')
        with patch('origins.fingerprint',return_value='verified'), contextlib.redirect_stdout(io.StringIO()):
            client.api.side_effect=[[{'sha':sha}],[good]]
            verify_receipt(client,'a'*40,BASE,b'ota')
            client.api.assert_called_with('commits/'+sha+'/statuses?per_page=30')
            for invalid in [[],[dict(good,state='error'),good],[dict(good,creator={'id':0})]]:
                client.api.side_effect=[[{'sha':sha}],invalid]
                with self.assertRaises(ValueError):
                    verify_receipt(client,'a'*40,BASE,b'ota')
            client.api.side_effect=[[{'sha':sha}],RuntimeError('GitHub refused status')]
            with self.assertRaisesRegex(RuntimeError,'publisher status lookup failed'):
                verify_receipt(client,'a'*40,BASE,b'ota')

    @patch('sys.stdout',new=io.StringIO())
    def test_recover_before_pending_renewal(self):
        import os, run
        env = dict(GITHUB_ACTIONS='true', GH_TOKEN='fixture', GITHUB_REPOSITORY=run.REPO,
                   GITHUB_EVENT_NAME='schedule', GITHUB_REF=MAIN, GITHUB_SHA='a'*40,
                   GITHUB_OUTPUT=str(self.root/'output'))
        self.gh.heads = lambda:{MAIN:'a'*40}
        with patch.dict(os.environ,env), patch('run.GitHub',return_value=self.gh), \
                patch('run.mirror') as mirror, patch('run.sync') as sync:
            run.main('inspect')
            mirror.assert_not_called()
            self.assertEqual((self.root/'output').read_text(),'publish=true\n')
            def pending(client,write):
                self.assertIn(CANON,client.index())
                return True
            mirror.side_effect=pending
            run.main('publish')
            mirror.assert_called_once_with(self.gh,write=True)
            self.assertFalse(sync.call_args.kwargs['apply'])

    def test_keep_existing(self):
        self.gh.entries[CANON]=33
        self.gh.payload[33]=b'current'
        repair(self.gh,self.root)
        self.assertEqual(self.gh.entries[CANON],33)


class TestRenewal(TestCase):
    def setUp(self):
        self.before = dict(issued=100, expires=100+30*DAY, notes=['same'])
        self.now = 100+16*DAY
        self.after = dict(self.before, issued=self.now, expires=self.now+30*DAY)

    def test_boundaries(self):
        check_window(self.before,self.after,self.now)
        for bad in (dict(self.after,notes=['changed']),dict(self.after,issued=self.now-1),
                    dict(self.after,issued=self.now+1),dict(self.after,extra=True),
                    self.before):
            with self.assertRaises(ValueError):
                check_window(self.before,bad,self.now)
        with self.assertRaises(ValueError):
            check_window(self.before,self.after,self.after['expires'])

    @patch('sys.stdout',new=io.StringIO())
    def test_only_one_file(self):
        import os
        from renewal import FILE
        refs = {MAIN:'a'*40,ID7:'b'*40}
        new = 'c'*40
        raw, fresh = dump(self.before), dump(self.after)
        gh = Mock()
        gh.snapshot.side_effect = lambda sha,name: b'store' if name==CANON else fresh if sha==new else raw
        gh.commit.return_value = new
        gh.releases.return_value = {'v0.4.100':{}}
        gh.index.return_value = {CANON:{}}
        gh.read_asset.return_value = render(BASE)
        def run(write):
            with patch.dict(os.environ, GITHUB_SHA=refs[MAIN]), \
                 patch('renewal.signed',side_effect=lambda b,*a:self.before if b==raw else self.after), \
                 patch('renewal.candidate',return_value=BASE), patch('renewal.asset_map'), patch('renewal.origins'):
                return mirror(gh,write,lambda url:fresh,lambda:self.now)
        gh.heads.return_value = refs
        self.assertTrue(run(False))
        gh.commit.assert_not_called()
        gh.heads.side_effect = [refs,{**refs,ID7:'d'*40}]
        with self.assertRaises(ValueError):
            run(True)
        gh.api.assert_not_called()
        gh.heads.side_effect = [refs,refs,{**refs,ID7:new}]
        self.assertTrue(run(True))
        gh.check_commit.assert_called_with(refs[ID7],new,{FILE:fresh.decode()})
        gh.api.assert_called_once_with('git/refs/heads/id7','PATCH',{'sha':new,'force':False})


if __name__=='__main__':
    main()
