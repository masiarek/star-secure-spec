"""Check draft references and synthetic arithmetic only. No election verification."""
from pathlib import Path
import csv
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_examples():
    master = json.loads(read("data/master.json"))
    answers = json.loads(read("data/expected.json"))
    groups = {}
    keys = set()
    candidates = list(master["candidates"])
    require(candidates == list("ABC"), "review worked examples for candidate changes")
    for row in csv.DictReader(read("data/ballots.csv").splitlines()):
        key = row["case"], row["id"]
        require(key not in keys and row["state"] in master["states"], key)
        keys.add(key)
        scores = tuple(int(row[c]) for c in candidates)
        require(all(0 <= s <= 5 for s in scores), key)
        groups.setdefault(row["case"], {})[row["id"]] = (row["state"], scores)
    for name, group in groups.items():
        cast = [scores for state, scores in group.values() if state == "CAST"]
        totals = [sum(row[i] for row in cast) for i in range(3)]
        a, b, c = sorted(range(3), key=totals.__getitem__, reverse=True)
        winner = prefs = None
        if cast and totals[b] > totals[c]:
            prefs = {candidates[a]: 0, candidates[b]: 0, "neither": 0}
            for row in cast:
                pick = "neither" if row[a] == row[b] else candidates[max((a, b), key=row.__getitem__)]
                prefs[pick] += 1
            if prefs[candidates[a]] != prefs[candidates[b]]:
                winner = max((candidates[a], candidates[b]), key=prefs.__getitem__)
        outcome = "DECIDED" if winner else ("UNRESOLVED_TIE" if cast else "NO_BALLOTS")
        expected = dict(counted=len(cast), scores=dict(zip(candidates, totals)),
                        preferences=prefs, status=outcome, winner=winner)
        require(answers[name] == expected, name)
    variants = {"both_rounds_substitution", "runoff_only_substitution", "disposition_swap"}
    require(set(answers) == set(groups) | variants, "missing cases or unexpected outputs")
    base = groups["base"]
    require(base["K92"][0] == "CAST" and base["B17"][0] == "CHALLENGED", "base dispositions")
    changed = [row for key, (state, row) in base.items()
               if key == "B17" or (state == "CAST" and key != "K92")]
    altered = dict(zip(candidates, map(sum, zip(*changed))))
    for name in variants:
        report = answers[name]
        totals = answers["base"]["scores"] if name == "runoff_only_substitution" else altered
        require(report["reported_scores"] == totals, name)
        a = sum(x > y for x, y, _ in changed)
        b = sum(y > x for x, y, _ in changed)
        require(report["reported_preferences"] == {"A": a, "B": b, "neither": len(changed)-a-b}, name)
        require(report["verification"] == "REJECTED", name)
    swap = answers["disposition_swap"]
    require(swap["record_states"] == {"B17": "CAST", "K92": "CHALLENGED"}
            and swap["arithmetic"] == "CONSISTENT", "swap metadata")
    print(len(groups), "arithmetic cases and", len(variants), "altered reports checked")
    for case, labels in master["case_labels"].items():
        require(case in groups and list(labels) == candidates and len(set(labels.values())) == 3, case)
    return master["candidates"], groups, answers, master["case_labels"]


def check_capacity():
    """Check the worked tables independently from the browser calculator."""
    rows = {}
    for line in read("CAPACITY.md").splitlines():
        if re.match(r"^\| (?:[0-9]|BV2181-)", line):
            key, *values = [cell.strip().replace(",", "") for cell in line.strip("|").split("|")]
            rows[key] = list(map(int, values))
    for n in (3, 6, 10, 20, 61, 100, 1000):
        pairs = sum(range(n))
        size = n + 2 * pairs
        require(rows[str(n)] == [pairs, size, 302 * size], f"capacity at N={n}")
    for case, b in (("A", 302), ("B", 319)):
        scores = 61 * b
        checks = sum(range(61)) * b
        require(rows["BV2181-" + case] == [b, scores, 2*checks, scores + 2*checks, checks], case)
    print("BV2181 candidate and volume tables checked")


def method_links(method, guide):
    return ", ".join(f"[{code}]({guide}#method-{code.lower()})" for code in method.split(", "))


def records():
    fsd = read("FSD.md")
    ids = re.findall(r'^(?:- (?:<a [^>]+></a>)?\*\*|### |\| (?:<a [^>]+></a>)?)'
                     r'(FR-\d+\.\d+|SEC-\d+|NFR-\d+)\b', fsd, re.M)
    require(len(ids) == len(set(ids)) and ids, "duplicate or missing requirements")
    for anchor in ("methods", "method-a", "method-i", "method-t", "method-d"):
        require(f'id="{anchor}"' in read("TESTS.md"), anchor)
    tests = {}
    links = {key: [] for key in ids}
    for source in ("TESTS.md", "testing/ACCEPTANCE.md"):
        for row in read(source).splitlines():
            if not row.startswith("| "):
                continue
            cells = [x.strip() for x in row.strip("|").split("|")]
            tid = re.sub(r"\[([^]]+)\]\([^)]+\)", r"\1", re.sub("<[^>]*>", "", cells[0]))
            if not re.match(r"(AT|FT|NT|UAT)-", tid):
                continue
            require(len(cells) == 5 and all(cells) and tid not in tests, row)
            require('id="' + tid.lower() + '"' in cells[0], tid)
            base = "../" if source.startswith("testing/") else ""
            guide = "../TESTS.md" if base else ""
            require(f"[{tid}]({base}traceability/RTM.md#map-{tid.lower()})" in cells[0], tid)
            targets = re.findall(r"\[([^]]+)\]", cells[1])
            expected = ", ".join(f"[{k}]({base}FSD.md#{k.lower().replace('.', '-')})" for k in targets)
            require(cells[1] == expected, tid)
            method = ", ".join(re.findall(r"\[([AITD])\]", cells[2]))
            require(method and cells[2] == method_links(method, guide), tid)
            cells[2] = method
            require(len(targets) == len(set(targets)), tid)
            for key in targets:
                require(key in links, key)
                links[key].append(tid)
            tests[tid] = (source, targets, *cells[2:])
    gaps = [k for k in ids if not links[k]]
    require(not gaps, f"unmapped requirements {gaps}")
    stories = read("requirements/STORIES.md")
    references = re.findall(r'\b(?:AT|FT|NT|UAT)-\d+[a-z]?\b', stories)
    require(set(references) <= tests.keys(), "unknown story test")
    return fsd, links, tests


def matrix():
    fsd, links, tests = records()
    ids = list(links)

    def requirement(key):
        anchor = key.lower().replace(".", "-")
        require(f'id="{anchor}"' in fsd, key)
        return f"[{key}](../FSD.md#{anchor})"
    def test(tid):
        return f"[{tid}](../{tests[tid][0]}#{tid.lower()})"
    lines = ["# Requirements traceability matrix", "",
             "[Project map](../PROCESS.md) · [RTM lesson](https://masiarek.github.io/requirements-guide/#matrix) · [User stories](../requirements/STORIES.md)", "",
             f"**{len(ids)} requirement IDs · {len(tests)} test definitions · {sum(map(len, links.values()))} links.** "
             "Every listed requirement has a proposed check. No system or user tests have run. A link does not prove full clause coverage.", "",
             "Generated from the FSD and the functional, security, quality and UAT test tables. FR section headings are groups. T means test, D demonstration, I inspection and A analysis.", "",
             "## Requirements", "", "| Requirement | Planned checks |", "|---|---|"]
    for key in ids:
        lines.append(f"| {requirement(key)} | {', '.join(map(test,links[key]))} |")
    lines += ["", "## Tests", "", "| Test | [Method](../TESTS.md#methods) | Requirements |", "|---|---|---|"]
    for tid, (_, targets, method, _, _) in tests.items():
        lines.append(f"| <a id='map-{tid.lower()}'></a>{test(tid)} | {method_links(method, '../TESTS.md')} | {', '.join(map(requirement,targets))} |")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    import results
    report = results.render(*check_examples())
    check_capacity()
    output = matrix()
    if sys.argv[1:] == ["--write"]:
        (ROOT / "traceability/RTM.md").write_text(output, encoding="utf-8")
        (ROOT / "data/RESULTS.md").write_text(report, encoding="utf-8")
    require(read("data/RESULTS.md") == report, "stale answer key, regenerate with --write")
    require(read("traceability/RTM.md") == output, "stale matrix, regenerate with --write")
    print(output.splitlines()[4])
