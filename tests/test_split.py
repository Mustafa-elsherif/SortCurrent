import csv
import unittest
from pathlib import Path
from vision.split import groups, fold


class Isolation(unittest.TestCase):
    def test_transitive_and_reflected_matches(self):
        rows = [dict(hash=a, mirror=b) for a, b in [('0','fff'),('ffe','aaa'),('555','aaa'),('abcde','abcdc')]]
        self.assertEqual(groups(rows, 1), [0,0,0,3])

    def test_all_members_stay_together(self):
        rows = list(csv.DictReader(Path('research/split.csv').read_text().splitlines()))
        self.assertEqual(len(set(r['file'] for r in rows)), 5482)
        self.assertEqual([int(r['group']) for r in rows], groups(rows))
        for row in rows:
            self.assertEqual(fold(rows[int(row['group'])]['file']), row['split'])
