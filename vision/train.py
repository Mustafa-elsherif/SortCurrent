"""Reproducible CPU experiment. Validation selects checkpoints, test never enters fit."""
import csv
import json
import time
import numpy as np
import torch
from torch.nn import functional as F
from vision.corpus import ROOT, LABELS
from vision.model import network, normalize, jitter


def data():
    with open('research/split.csv') as f:
        rows = list(csv.DictReader(f))
    with open(ROOT/'index.csv') as f:
        if [r['file'] for r in csv.DictReader(f)] != [r['file'] for r in rows]:
            raise ValueError("Cache order must match split.csv")
    x = torch.from_numpy(np.load(ROOT/'pixels.npy')).permute(0,3,1,2)
    y = torch.tensor([LABELS.index(r['label']) for r in rows])
    return rows, x, y


def ids(rows, domain, split):
    return torch.tensor([i for i,r in enumerate(rows) if (r['domain'],r['split']) == (domain,split)])


def score(y, logits):
    cm = torch.bincount(y*5+logits.argmax(1), minlength=25).view(5,5)
    return (2*cm.diag()/(cm.sum(0)+cm.sum(1)).clamp_min(1)).mean().item()


@torch.no_grad()
def infer(model, x, indices):
    model.eval()
    return torch.cat([model(normalize(x[b]).contiguous(memory_format=torch.channels_last))
                      for b in indices.split(64)])


def fit(domain, name, dataset, start=None, epochs=15, lr=0.002):
    torch.manual_seed(1907)
    rows, x, y = dataset
    model = network().to(memory_format=torch.channels_last)
    if start:
        model.load_state_dict(torch.load(ROOT/f'{start}.pt', weights_only=True))
    train, val = [ids(rows,domain,s) for s in ('train','valid')]
    w = torch.bincount(y[train]).float().rsqrt()
    optim = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=0.015)
    schedule = torch.optim.lr_scheduler.CosineAnnealingLR(optim, epochs)
    best, log = -1, []
    for epoch in range(1, epochs+1):
        begin = time.monotonic()
        model.train()
        losses = []
        for b in train[torch.randperm(len(train))].split(48):
            z = jitter(normalize(x[b])).contiguous(memory_format=torch.channels_last)
            loss = F.cross_entropy(model(z), y[b], weight=w/w.mean(), label_smoothing=0.04)
            optim.zero_grad(set_to_none=True)
            loss.backward()
            optim.step()
            losses.append(float(loss.detach()))
        schedule.step()
        f1 = score(y[val], infer(model,x,val))
        log.append(dict(epoch=epoch, mean_batch_loss=round(float(np.mean(losses)),6), valid_f1=round(f1,6)))
        print(name, epoch, round(f1,3), round(time.monotonic()-begin,2), flush=True)
        if f1 > best:
            best = f1
            torch.save(model.state_dict(), ROOT/f'{name}.pt')
    with open(f'research/{name}-learning.json', 'w') as f:
        json.dump(log,f,indent=2)
        f.write('\n')


if __name__ == '__main__':
    torch.set_num_threads(4)
    fit('studio','studio',data())
