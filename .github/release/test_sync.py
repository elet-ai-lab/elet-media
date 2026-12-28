"""Offline checks for a clean runner after an interrupted catalog switch."""
import sys
import tempfile
from pathlib import Path
from unittest import TestCase, main
from unittest.mock import patch, Mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
from core import digest
from renewal import check_window, DAY, mirror, ID7, MAIN
from publish import BASE, CANON, repair, render, origins, RU, PUBLIC, route, dump
from origins import receipt, CONTEXT, PUBLISHER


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

    def test_origin_guard(self):
        calls=[]
        def get(url):
            if url==RU:
                return dump(route(BASE,PUBLIC))
            raise RuntimeError('curl failed 22 HTTP 403')
        origins(BASE,b'ota',get,lambda:calls.append(1))
        self.assertEqual(calls,[1])
        with self.assertRaises(RuntimeError):
            origins(BASE,b'ota',get)
        with self.assertRaises(RuntimeError):
            origins(BASE,b'ota',lambda url:get('all'),lambda:None)
        with self.assertRaises(ValueError):
            origins(BASE,b'ota',lambda url:b'bad',lambda:None)
        with self.assertRaises(RuntimeError):
            origins(BASE,b'ota',lambda url:(_ for _ in ()).throw(RuntimeError('HTTP 500')),lambda:None)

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
