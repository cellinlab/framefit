import unittest, json
from pathlib import Path

class AuthorTest(unittest.TestCase):
    def test_readmes(self):
        root=Path(__file__).resolve().parents[1]
        config=json.loads((root/'template.config.json').read_text())
        if config['owner']!='cell':
            self.skipTest('Custom author')
        regions=[]
        for path in ['README.md','README.zh-CN.md','README.en.md']:
            text=(root/path).read_text()
            block=text.split('<!-- bip:creator:start -->')[1].split('<!-- bip:creator:end -->')[0]
            self.assertNotIn('<details',text)
            for item in [*config['cell']['assets'],*config['cell']['links']]:
                self.assertIn(item,block)
            regions.append(block)
        self.assertEqual(regions, [regions[0]] * 3)
