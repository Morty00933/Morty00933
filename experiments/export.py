"""Publish only the results already verified and locked by Forecaster."""

import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FORECASTER = ROOT.parent / "forecaster"


def render(site):
    raw = (site / "results.json").read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    locked = (
        (FORECASTER / "docs" / "results.sha256").read_text(encoding="ascii").strip()
    )
    if digest != locked:
        raise ValueError(
            "Unapproved or stale Forecaster result. Rebuild and verify first."
        )
    data = json.loads(raw)
    if set(data["scores"]) != {"orders", "sales"} or any(
        len(t["models"]) != 39
        or any(m["rows"] != 39624 or m["coverage"] != 1 for m in t["models"])
        for t in data["scores"].values()
    ):
        raise ValueError("Incomplete historical result")
    return (
        "const scoreVersion = " + json.dumps(data["release"]) + ";\n"
        "const scoreDigest = " + json.dumps(digest) + ";\n"
        "const scores = "
        + json.dumps(data["scores"], ensure_ascii=False, allow_nan=False, indent=2)
        + ";\n"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, default=FORECASTER / "_site")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    result = render(args.site)
    out = ROOT / "docs" / "scores.js"
    if args.check:
        if result != out.read_text(encoding="utf-8"):
            raise SystemExit("Portfolio release does not match Forecaster")
    else:
        out.write_text(result, encoding="utf-8", newline="\n")
    print("78 results match the locked Forecaster release")
