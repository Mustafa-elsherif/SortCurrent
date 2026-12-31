"""Verify that the public project site serves the expected revision before a smoke test."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import time
import urllib.request
import hashlib

SITE='https://mustafa-elsherif.github.io/SortCurrent/'
FILES=['index.html','site.mjs','camera.mjs','core/live.mjs','material.onnx',
       'metrics.json','samples/3285.jpg','vendor/ort-wasm-simd-threaded.wasm','media/ptuj.jpg']


def check(name):
    expected=Path('web',name).read_bytes()
    suffix='?asset='+hashlib.sha256(expected).hexdigest()[:12]
    try:
        with urllib.request.urlopen(SITE+name+suffix,timeout=30) as response:
            return (response.status==200 and response.url.startswith(SITE)
                    and response.read(len(expected)+1)==expected)
    except OSError:
        return False


if __name__=='__main__':
    todo=FILES.copy()
    with ThreadPoolExecutor(3) as workers:
        for delay in (0,6,12,20,30):
            time.sleep(delay)
            todo=[name for name,ok in zip(todo,workers.map(check,todo)) if not ok]
            if not todo:
                break
            print('Waiting for',todo,flush=True)
    if todo:
        raise RuntimeError(f'Unverified assets {todo}')
    print('All',len(FILES),'deployed assets match the release.')
