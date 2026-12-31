import unittest
import numpy as np
from vision.metrics import report, calibrate


class Metrics(unittest.TestCase):
    def test_uniform(self):
        r = report(np.zeros((5,5)),np.arange(5))
        self.assertAlmostEqual(r["brier"],0.8)
        self.assertAlmostEqual(r["ece"],0)
        self.assertEqual(r["confusion"][0],[1,0,0,0,0])

    def test_overconfidence(self):
        x = np.eye(5)*6
        y = np.array([0,1,2,0,3])
        t = calibrate(x,y)
        self.assertGreater(t,1)
        self.assertEqual(report(x,y,t)['accuracy'],0.6)
