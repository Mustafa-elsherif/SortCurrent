"""Export a small, hand-selected contact sheet for interaction, never evaluation."""
import csv
import hashlib
import json
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
from PIL import Image, ImageOps
from vision.corpus import ROOT

SAMPLES = [
    (3285,'Green drink can','soda can'), (2406,'Folded box','cardboard box'),
    (2877,'Glass jar','glass jar'), (4089,'Folded sheet','office paper'),
    (4591,'Drink bottle','plastic bottle'), (3313,'Food can','tin can'),
    (2412,'Printed package',''), (2890,'Dark bottle','glass bottle'),
    (4096,'Crumpled sheet','office paper'), (4569,'Black tray',''),
    (906,'Crushed can','soda can'), (462,'Green bottle','glass bottle'),
    (1910,'Water bottle','plastic bottle'), (1320,'Printed pages','magazine'), (51,'Torn board',''),
]


def export():
    rows = list(csv.DictReader(Path('research/split.csv').read_text().splitlines()))
    target = Path('web/samples')
    target.mkdir(exist_ok=True)
    manifest = []
    for i, title, item in SAMPLES:
        row = rows[i]
        assert row['split']=='test'
        with ZipFile(ROOT/('real.zip' if row['domain']=='field' else 'trash.zip')) as z:
            with Image.open(BytesIO(z.read(row['file']))) as im:
                photo = ImageOps.exif_transpose(im).convert('RGB')
                photo.info.clear()
                photo.save(target/f'{i}.jpg', quality=94, optimize=True)
        manifest.append(dict(id=i,title=title,item=item,domain=row['domain'],
                             source=row['file'],label=row['label'],
                             sha256=hashlib.sha256((target/f'{i}.jpg').read_bytes()).hexdigest()))
    Path('web/samples.json').write_text(json.dumps(manifest,indent=2)+'\n')


if __name__=='__main__':
    export()
