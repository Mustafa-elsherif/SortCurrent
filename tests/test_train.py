import unittest
import torch
from vision.train import ids, score


class Validation(unittest.TestCase):
    def test_domain_subset(self):
        rows = [{'domain':d, 'split':s} for d in ('studio','field') for s in ('train','cal','test','valid')]
        self.assertEqual(ids(rows,'field','train').tolist(), [4])
        self.assertEqual(ids(rows,'studio','valid').tolist(), [3])

    def test_macro_f1(self):
        self.assertEqual(score(torch.arange(5), torch.eye(5)), 1)
        self.assertEqual(score(torch.arange(5), torch.eye(5).roll(1,0)), 0)
