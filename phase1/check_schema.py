"""Apply the Phase 1 lexical restrictions before checking the JSON structure."""
import json
from pathlib import Path

from jsonschema import Draft202012Validator


def reject_number(token):
    raise ValueError(f"Expected an integer literal, got {token}")


def unique_fields(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("Duplicate field")
    return result


root = Path(__file__).resolve().parent
schema = json.loads((root / "schema.json").read_text())
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)
for filename in ("examples/record.json", "examples/report.json", "examples/evidence.json",
                 "target/result.json", "target/review.json"):
    data = json.loads((root / filename).read_text(), object_pairs_hook=unique_fields,
                      parse_float=reject_number, parse_constant=reject_number)
    validator.validate(data)

# The end anchor in a regular expression can match before a trailing newline.
# The schema must reject such an ID just as strict_input_contract does in Rust.
record = json.loads((root / "examples/record.json").read_text())
for invalid in ("base\n", "base\r", "base\u2028", "base\u2029", "a" * 65, ""):
    record["setup"]["election"] = invalid
    if validator.is_valid(record):
        raise ValueError(f"Schema accepted invalid ID {invalid!r}")

draw = json.loads((root / "examples/draw.json").read_text())
validator.validate(draw)
validator.validate({"observed": draw})
for policy in ({"rule": "STAR"}, {"rule": "STOP"}):
    draw["setup"]["tie_policy"] = policy
    validator.validate(draw)
for policy in (None, {}, {"rule": "DRAW"}, {"rule": "STOP", "lot_order": ["A", "B"]},
               {"rule": "STAR", "lot_order": None}, {"rule": "STAR", "lot_order": []},
               {"rule": "STAR", "lot_order": ["A", "A"]}):
    draw["setup"]["tie_policy"] = policy
    if validator.is_valid(draw):
        raise ValueError(f"Schema accepted invalid tie policy {policy!r}")
