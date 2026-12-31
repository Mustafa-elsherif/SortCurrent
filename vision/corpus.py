"""Build a five-material common label space and retain provenance."""
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
from concurrent.futures import ThreadPoolExecutor
import csv

import numpy as np
from PIL import Image, ImageOps
from scipy.fft import dctn
from vision.source import fetch

LABELS = ("cardboard", "glass", "metal", "paper", "plastic")
ROOT = Path("private")
SIZE = 128


def phash(im):
    grey = np.asarray(im.convert("L").resize((32, 32), Image.Resampling.LANCZOS))
    block = dctn(grey.astype(float), norm="ortho")[:8, :8]
    return np.packbits(block > np.median(block)).tobytes().hex()


def read(raw):
    with Image.open(BytesIO(raw)) as im:
        if im.format != "JPEG" or max(im.size) > 2048:
            raise ValueError("Unexpected image")
        rgb = ImageOps.exif_transpose(im).convert("RGB")
        small = rgb.resize((SIZE, SIZE), Image.Resampling.BILINEAR)
        return np.array(small), phash(small), phash(ImageOps.mirror(small))


def build():
    fetch(ROOT)
    rows, pixels = [], []
    for domain, archive, prefix in [('studio', 'trash.zip', 'dataset-resized/'),
                                    ('field', 'real.zip', 'realwaste-main/RealWaste/')]:
        with ZipFile(ROOT/archive) as z, ThreadPoolExecutor(5) as pool:
            names = sorted(n for n in z.namelist() if n.startswith(prefix)
                           and n.lower().endswith('.jpg') and n.split('/')[-2].lower() in LABELS)
            for pos in range(0, len(names), 128):
                block = names[pos:pos+128]
                for n, (arr, h, mirror) in zip(block, pool.map(read, map(z.read, block))):
                    rows.append([domain, n, n.split('/')[-2].lower(), h, mirror])
                    pixels.append(arr)
            print(domain, len(names), flush=True)
    assert len({r[1] for r in rows}) == len(rows)
    np.save(ROOT/'pixels.npy', np.stack(pixels), allow_pickle=False)
    with open(ROOT/'index.csv', 'w', newline='') as out:
        writer = csv.writer(out, lineterminator='\n')
        writer.writerow(['domain', 'file', 'label', 'hash', 'mirror'])
        writer.writerows(rows)


if __name__ == "__main__":
    build()
