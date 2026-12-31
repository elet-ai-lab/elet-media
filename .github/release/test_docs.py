"""Use the checked-out release pages to rehearse a later version offline."""
from copy import deepcopy
from unittest import TestCase
from audit import BADGE, SITE, validate
from core import APP, parts
from docs import FILES, HOME, docs
from publish import BASE


class TestDocumentation(TestCase):
    def setUp(self):
        import re
        pages = {f:(SITE/f).read_text(encoding='utf8') for f in FILES}
        self.refs = {'refs/tags/'+tag for page in pages.values()
                     for tag in re.findall(r'/(v[0-9.]+)(?=[/)])',page)}
        self.store = deepcopy(BASE)
        app = parts(self.store)[APP]
        app['version'] = '999.0.1'
        app['artifact']['sha256'] = 'd'*64
        self.ota = dict(components=[app],notes={'en':['Test release.']})
        self.files = docs(pages,self.ota,self.store)

    def test_preview_keeps_history(self):
        self.assertGreater(validate(self.files,self.ota,self.store,self.refs),0)

    def test_release_drift(self):
        for name,old,new in (
            ('README.md',BADGE,''),
            ('README.md','**GitHub** → `elet-ai-lab/elet-media`','another source'),
            ('INSTALL.md','   elet-ai-lab/elet-media\n','   elet-ai-lab/elet-media-beta\n'),
            ('INSTALL.md','Select **Releases**','Select the branch'),
            ('CHANGELOG.md','Test release.','Test release. https://elet.ai/7'),
            ('README.md','What changed in 999.0.1','What changed in 1.0.0'),
            ('README.md','assets/home-en.png','assets/absent.png'),
            ('README.md','#update-status','#missing-section'),
            ('INSTALL.md','d'*64,'0'*64),
            ('INSTALL.md','bytes. The app','KB. The app'),
            ('CHANGELOG.md','Test release.','Changed notes.'),
            ('COMPATIBILITY.md','requires MGU Updater','requires another tool'),
            ('ROADMAP.md','Open beta 999.0.1','Open beta 1.0.0'),
            ('NOTICE.md','tree/v999.0.1','tree/v999.0.2')):
            with self.subTest(page=name,field=old):
                self.assertIn(old,self.files[name])
                damaged = dict(self.files)
                damaged[name] = damaged[name].replace(old,new,1)
                with self.assertRaises(ValueError):
                    validate(damaged,self.ota,self.store,self.refs)

    def test_legacy_address_in_unrelated_section(self):
        for name in ('README.md','INSTALL.md','ROADMAP.md'):
            damaged = dict(self.files)
            damaged[name] += '\nUse elet.ai/7 instead.\n'
            with self.subTest(name=name),self.assertRaisesRegex(ValueError,'legacy download address'):
                validate(damaged,self.ota,self.store,self.refs)

    def test_missing_release(self):
        damaged = dict(self.files)
        damaged['README.md']+='\n[No release]('+HOME+'/releases/tag/v888.8.8)\n'
        with self.assertRaises(ValueError):
            validate(damaged,self.ota,self.store,self.refs)
