# Reproduction environment

Use a Linux shell, Node.js 24, GNU Make and Python 3.12. The browser site needs no build tools. Python is needed to retrain or audit the measurements.

~~~sh
python3.12 -m venv .venv
. .venv/bin/activate
python -m pip install --index-url https://download.pytorch.org/whl/cpu --no-deps torch==2.8.0+cpu
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
make test browser
make notebook
make replay
~~~

The CPU wheel avoids downloading a GPU runtime. If Chromium is already available, set CHROME_BIN to its executable instead of installing a browser. The notebook runner executes the repository notebook as trusted Python code. Run from the repository root.

## Training and evaluation

~~~sh
make train
make report
make test notebook
~~~

The first command fetches roughly 700 MiB of verified ZIP archives. Allow 2 GB of free working storage beyond the Python environment. The two commands regenerate tracked reports and the model. Start in a clean checkout and compare changes. Unpublished raw data and checkpoints stay in the ignored private directory. The exported network performs inference without a Python service.

The original CPU run used PyTorch 2.8.0+cpu, NumPy 2.6.0, SciPy 1.17.0, Pillow 13.0.0 and four training threads. The companion requirements specify a separate tested audit environment with older compatible image and numerical libraries. Hardware kernels, decoding versions and thread scheduling can affect training. Exact checkpoint equivalence after retraining is not guaranteed. The committed outputs, split IDs, raw test logits and ONNX checksum define this release.
