"""Recalculate the synthetic paper examples. No operational import or rule choice."""
import csv
import json
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1] / "data" / "star-ballot"


def fixture(name):
    def unique(pairs):
        if len(pairs) != len(dict(pairs)):
            raise ValueError("Repeated key in " + name)
        return dict(pairs)
    return json.loads((ROOT / name).read_text(encoding="utf-8"), object_pairs_hook=unique)


def compare(pairs):
    """Return counts preferring the first choice, the second and neither."""
    return (sum(x > y for x, y in pairs), sum(x < y for x, y in pairs),
            sum(x == y for x, y in pairs))


class PaperExamples(unittest.TestCase):
    def test_csv_profiles_keep_ranking_syntax_out_of_marks(self):
        vocab = fixture("profiles.json")
        for name, profile in vocab["profiles"].items():
            marks = profile["mark"]
            with self.subTest(profile=name):
                self.assertEqual(marks.get("^"), "BLANK" if name == "paper-1" else None)
                for token in (">", "=", ";", ",", "#", "/", "*", "^2", "* 2", "A > C > B"):
                    self.assertNotIn(token, marks)

    def test_csv_spellings_match_original_marks(self):
        source = fixture("eight.json")
        setup = source["setup"]
        vocab = fixture("profiles.json")
        self.assertEqual(set(vocab["profiles"]), set(setup["profiles"]))
        for profile in setup["profiles"]:
            with self.subTest(profile=profile):
                words = vocab["profiles"][profile]
                for tokens in words.values():
                    self.assertEqual(len(tokens), len(set(tokens.values())))
                    self.assertTrue(all(t and not t.isnumeric() for t in tokens))
                path = ROOT / (profile.split("-")[0] + ".csv")
                with path.open(encoding="utf-8", newline="") as fh:
                    header, *rows = csv.reader(fh, strict=True)
                self.assertEqual(header, "format version profile practice revision contest batch row status A B C".split())
                self.assertEqual(len(rows), len(source["ballots"]))
                self.assertEqual(len({r[7] for r in rows}), len(rows))
                for values, paper in zip(sorted(rows, key=lambda r: int(r[7])), source["ballots"]):
                    self.assertEqual(values[:8], [source["format"], source["version"], profile,
                                                  setup["practice"], setup["revision"], setup["contest"],
                                                  source["batch"], str(paper["row"])])
                    self.assertEqual(words["status"][values[8]], paper["status"])
                    marks = [int(v) if len(v) == 1 and v in "012345" else words["mark"][v] for v in values[9:]]
                    if "race" in paper:
                        self.assertEqual(paper["race"], "ABSTAIN")
                        self.assertEqual(marks, ["RACE_ABSTAIN"] * 3)
                    else:
                        self.assertEqual(marks, [paper["marks"][k] for k in "ABC"])

    def test_illustrative_count_and_alternative(self):
        source, key = fixture("eight.json"), fixture("expected.json")
        for k in ("practice", "revision", "contest", "rules"):
            self.assertEqual(key[k], source["setup"][k])
        self.assertEqual(key["batch"], source["batch"])
        self.assertEqual(key["rules"], "illustrative-zero-1")
        papers = source["ballots"]
        self.assertTrue(all(r["status"] == "SUBMITTED" for r in papers))
        scored = [r for r in papers if "marks" in r]
        outside = len(papers) - len(scored)
        self.assertEqual((len(papers), len(scored), outside), (8, 6, 2))
        self.assertEqual((key["submitted"], key["scored"], key["raceAbstentions"]), (8, 6, 2))
        self.assertEqual([key[k] for k in ("review", "spoiled", "spoiledReissued")], [0, 0, 0])
        self.assertEqual(key["quorum"], "UNKNOWN")
        ids = sorted(source["setup"]["candidates"])
        self.assertEqual(key["scoreOrder"], ids)
        for name, value in [("markedZero", 0), ("blank", "BLANK"), ("candidateAbstentions", "ABSTAIN")]:
            count = {k: sum(r["marks"][k] == value for r in scored) for k in ids}
            self.assertEqual(key[name], count)
        self.assertEqual(key["includingRaceAbstentions"], {k: n + outside for k, n in key["candidateAbstentions"].items()})
        to_score = {"BLANK": 0, "ABSTAIN": 0}
        rows = [[to_score.get(r["marks"][k], r["marks"][k]) for k in ids] for r in scored]
        self.assertEqual(key["scoringRows"], [{"row": r["row"], "scores": s} for r, s in zip(scored, rows)])
        totals = dict(zip(ids, map(sum, zip(*rows))))
        self.assertEqual(totals, {"A": 7, "B": 8, "C": 5})
        self.assertEqual(key["stars"], totals)
        self.assertEqual(key["finalists"], sorted(ids, key=totals.get, reverse=True)[:2])
        pairs = [(a, b) for a, b, c in rows]
        a, b, equal = compare(pairs)
        self.assertEqual((a, b, equal, equal + outside), (2, 3, 1, 3))
        self.assertEqual(key["runoff"], {"A": a, "B": b, "equal": equal})
        self.assertEqual(key["winner"], "B")
        # A lossy conversion can pass a winner-only check. Two race abstentions
        # turned into zeros add two equal comparisons without changing any sum.
        flattened = rows + [[0] * len(ids) for _ in range(outside)]
        self.assertEqual(dict(zip(ids, map(sum, zip(*flattened)))), totals)
        self.assertEqual(compare([(x, y) for x, y, _ in flattened]), (2, 3, 3))
        self.assertEqual((len(flattened), len(papers) - len(flattened)), (8, 0))
        comparable = [pair for pair, r in zip(pairs, scored)
                      if all(r["marks"][k] != "ABSTAIN" for k in "AB")]
        self.assertEqual(compare(comparable), (1, 1, 1))
        self.assertEqual(len(pairs) - len(comparable), 3)

    def test_room_comparisons_and_equal_zero_ballot(self):
        papers = fixture("eight.json")["ballots"]
        marks = [r["marks"] for r in papers if "marks" in r]
        stars = {k: sum(r[k] for r in marks if type(r[k]) is int) for k in "ABC"}
        self.assertEqual(stars, {"A": 7, "B": 8, "C": 5})
        finalists = sorted(stars, key=stars.get, reverse=True)[:2]
        self.assertEqual(finalists, ["B", "A"])
        for rule, expected in [("zero", (3, 2, 1, 0)), ("skip", (1, 1, 1, 3))]:
            pairs = []
            for row in marks:
                pair = [row[k] for k in finalists]
                if rule == "skip" and "ABSTAIN" in pair:
                    continue
                pairs.append(tuple(s if type(s) is int else 0 for s in pair))
            x, y, equal = compare(pairs)
            skipped = len(marks) - len(pairs)
            self.assertEqual((x, y, equal, skipped), expected)
            self.assertEqual(x + y + equal + skipped + 2, len(papers))
            self.assertGreater((x, stars["B"]), (y, stars["A"]))
        zero_row = [0, 0, 0, "BLANK", "BLANK"]
        self.assertEqual((zero_row.count(0), zero_row.count("BLANK")), (3, 2))
        scores = [0 if x == "BLANK" else x for x in zero_row]
        for i, first in enumerate(scores):
            for second in scores[i+1:]:
                self.assertEqual(compare([(first, second)]), (0, 0, 1))

    def test_four_paper_denominators(self):
        papers = [(0, 0), None, (0, "BLANK"), (1, "BLANK")]
        pairs = [
            (p[0], 0 if p[1] == "BLANK" else p[1]) for p in papers if p is not None]
        self.assertEqual(compare(pairs), (1, 0, 2))
        self.assertEqual(compare(pairs + [(0, 0)]), (1, 0, 3))
        total = sum(a for a, b in pairs)
        self.assertEqual((total / len(pairs), total / len(papers)), (1/3, 1/4))

    def test_double_mark_does_not_choose_a_rule(self):
        queue = fixture("review.json")["ballots"]
        self.assertEqual([r["status"] for r in queue], ["REVIEW"] * 3 + ["SPOILED", "SPOILED_REISSUED"])
        self.assertEqual(queue[0]["marks"]["B"], [1, 3])
        self.assertEqual(queue[0]["marks"]["D"], [1, 2, 4])
        self.assertEqual(queue[1]["marks"]["D"], [1, 2])
        self.assertEqual(set(queue[2]["marks"].values()), {"BLANK"})
        papers = fixture("impact.json")["ballots"]
        self.assertEqual(papers[0]["status"], "REVIEW")
        marks = papers[0]["marks"]["C"]
        self.assertEqual(marks, [2, 4])
        for value in (0, min(marks), sum(marks) / len(marks), max(marks)):
            hypothetical = [dict(papers[0]["marks"], C=value)] + [r["marks"] for r in papers[1:]]
            totals = {k: sum(r[k] for r in hypothetical) for k in "ABCDE"}
            self.assertEqual(list(totals.values()), [10, 8, 7 + value, 1, 2])
            finalists = sorted(totals, key=totals.get, reverse=True)[:2]
            winner, other = ("A", "B") if value == 0 else ("C", "A")
            self.assertEqual(set(finalists), {winner, other})
            self.assertEqual(compare([(r[winner], r[other]) for r in hypothetical]), (2, 1, 0))
        self.assertEqual(papers[0]["marks"]["C"], marks)
