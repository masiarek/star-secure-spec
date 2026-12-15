"""Run with python3 -B traceability/test_lookup.py."""
import unittest
from lookup import lookup, records


class LookupTests(unittest.TestCase):
    def test_all_direct_links(self):
        data = records()
        _, links, tests = data
        for key, ids in links.items():
            output = lookup(key, data)
            self.assertIn(key, output)
            self.assertEqual(output.count("Expected — "), len(ids))
            for tid in ids:
                self.assertIn(tests[tid][-1], output)
        for tid, (_, targets, _, _, expected) in tests.items():
            output = lookup(tid, data)
            self.assertEqual(output.count("FSD.md#"), len(targets))
            self.assertIn(expected, output)
            for key in targets:
                self.assertIn(key, output.split("Exercise —")[0])

    def test_retired_or_unknown(self):
        for key in ("NFR-01", "unknown"):
            with self.assertRaises(ValueError):
                lookup(key, records())


if __name__ == "__main__":
    unittest.main()
