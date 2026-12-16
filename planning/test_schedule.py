import json
import unittest
from pathlib import Path

from schedule import catalog, schedule


class ScheduleTests(unittest.TestCase):
    def test_published_solutions(self):
        target = Path(__file__).resolve().parents[1] / "docs" / "schedules.js"
        js = target.read_text(encoding="utf-8").strip()
        scenarios = json.loads(js.removeprefix("const schedules = ").removesuffix(";"))
        self.assertEqual(len(scenarios), 396)
        self.assertEqual(scenarios, catalog())
        for key, (first, second) in scenarios.items():
            short, long, repair = map(int, key.split("-"))
            with self.subTest(key=key):
                self.assertEqual((len(first), len(second)), (5, 5))
                self.assertRegex(first, r"^(?:A|Bb|X|\.)+$")
                self.assertRegex(second, r"^[A.]+$")
                self.assertEqual(first.count("X"), int(repair != 0))
                if repair:
                    self.assertEqual(first[repair - 1], "X")
                # Independent capacity check: no long job can cross downtime.
                slots = (repair - 1) // 2 + (5 - repair) // 2 if repair else 2
                done = min(slots, long)
                self.assertEqual(first.count("B"), done)
                self.assertEqual((first + second).count("A"),
                                 min(short, 10 - bool(repair) - 2 * done))

    def test_invalid_input(self):
        for args in [(-1, 0, 0), (11, 0, 0), (0, 6, 0), (0, 0, 6),
                     (None, 1, 1), (False, 1, 1), (1.5, 1, 1)]:
            with self.assertRaises(ValueError):
                schedule(*args)
