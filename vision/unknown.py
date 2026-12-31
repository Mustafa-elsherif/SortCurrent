"""Test previously excluded RealWaste classes without changing the checkpoint or threshold."""
import csv
from collections import defaultdict
import json
from pathlib import Path
from zipfile import ZipFile

import numpy as np
import onnxruntime as ort
from scipy.special import softmax
from vision.corpus import ROOT, LABELS, read
from vision.source import fetch


def stress():
    fetch(ROOT)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    sess = ort.InferenceSession('web/material.onnx',opts,providers=['CPUExecutionProvider'])
    temp = json.loads(Path('web/metrics.json').read_text())['runs']['adapted_field']['temperature']
    rows = csv.DictReader(Path('research/split.csv').read_text().splitlines())
    known = np.array([[int(r[k],16) for k in ('hash','mirror')] for r in rows],dtype=np.uint64)
    result = defaultdict(lambda: dict(scanned=0,overlap=0,confident=0,stableConfident=0))
    with ZipFile(ROOT/'real.zip') as z:
        for name in sorted(z.namelist()):
            if not name.startswith('realwaste-main/RealWaste/') or not name.lower().endswith('.jpg'):
                continue
            label=name.split('/')[-2].lower()
            if label in LABELS:
                continue
            rec=result[label]
            arr,h,m = read(z.read(name))
            if any((np.bitwise_count(known ^ np.uint64(int(s,16)))<=5).any() for s in (h,m)):
                rec['overlap']+=1
                continue
            x=arr.transpose(2,0,1)[None].astype(np.float32)/127.5-1
            a,b=[sess.run(None,{'pixels':v})[0][0] for v in (x,x[:,:,:,::-1])]
            confident=softmax(a/temp).max()>=0.80
            rec['scanned']+=1
            rec['confident']+=int(confident)
            rec['stableConfident']+=int(confident and a.argmax()==b.argmax())
    assert sum(r['scanned']+r['overlap'] for r in result.values())==1660
    return dict(result)


if __name__ == '__main__':
    run=stress()
    print(run)
    Path('web/unknown.json').write_text(json.dumps(run,indent=2)+'\n')
