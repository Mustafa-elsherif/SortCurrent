"""Fetch immutable inputs. Never extract archive member paths."""
import hashlib
import os
import tempfile
import urllib.request
from pathlib import Path

SOURCES = {
    "real.zip": (
        "https://archive.ics.uci.edu/static/public/908/realwaste.zip",
        "1ede08b32358ee62065bcc1c8cb47a2ece04e8dff5b1fb53342bb8750895b2f3",
    ),
    "trash.zip": (
        "https://raw.githubusercontent.com/garythung/trashnet/master/data/dataset-resized.zip",
        "0bf472790f8b20e5c950d5b5012a9d38af0d3392efd65f8ce171334fc16b07c2",
    ),
}


def verify(file, digest):
    with open(file, 'rb') as fp:
        if hashlib.file_digest(fp, "sha256").hexdigest() != digest:
            raise ValueError(f"Unexpected digest for {file}")


def fetch(folder, sources=SOURCES):
    folder.mkdir(exist_ok=True, parents=True)
    for name, (url, digest) in sources.items():
        dest = folder / name
        if dest.exists():
            verify(dest, digest)
            continue
        with tempfile.TemporaryDirectory(dir=folder) as tmp:
            temp = Path(tmp) / 'pending'
            with urllib.request.urlopen(url, timeout=150) as src, temp.open('xb') as fp:
                if not src.url.startswith('https://'):
                    raise ValueError("Insecure redirect")
                while chunk := src.read(1024**2):
                    if fp.tell() + len(chunk) > 950_000_000:
                        raise ValueError("Oversized archive")
                    fp.write(chunk)
            verify(temp, digest)
            os.replace(temp, dest)


if __name__ == "__main__":
    fetch(Path("private"))
