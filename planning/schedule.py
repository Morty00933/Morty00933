"""Build the five-day demo for the static portfolio. No operational inputs."""

import json
from itertools import product
from pathlib import Path

from ortools.sat.python import cp_model


def schedule(short: int, long: int, repair: int) -> list[str]:
    """Return one string per chamber. Repair is 0 for none, 1..5 for Mon..Fri."""
    if any(type(n) is not int or not 0 <= n <= limit
           for n, limit in zip((short, long, repair), (10, 5, 5), strict=True)):
        raise ValueError("Expected 0..10 short, 0..5 long and 0..5 repair")
    model = cp_model.CpModel()
    # Optional starts. Long batches can use only the first chamber.
    jobs = [(room, d, length, model.new_bool_var(f"x{room}_{d}_{length}"))
            for room in range(2) for length in (1, 2)
            if room == 0 or length == 1
            for d in range(6 - length)]
    for room, day in product(range(2), range(5)):
        capacity = int(room != 0 or day + 1 != repair)
        model.add(sum(x for r, d, n, x in jobs
                      if r == room and d <= day < d + n) <= capacity)
    a = sum(x for _, _, n, x in jobs if n == 1)
    b = sum(x for _, _, n, x in jobs if n == 2)
    model.add(a <= short)
    model.add(b <= long)
    # Strict priorities: long batches, then short batches, then early completion.
    # Total completion penalty <= 50. 1100 > 10 * 100 + 50.
    model.maximize(1100 * b + 100 * a - sum((d + n) * x for _, d, n, x in jobs))
    solver = cp_model.CpSolver()
    solver.parameters.num_search_workers = 1
    if solver.solve(model) != cp_model.OPTIMAL:
        raise RuntimeError(f"No proven optimum for {short, long, repair}")
    grid = [list("....."), list(".....")]
    if repair:
        grid[0][repair - 1] = "X"
    for r, d, n, x in jobs:
        if solver.value(x):
            grid[r][d:d+n] = "A" if n == 1 else "Bb"
    return ["".join(row) for row in grid]


def catalog():
    return {f"{a}-{b}-{r}": schedule(a, b, r)
            for a, b, r in product(range(11), range(6), range(6))}


if __name__ == "__main__":
    target = Path(__file__).resolve().parents[1] / "docs" / "schedules.js"
    data = json.dumps(catalog(), indent=None, separators=(",", ":"))
    target.write_text("const schedules = " + data + ";\n", encoding="utf-8", newline="\n")
