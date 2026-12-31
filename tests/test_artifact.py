import csv
import hashlib
import json
from pathlib import Path
import unittest
import numpy as np
from vision.metrics import report


class Audit(unittest.TestCase):
    def test_test_rows_and_results_are_reconciled(self):
        runs = json.loads(Path('web/metrics.json').read_text())
        rows = list(csv.DictReader(Path("research/split.csv").read_text().splitlines()))
        pred = list(csv.DictReader(Path("research/predictions.csv").read_text().splitlines()))
        indices = [i for i,r in enumerate(rows) if r['domain']=='field' and r['split']=='test']
        self.assertEqual([int(p['row']) for p in pred], indices)
        for i,p in zip(indices,pred):
            self.assertEqual((p['truth'],p['group']), (rows[i]['label'],rows[i]['group']))
        labels = runs['labels']
        z = np.array([[float(p[k]) for k in labels] for p in pred])
        y = np.array([labels.index(p['truth']) for p in pred])
        run = runs['runs']['adapted_field']
        values = report(z, y, run['temperature'])
        for k,v in values.items():
            np.testing.assert_allclose(v,run['scaled'][k])

    def test_onnx_integrity(self):
        report = json.loads(Path('web/artifact.json').read_text())
        data = Path('web/material.onnx').read_bytes()
        self.assertEqual(hashlib.sha256(data).hexdigest(),report['sha256'])
        self.assertLess(report['max_logit_error'],1e-4)
