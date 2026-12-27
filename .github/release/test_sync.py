"""Offline checks for a clean runner after an interrupted catalog switch."""
import sys
import tempfile
from pathlib import Path
from unittest import TestCase, main

sys.path.insert(0, str(Path(__file__).resolve().parent))
from core import digest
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


if __name__=='__main__':
    main()
