# Two paths for event handling

The live listener runs on 127.0.0.1 and accepts one validated event per request. SQLite assigns offsets independently of event time. EventSource resumes from Last-Event-ID. A gap notice indicates retention loss. Review never releases an item to equipment. The public site has no listener or write endpoint.

The offline scale exercise in [benchmark.py](../field/benchmark.py) samples with replacement from 490 recorded predictions. A synthetic item arrives every 10 ms in event time. Every thousandth item has a retry. Every fortieth item arrives 130 seconds late. The simple two-minute cutoff misses 250,000 of 10,000,000 logical events. The reconciliation pass counts each event exactly once across 1,667 event-time minutes and suppresses 10,000 extra deliveries.

The generator co-locates all attempts for an ID within one of forty shards. Cross-shard deduplication would require repartitioning by event ID before using this algorithm. The monitor aggregates by predicted material and minute. Its mistake field exists only for retrospective analysis of labeled items.

[Recorded single run](../web/benchmark.json) with three DuckDB threads and a 512 MB engine memory setting. The engine setting does not cap process RSS. Local storage, cache warmth, compression, row width and CPU affect these timings. Throughput covers only reading the compressed shards, deduplication and aggregation. It excludes image inference, HTTP, writes and startup. This is a synthetic load exercise, with no customer traffic or measured recycling impact.
