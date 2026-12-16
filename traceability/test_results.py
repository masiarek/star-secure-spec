"""Check the reader's view independently of the fixture arithmetic."""
import json
from pathlib import Path
import unittest


DATA = Path(__file__).resolve().parents[1] / "data"


class ResultsTest(unittest.TestCase):
    def setUp(self):
        self.page = (DATA / "RESULTS.md").read_text(encoding="utf-8")

    def section(self, key):
        return self.page.split(f'<a id="{key}"></a>')[1].split('<a id="')[0]

    def test_case_links(self):
        for key in json.loads((DATA / "expected.json").read_text(encoding="utf-8")):
            self.assertEqual(self.page.count(f'id="{key}"'), 1, key)

    def test_ballot_states_and_runoff(self):
        self.assertIn("| B17 | Challenged | 0 | 5 | 0 | Excluded |", self.section("base"))
        self.assertIn("| J60 | Abandoned | 5 | 5 | 5 | Excluded |", self.section("base"))
        self.assertIn("| T01 | Cast | 5 | 2 | 2 | Not held |", self.section("cutoff"))
        self.assertIn("| T02 | Cast | 5 | 5 | 0 | Neither |", self.section("runoff"))

    def test_menu_labels(self):
        master = json.loads((DATA / "master.json").read_text(encoding="utf-8"))
        for key, labels in {"base": master["candidates"], **master["case_labels"]}.items():
            header = " | ".join(labels[id] for id in "ABC")
            self.assertIn(f"| ID | State | {header} | Runoff vote |", self.section(key))
        self.assertIn("**Vanilla wins**", self.section("base"))
        self.assertIn("| Reported | Vanilla | Chocolate | Mint | Neither |", self.page)

    def test_same_totals_different_winners(self):
        for key, winner in [("same_totals_x", "Pizza"), ("same_totals_y", "Pie")]:
            self.assertIn("**10** | **11** | **0**", self.section(key))
            self.assertIn(f"**{winner} wins**", self.section(key))

    def test_altered_reports(self):
        regular, altered = self.page.split('<a id="altered">')
        self.assertNotIn("REJECTED", regular)
        self.assertEqual(altered.count("**REJECTED**"), 3)
