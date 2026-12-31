PYTHON ?= python

.PHONY: test browser replay train report notebook

test:
	node --test tests/*.test.mjs
	$(PYTHON) -m unittest discover -s tests
	node research/queue.mjs
	node research/retrieval.mjs
	cd web/vendor && sha256sum -c SHA256SUMS

browser:
	$(PYTHON) tools/browser.py

replay:
	$(PYTHON) -m field.benchmark

train:
	$(PYTHON) -m vision.corpus
	$(PYTHON) -m vision.split
	$(PYTHON) -m vision.train
	$(PYTHON) -m vision.adapt

report:
	$(PYTHON) -m vision.evaluate
	$(PYTHON) -m vision.export
	$(PYTHON) -m vision.unknown
	$(PYTHON) -m vision.gallery
	node research/queue.mjs

notebook:
	$(PYTHON) tools/run_notebook.py
