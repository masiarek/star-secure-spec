# Run the plaintext STAR prototype

[Gate 1 decisions](../GATES.md#gate-1) · [Source and sample files](https://github.com/masiarek/star-secure-spec/tree/main/phase1) · [Hand calculation](../data/RESULTS.md#base)

**Synthetic records only.** These command-line programs expose every score. They have no encryption, authentication, signatures, eligibility checks or certification. A matching witness file can be fabricated. The exercises test arithmetic and consistency only.

## Try a count and a challenge

From the repository root, use Rust stable with Cargo. Run the following in one shell.

```sh
cd phase1
cargo build --locked
target/debug/count examples/record.json > target/result.json
cat target/result.json
target/debug/verify examples/record.json target/result.json examples/evidence.json
```

Birch has 18 points and Ash has 15. Cedar has 6. The finalists appear in score order, so preferences `[2,3,0]` mean two prefer Birch, three prefer Ash and nobody gives them equal scores. Ash wins. Only the five CAST attempts count. One challenged and one abandoned attempt remain visible in the report.

Try two failures. Each verifier command below should exit with code 1. Run them separately if your shell stops on a failed command.

```sh
target/debug/verify examples/record.json target/result.json
sed 's/"winner":"A"/"winner":"B"/' target/result.json > target/changed.json
target/debug/verify examples/record.json target/changed.json examples/evidence.json
```

The first review lacks evidence and returns INCOMPLETE. The second detects the altered winner and returns REJECTED. The sample [expected report](examples/report.json) is available for comparison.

## Working file contract, version 1

Use the [JSON Schema](schema.json) for the shape of each file. This experimental version is selected by the program revision. Keep the files and programs from the same revision together. Each file is limited to 4 MiB. Use whole number literals for scores. Duplicate keys and unknown fields fail input validation.

- **Record.** Supply one immutable setup with an election ID and ordered candidate IDs. Every attempt has a unique ID, state and one explicit score per candidate in setup order. IDs use 1–64 ASCII letters, digits, underscores or hyphens. Counts, ID uniqueness and score lengths are checked in Rust. An empty array of attempts is allowed.
- **Report.** The setup travels with the count. Totals follow setup order. Exactly two tied leaders advance in setup order. Finalists and preferences are null when there is no runoff. The winner is null for either tie or an empty cast set.
- **Evidence.** The teaching fixture wraps a second record in `observed`. It models an outside observer with the same setup and all attempt IDs, dispositions and scores. Compare by ID regardless of row order. Never use this plaintext exercise as an operational witness protocol. The example repeats the synthetic inputs to illustrate agreement. Neither program establishes where the observations came from.
- **Review.** Compare the entire report with a fresh count. The verifier checks the supplied record against the observations separately. A different setup, a witnessed attempt absent from the record or a conflicting row gives SETUP_MISMATCH, OMITTED_ATTEMPT or CONTRADICTORY_ATTEMPT. List those reasons alphabetically, once each. Append REPORT_MISMATCH for any count report difference, then MISSING_EVIDENCE for an absent evidence argument or unwitnessed row. Contradictions take precedence. Paper is NOT_APPLICABLE. VERIFIED means agreement on these synthetic inputs only.
- **Exit codes.** Zero means a successful count or VERIFIED. One means INCOMPLETE or REJECTED. Two means a usage, file or input error with no result. Omit the optional argument to model missing evidence. An explicitly supplied unreadable file is an input error. Invalid IDs, duplicate IDs, out-of-range scores, wrong lengths and size limits fail before counting. Structurally readable but false report values are checked by recomputation.

## Reproduce the checks

```sh
cargo fmt --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
```

The [integration tests](https://github.com/masiarek/star-secure-spec/blob/main/phase1/tests/reference.rs) execute both binaries on the existing synthetic catalogue and boundary cases. The schema check also requires Python and the test-only jsonschema package. After the build, use `uv run --no-project --with jsonschema==4.25.1 check_schema.py` or follow the [CI workflow](https://github.com/masiarek/star-secure-spec/blob/main/.github/workflows/spec.yml).
