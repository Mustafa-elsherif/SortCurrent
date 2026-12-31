"""One recorded evaluation for each design specified in the training protocol."""
import csv
import json
from pathlib import Path
import numpy as np
import torch
from vision.metrics import calibrate, report
from vision.train import data, ids, infer, network, ROOT, LABELS


def measure():
    rows, x, y = data()
    summary = {'labels':LABELS, 'runs':{}}
    records = []
    for name in ('studio', 'scratch', 'adapted'):
        model = network()
        model.load_state_dict(torch.load(ROOT/f'{name}.pt', weights_only=True))
        summary['parameters'] = sum(p.numel() for p in model.parameters())
        for domain in ('studio','field'):
            cal, test = (ids(rows, domain, s) for s in ('cal','test'))
            t = calibrate(infer(model,x,cal).numpy().astype(float), y[cal].numpy())
            z = infer(model,x,test).numpy()
            truth = y[test].numpy()
            label = f'{name}_{domain}'
            summary['runs'][label] = dict(temperature=t, raw=report(z,truth),
                                           scaled=report(z,truth,t))
            print(label, 'accuracy', round(report(z, truth)['accuracy'],4), 't',round(t,4))
            if label == 'adapted_field':
                flipped = infer(model,x.flip(3),test).numpy()
                for i, a, b in zip(test.tolist(),z,flipped):
                    records.append([i,rows[i]['group'],rows[i]['label'],*a.tolist(),*b.tolist()])
    Path('web/metrics.json').write_text(json.dumps(summary,indent=2)+'\n')
    with open('research/predictions.csv','w',newline='') as f:
        w = csv.writer(f,lineterminator='\n')
        w.writerow(['row','group','truth',*LABELS,*('mirror_'+l for l in LABELS)])
        w.writerows(records)


if __name__ == '__main__':
    torch.set_num_threads(4)
    measure()
