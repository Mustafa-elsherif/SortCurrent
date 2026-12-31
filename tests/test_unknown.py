from unittest import TestCase
from pathlib import Path
import json


class Unknown(TestCase):
    def test_heldout_category_inventory_and_coverage(self):
        groups=json.loads(Path('web/unknown.json').read_text())
        self.assertEqual(set(groups),{'food organics','vegetation','textile trash','miscellaneous trash'})
        self.assertEqual(sum(r['scanned']+r['overlap'] for r in groups.values()),1660)
        for row in groups.values():
            self.assertTrue(0 <= row['stableConfident'] <= row['confident'] <= row['scanned'])
