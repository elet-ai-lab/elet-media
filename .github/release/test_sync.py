"""Offline checks for a clean runner after an interrupted catalog switch."""
import sys
import tempfile
from pathlib import Path
from unittest import TestCase, main

sys.path.insert(0, str(Path(__file__).resolve().parent))
from core import digest
from publish import BASE, CANON, repair, render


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

    def test_keep_existing(self):
        self.gh.entries[CANON]=33
        self.gh.payload[33]=b'current'
        repair(self.gh,self.root)
        self.assertEqual(self.gh.entries[CANON],33)


if __name__=='__main__':
    main()
