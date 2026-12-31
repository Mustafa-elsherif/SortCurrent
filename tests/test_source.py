import tempfile
import unittest
from pathlib import Path
from vision.source import fetch, SOURCES


class Integrity(unittest.TestCase):
    def test_changed_cache_cannot_reach_training(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d)/'trash.zip').write_bytes(b'tampered')
            with self.assertRaises(ValueError):
                fetch(Path(d), {"trash.zip": SOURCES["trash.zip"]})
