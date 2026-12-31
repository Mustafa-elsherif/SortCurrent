# Security and privacy

Report suspected vulnerabilities through [private vulnerability reporting](https://github.com/Mustafa-elsherif/SortCurrent/security/advisories/new). Include a minimal reproduction using generated or licensed test inputs. Do not post customer photos, credentials, signed links, raw journals, or identifying documents.

## Browser boundaries

- The public demo is static. It requests same-origin fonts, scripts, city summaries, model files and public photographs. No analytics, remote inference, hosted language model or API key is used. The hosting provider can receive normal page requests. Opening a cited government page or repository leaves the site.
- A chosen photo is decoded locally with a 10 MiB limit, a JPEG/PNG signature and dimension check, and an area ceiling of 20 megapixels. These checks are not a substitute for a patched browser decoder. Prefer a single unidentifiable item. Do not include people, shipping labels, documents or hazardous materials.
- Camera access requires a button press. Audio is disabled. A snapshot stops the stream. Cancel, page exit, navigation or a hidden tab also closes tracks. Clear photo removes the preview. The application uses no browser database or persistent storage for a chosen photo.
- The decision list holds at most 250 entries in tab memory. The CSV is an intentional download of metadata, including timestamps, random IDs, material predictions, source rule IDs and reviewer labels. It excludes image bytes, filenames and free text. Handle the download as an operational record and delete it when no longer needed.
- A local SHA-256 check detects mismatched model assets. A server compromise could replace both the model and the expected digest. Verify the release archive through a trusted channel for a controlled installation.

## Workstation only

Run npm start as an unprivileged user. The listener binds only to 127.0.0.1. Do not forward it, expose it to a network, run it on a shared account or assume authentication. Same-origin and Host checks protect browser requests. Other local processes may send requests. There is no tenant separation, identity provider, encryption layer or hardware interlock.

The stream is disconnected by default. Connecting it sends only a new event's random ID, timestamp, material, confidence, view-change flag and review status to the local process. The private directory contains a SQLite journal. Records expire by count (10,000) or age (24 hours) during writes, every minute while running and at startup. A powered-off workstation retains its file until the next run. Clearing the browser list does not delete the journal. Stop the listener before removing its database and related sidecar files. Use encrypted storage and keep the private directory outside published content.

POST requests have an allowlist of keys, a 1 KiB body ceiling, schema checks, retry conflict handling and a token bucket. Streams are limited to 12 peers and respect slow readers. The service records metadata supplied by its clients. It cannot attest that a prediction came from an actual camera. Never use these events for enforcement or financial settlement.

## Distribution

Only the web directory is deployed. CI uses pinned action revisions and a separate deployment job restricted to pushes on main. Do not put credentials in public JavaScript. Keep a clean checkout for reproducible builds. Before deployment, run the test suite and check the source dates for applicable municipal guidance.
