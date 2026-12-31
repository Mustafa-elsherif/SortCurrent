import unittest
from tempfile import TemporaryDirectory
from pathlib import Path
from field.replay import connect, generate


class Replay(unittest.TestCase):
    def test_partial_shard_and_retries(self):
        with TemporaryDirectory() as tmp:
            p = Path(tmp)
            with connect(p) as db:
                generate(db,p,2011,1000)
                self.assertEqual(len(list(p.glob("*.parquet"))),3)
                self.assertEqual(db.execute("select count(*), count(distinct id) from read_parquet(?)",
                                           [str(p/'*.parquet')]).fetchone(), (2014,2011))
                with self.assertRaises(FileExistsError):
                    generate(db,p,1)
