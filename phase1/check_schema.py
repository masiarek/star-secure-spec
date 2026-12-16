"""Check the published formats against the Rust walkthrough. Run after cargo build."""
import json
from pathlib import Path
import subprocess
from jsonschema import Draft202012Validator

root = Path(__file__).resolve().parent
schema = json.loads((root / "schema.json").read_text())
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)
for path in (root / "examples").glob("*.json"):
    validator.validate(json.loads(path.read_text()))


def sample(program, *files, expected_exit=0):
    result = subprocess.run(
        [root / "target/debug" / program, *(root / "examples" / f for f in files)],
        stdout=subprocess.PIPE, check=False,
    )
    if result.returncode != expected_exit:
        raise SystemExit(f"{program} exited {result.returncode}")
    validator.validate(json.loads(result.stdout))


sample("count", "record.json")
sample("verify", "record.json", "report.json", "evidence.json")
sample("verify", "record.json", "report.json", expected_exit=1)
