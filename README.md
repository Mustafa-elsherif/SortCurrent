# SortCurrent

**When a reviewer has time for 98 out of 490 items, which ones should they see?**

[Open the live site](https://mustafa-elsherif.github.io/SortCurrent/) · [Inspect a photo](https://mustafa-elsherif.github.io/SortCurrent/#inspect) · [Replay a load](https://mustafa-elsherif.github.io/SortCurrent/#queue) · [Explore the study](https://mustafa-elsherif.github.io/SortCurrent/#study)

[![Verify and deploy](https://github.com/Mustafa-elsherif/SortCurrent/actions/workflows/verify.yml/badge.svg)](https://github.com/Mustafa-elsherif/SortCurrent/actions/workflows/verify.yml)
[![Code license](https://img.shields.io/badge/code-MIT-164b39)](LICENSE)
[![Notebook](https://img.shields.io/badge/notebook-executed-164b39)](notebooks/review-budget.ipynb)

[![SortCurrent homepage with a photograph of separated plastic bottles in Ptuj by Radulf del Maresme, CC BY-SA 4.0](docs/screens/overview.jpg)](https://mustafa-elsherif.github.io/SortCurrent/)

SortCurrent is a research workstation for recycling educators and waste audit teams. It classifies a photo in the browser, checks the user's item description against household guidance for New York City or Seattle and gives difficult cases priority for human review. No signup or external inference provider is required.

Try **Green drink can** in the inspection desk, change the item to **glass jar** and open the decision trace. The material conflict blocks the recommendation. The [operator walkthrough](docs/operator.md) covers camera capture, live scores, replay, review slots and CSV export.

## What the experiment found

The contribution is a reproducible review-budget experiment. It connects two-view visual disagreement to an operational question about limited review capacity. A person must still identify each error. No recycling tonnage or labor savings were measured.

| Ranking at 20% review capacity | Errors surfaced out of 104 |
| --- | ---: |
| Random, expected | 20.8 |
| Lowest confidence first | 46 |
| Confidence plus reflection disagreement | **47** |

The gain over confidence alone is inconclusive. The 95% paired group-bootstrap interval for the recall difference spans **−3.77 to +6.86 percentage points**. The [executed notebook](notebooks/review-budget.ipynb) independently checks every budget point and reports missed errors by material. The [raw logits](research/predictions.csv) and [split manifest](research/split.csv) let others test different ranking policies.

### What was trained

A 468,109-parameter residual CNN was trained from scratch on controlled TrashNet images, then fine-tuned end to end on RealWaste. A separate cold-start field network used the same target schedule. No pretrained weights were imported. The shipped [1.87 MB ONNX model](web/material.onnx) is the fine-tuned candidate.

| Experiment | Studio accuracy, n = 346 | Field accuracy, n = 490 |
| --- | ---: | ---: |
| Studio training | 80.35% | 31.43% |
| Studio → field fine-tuning | 38.44% | 78.78% |
| Field training from scratch | 32.37% | **80.41%** |

The scratch control won on field accuracy. Confidence calibration also worsened ten-bin ECE on the adapted field test split. Of 1,653 screened photos outside the five supported categories, **443 still received a consistent label at 80% or higher original-view confidence**. Use the tool for research and human review only. [Model card](research/model-card.md) · [Protocol](research/protocol.md) · [Learning curves](research/adapted-learning.json)

## Three agents, one review decision

~~~mermaid
flowchart LR
  P[Camera or photo] --> I[Inspector]
  I --> L[Librarian]
  C[City and confirmed item] --> L
  R[Municipal evidence] --> L
  I --> D[Dispatcher]
  L --> D
  D --> Q[Human review or cited reference]
~~~

| Agent | Tools and limits |
| --- | --- |
| [Inspector](web/agents/inspector.mjs) | Rejects poorly exposed frames, scores original and reflected views in ONNX Runtime Web and records disagreement. |
| [Librarian](web/agents/librarian.mjs) | Narrows retrieval by city, asks for a specific item, checks evidence identity and suppresses unsupported answers. |
| [Dispatcher](web/agents/dispatcher.mjs) | Prioritizes conflicting or uncertain cases, allocates finite review slots and keeps the remaining backlog visible. |

These are bounded software agents. The retrieval-augmented generation (RAG) path uses BM25, character trigrams and constrained text composition over 15 evidence records. No chat model writes recycling rules. The source remains visible beside the answer. Guidance covers a subset of household items. Municipal instructions can change.

On 24 authored retrieval probes the hybrid ranker found the expected record first 24 times, compared with 14 for BM25. Only 16 cleared the alias confirmation gate. All 40 separate negative probes were withheld. The suite measures regression behavior on these specific cases. [Probe results](web/retrieval.json) · [NYC containers](https://www.nyc.gov/site/dsny/collection/get-rid-of/metal-glass-plastic-cartons.page) · [NYC paper](https://www.nyc.gov/site/dsny/collection/get-rid-of/mixed-paper-cardboard.page) · [Seattle](https://www.seattle.gov/utilities/your-services/collection-and-disposal/recycling/recycle-right)

[![Inspecting a drink can with live class scores and a linked municipal rule](docs/screens/inspection.jpg)](https://mustafa-elsherif.github.io/SortCurrent/#inspect)

## Streaming and data engineering

- **Browser** · A camera frame is sampled after the preceding prediction finishes. The replay uses 15 recorded, hand-selected photographs. Predictions run live. Reviewer corrections stay separate from training.
- **Local workstation** · Opt-in metadata events go to a loopback Node.js service. SQLite deduplicates retries. Server-Sent Events support offset recovery, retention gaps and slow readers. The public site has no database.
- **Batch audit** · DuckDB reconciled 10,000,000 synthetic events in 40 compressed Parquet shards, suppressed 10,000 duplicate deliveries and recovered 250,000 delayed records in the controlled run. [Method and limitations](research/stream.md) · [Benchmark](web/benchmark.json)

## Run it

Install Node.js 24. The workstation needs no npm dependencies.

~~~sh
git clone https://github.com/Mustafa-elsherif/SortCurrent.git
cd SortCurrent
npm test
npm start
~~~

Open [the local workstation](http://127.0.0.1:4380/). For the standalone site, serve the web directory over localhost or HTTPS. Keep the local journal service on loopback.

[CPU training and reproduction](research/environment.md) includes make targets for the full experiment, notebook, tests and ten-million-event replay. The browser suite checks inference, a simulated camera stream, privacy boundaries, citation invalidation, corrections, downloads and four screens at five viewport widths. [Security and retention](SECURITY.md)

## Data and reuse

[TrashNet](https://github.com/garythung/trashnet) by Gary Thung and Mindy Yang and [RealWaste](https://doi.org/10.24432/C5SS4G) by Sam Single, Saeid Iranmanesh and Raad Raad provide the research images. Photographs of recycling facilities by Radulf del Maresme and Grendelkhan are used under CC BY-SA 4.0. See [data provenance](research/data.md) and [complete credits](NOTICE.md) before redistribution.

**Maintained by [Mustafa ElSherif](https://github.com/Mustafa-elsherif).** Potential pilots include an on-device sorting workshop or an evaluation of a site's review budget on licensed local photographs. [Discuss a non-confidential pilot](https://github.com/Mustafa-elsherif/SortCurrent/issues/new). Keep private data and customer photographs out of public issues.
