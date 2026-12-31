"""Minute-level monitoring by event time, with per-shard retry suppression."""
from collections import Counter


def rollup(db, folder):
    by_minute = Counter()
    physical = missed = errors = 0
    for file in sorted(folder.glob('part-*.parquet')):
        result = db.execute("""
        WITH arrivals AS (
          SELECT *, row_number() OVER(PARTITION BY id ORDER BY arrival_ms,retry) AS attempt
          FROM read_parquet(?)
        )
        SELECT event_ms//60000 AS minute, material, count(*),
          count(*) FILTER (attempt=1), count(*) FILTER (attempt=1 AND mistake),
          count(*) FILTER (attempt=1 AND arrival_ms-event_ms>120000)
        FROM arrivals GROUP BY ALL""", [str(file)])
        for minute, material, seen, unique, wrong, late in result.fetchall():
            by_minute[minute,material] += unique
            physical += seen
            missed += late
            errors += wrong
    total = sum(by_minute.values())
    return dict(physical=physical, unique=total, retries=physical-total, late=missed, errors=errors,
                naiveOnTime=total-missed, windows=len(set(m for m,_ in by_minute))), by_minute
