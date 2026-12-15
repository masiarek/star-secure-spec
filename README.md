# STAR Secure · Election specification library

**Research draft 0.1 · Unsuitable for real elections.** This public collection contains requirements, scenarios and synthetic reference data only. No voting software, approved cryptographic suite or election certification is provided.

## Start with a puzzle

Five ballots were cast. The tally uses five records. Every receipt matches. Can the tally still be wrong?

[Try the substitution scenario](SCENARIOS.md) before reading [the expected results](data/expected.json). Then inspect [SEC-003](FSD.md#sec-003) to see what an independent verifier must establish.

| Review question | Read |
|---|---|
| What must the system do? | [Functional specification](FSD.md) |
| Whom must we trust? | [Threat model and open decisions](THREAT-MODEL.md) |
| What can we add while encrypted? | [Homomorphic tally specification](HE.md) |
| What would disprove each claim? | [Acceptance tests](TESTS.md) |
| Which inputs are shared across tests? | [Master data](data/master.json) · [Synthetic ballots](data/ballots.csv) · [Data dictionary](data/README.md) |

For hands-on arithmetic, visit [STAR Toy](https://masiarek.github.io/star-toy/). Its small numbers, simulated checks and visible secrets are teaching aids. This library requires independent evidence for each security claim.

## Review policy

Keep IDs stable. Update the requirement, test and affected data together. Document changes to expected outcomes and request independent recalculation. Use invented data only. Never submit voter records, operational credentials, secret keys or live election logs.

## Reading

- [STAR Voting](https://www.starvoting.org/star) for the two-round voting rule.
- [ElectionGuard specifications](https://electionguard.vote/spec/) for comparison with published cryptographic election protocols.
- [US Election Assistance Commission voting system guidelines](https://www.eac.gov/voting-equipment/voluntary-voting-system-guidelines) for broader assurance questions.

These are references. No endorsement, compatibility or compliance is claimed.
