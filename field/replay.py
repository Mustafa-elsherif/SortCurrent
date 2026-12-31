"""Out-of-core replay. Only synthetic event times and IDs are generated."""
from pathlib import Path
import duckdb


def connect(folder):
    db = duckdb.connect(config={'threads':3, 'memory_limit':'512MB'})
    db.execute('SET preserve_insertion_order=false')
    folder.mkdir(exist_ok=True, parents=True)
    db.execute('SET temp_directory=?', [str(folder/'spill')])
    db.execute("""CREATE TABLE examples AS
        SELECT row_number() OVER (ORDER BY "row")::BIGINT-1 AS sample,
               truth, list_position([cardboard,glass,metal,paper,plastic],
                   greatest(cardboard,glass,metal,paper,plastic)) AS top_class,
               [cardboard,glass,metal,paper,plastic] AS z
        FROM read_csv('research/predictions.csv', header=true)""")
    db.execute("""CREATE VIEW predictions AS
        SELECT sample, ['cardboard','glass','metal','paper','plastic'][top_class] material,
               material != truth as mistake FROM examples""")
    return db


def generate(db, folder: Path, n, chunk=250_000):
    if not 1 <= n <= 100_000_000 or chunk <= 0:
        raise ValueError("Invalid replay shape")
    m = db.execute('SELECT count(*) FROM predictions').fetchone()[0]
    for i in range(0,n,chunk):
        target = folder / f'part-{i:010d}.parquet'
        if target.exists():
            raise FileExistsError(target)
        # One shard owns an event and all its retries, including the final partial block.
        db.execute(f"""
            COPY (
              SELECT i AS id, i*10 AS event_ms,
                i*10 + CASE WHEN i%40=0 THEN 130000 ELSE hash(i)%800 END::BIGINT + retry*50 AS arrival_ms,
                material, mistake, retry::TINYINT AS retry
              FROM range({i},{min(n,i+chunk)}) s(i)
              JOIN predictions p ON hash(i+310)%{m}=sample
              CROSS JOIN range(2) r(retry)
              WHERE retry=0 OR i%1000=0
            ) TO ? (FORMAT PARQUET, COMPRESSION ZSTD, ROW_GROUP_SIZE 50000)
        """, [str(target)])
