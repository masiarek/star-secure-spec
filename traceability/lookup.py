"""Read one active requirement or planned test and its direct links."""
import argparse
import re
from check import records


def clause(fsd, key):
    anchor = key.lower().replace(".", "-")
    before, after = fsd.split(f'<a id="{anchor}"></a>', 1)
    if after.startswith("\n### "):
        text = re.split(r'(?m)^<a id=|^##', after.strip()[4:], 1)[0]
    else:
        text = after.splitlines()[0]
    return f"FSD.md#{anchor}\n{text.strip()}"


def lookup(key, data):
    fsd, links, tests = data
    if key in links:
        requirements, checks = [key], links[key]
    elif key in tests:
        requirements, checks = tests[key][1], [key]
    else:
        raise ValueError(f"Unknown active requirement or test ID {key}")
    parts = [clause(fsd, req) for req in requirements]
    for tid in checks:
        source, targets, method, exercise, expected = tests[tid]
        parts.append(f"{source}#{tid.lower()} · {tid} ({method}) · {', '.join(targets)}"
                     f"\nExercise — {exercise}\nExpected — {expected}")
    return "\n\n".join(parts)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("id", help="For example FR-04.7 or AT-03b")
    args = parser.parse_args()
    try:
        print(lookup(args.id, records()))
    except ValueError as error:
        parser.error(str(error))
