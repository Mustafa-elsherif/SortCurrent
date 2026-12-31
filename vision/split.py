"""Mirrored pHash connected components, assigned globally before any fitting."""
import csv
import hashlib
from collections import Counter
import numpy as np
from vision.corpus import ROOT


def groups(rows, radius=5):
    parents = list(range(len(rows)))

    def find(i):
        while parents[i] != i:
            parents[i] = parents[parents[i]]
            i = parents[i]
        return i

    codes = np.array([[int(r[k], 16) for k in ('hash', 'mirror')] for r in rows], dtype=np.uint64)
    for i, (h, m) in enumerate(codes):
        earlier = codes[:i]
        hits = (np.bitwise_count(earlier ^ h) <= radius) | (np.bitwise_count(earlier ^ m) <= radius)
        for j in np.flatnonzero(hits.any(axis=1)):
            a, b = find(i), find(int(j))
            parents[max(a, b)] = min(a, b)
    return [find(i) for i in range(len(rows))]


def fold(key):
    n = int.from_bytes(hashlib.sha256(('sc-v1|'+key).encode()).digest()[:8], 'big') % 100
    return 'train' if n < 65 else 'valid' if n < 75 else 'cal' if n < 85 else 'test'


def main():
    rows = list(csv.DictReader((ROOT/'index.csv').read_text().splitlines()))
    ids = groups(rows)
    for r, i in zip(rows, ids):
        r.update(group=i, split=fold(rows[i]['file']))
    with open('research/split.csv', 'w', newline='') as out:
        w = csv.DictWriter(out, fieldnames=list(rows[0]), lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
    print(len(set(ids)), 'groups, largest', max(Counter(ids).values()))
    print(Counter((r['domain'], r['split']) for r in rows))


if __name__ == '__main__':
    main()
