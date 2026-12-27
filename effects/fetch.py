"""Fetch the exact registered ThreeUI sources and check the entire file set."""
from pathlib import Path
from hashlib import sha256
import json, urllib.request, sys

root = Path(__file__).resolve().parent
pins = json.loads((root / "sha256.json").read_text())
def verify():
    for name, digest in pins.items():
        if sha256((root / name).read_bytes()).hexdigest() != digest:
            raise ValueError(name)

if __name__ == "__main__":
    if "--offline" not in sys.argv:
        known = {}
        for collection in ("crt", "cloud-field", "portal-field"):
            url = f"https://threeui.com/source-code/{collection}.json"
            if "--requests" in sys.argv:
                import requests
                response = requests.get(url, timeout=30)
                response.raise_for_status()
                data = response.json()
            else:
                with urllib.request.urlopen(url, timeout=30) as response:
                    data = json.load(response)
            assert not data["assets"]
            for item in data["files"]:
                path = item["path"]
                content = item["code"].encode()
                if pins.get(path) != sha256(content).hexdigest() or item["sha256"] != pins[path]:
                    raise ValueError(path)
                known[path] = content
        if set(known) != set(pins):
            raise ValueError("ThreeUI registry files changed")
        for path, content in known.items():
            target = root / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)
    verify()
    print(f"Verified {len(pins)} pinned ThreeUI files.")
