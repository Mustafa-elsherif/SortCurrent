import json
import time
import tempfile
from pathlib import Path
import duckdb
from field.replay import connect, generate
from field.windows import rollup


def benchmark(n=10_000_000):
    start = time.perf_counter()
    with tempfile.TemporaryDirectory() as d:
        folder = Path(d)
        with connect(folder) as db:
            generate(db,folder,n)
            ready = time.perf_counter()
            stats, _ = rollup(db,folder)
            done = time.perf_counter()
            assert stats['unique']==n and stats['retries']==(n+999)//1000
            assert stats['late']==(n+39)//40 and stats['windows']==(n+5999)//6000
            return {**stats, "synthetic":True, "duckdb":duckdb.__version__, "threads":3,
                    "engineMemorySetting":"512MB", "writeSeconds":round(ready-start,3),
                    "readSeconds":round(done-ready,3), "eventsPerSecond":round(n/(done-ready)),
                    "parquetBytes":sum(p.stat().st_size for p in folder.glob('*.parquet'))}


if __name__ == '__main__':
    run = benchmark()
    print(run)
    Path('web/benchmark.json').write_text(json.dumps(run,indent=2)+'\n')
