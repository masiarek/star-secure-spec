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
