"""Run against the sibling Forecaster checkout. Only aggregate results are published."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parent / "forecaster"))

import numpy as np
from bakery.cases import Studio
from bakery.lab import calculate
from bakery.market import CUT, stamps
from bakery.workspace import observations
from vendor.forecast_evaluation import evaluate, compare
from vendor.forecast_math import weekly


def experiment(studio, target):
    history, weight, baseline, _, _ = calculate(studio, CUT, target)
    fact = weekly(studio.actual if target == "orders"
                  else observations(studio.actual, CUT)["sales"])
    if fact.shape != (762, 52) or len(history) != 39:
        raise ValueError("Check catalogue size and dates before publishing")
    rows = []
    for i, (family, name, values) in enumerate(history):
        result = evaluate(fact, values)
        if result["coverage"] != 1 or family != ("ML" if i >= 33 else "Математика"):
            raise ValueError(name)
        same = next((title for _, title, v in history[:i] if np.array_equal(v, values)), None)
        rows.append(dict(name=name, family=family, same=same,
                         **{k: result[k] for k in ("fa", "bias", "peak_error", "mae", "passed")}))
    winner = max((i for i, row in enumerate(rows) if row["passed"]),
                 key=lambda i: rows[i]["fa"])
    return dict(models=rows, weight=round(weight, 4), selected=winner,
                start=stamps(CUT, 1, 1)[0], end=stamps(CUT+363, 1, 1)[0],
                baseline=evaluate(fact, baseline)["fa"],
                comparison=compare(fact, history[winner][2], baseline))


if __name__ == "__main__":
    studio = Studio()
    scores = {key: experiment(studio, key) for key in ("orders", "sales")}
    data = json.dumps(scores, ensure_ascii=False, allow_nan=False, indent=2)
    (ROOT / "docs" / "scores.js").write_text("const scores = " + data + ";\n",
                                              encoding="utf-8", newline="\n")
