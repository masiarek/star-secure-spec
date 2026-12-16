# User stories and acceptance criteria

Under the [two research profiles](../FSD.md#scope), paper, polling-place and managed-device procedures apply only to P. Remote profile E requires independent cast evidence even without paper.

[STAR Voting Education and Test-Case Library](https://masiarek.github.io/star-voting-library/) · [BetterVoting case mapping](../testing/BPML.md#bettervoting-test-catalogue)

[Project map](../PROCESS.md) · [Writing lesson](https://masiarek.github.io/requirements-guide/#write) · [Goals and roles](../FSD.md#goals)

These proposed stories explain the goals. The FSD owns the obligations. AC numbers belong to this catalogue. Each criterion names observable evidence. Follow the test IDs in the [reverse index](../traceability/RTM.md#tests) to the precise clauses.

| Story and goal | As a participant, what do I need and why? | Acceptance criterion | Verification |
|---|---|---|---|
| US-01 · G-2 | As an observer I need to inspect the rules before voting so changes are detectable. | AC-01 · The frozen context is public before opening. Changing candidate order requires a new ID. | FT-01, FT-02 |
| US-02 · G-1, G-4 | As a voter using audio I need to correct a score and check my paper independently. | AC-02 · The reviewed and printed vectors both show 0, 4, 5 after correction. | FT-05, UAT-01 |
| US-03 · G-3 | As a voter I need to challenge an attempt without exposing my later cast vote. | AC-03 · Only the challenged attempt opens, its paper is spoiled and the replacement uses fresh randomness. | FT-08, AT-01, UAT-02 |
| US-04 · G-2 | As an independent verifier I need both rounds checked so a correct ballot count cannot conceal substitution. | AC-04 · Accept complete valid evidence and reject each changed round. Independent disposition evidence is checked separately. | AT-03, AT-03a, AT-03b, AT-18 |
| US-05 · G-3 | As a trustee I need an explicit opening policy to avoid releasing individual choices. | AC-05 · A quorum may open only authorized aggregates. | AT-04, AT-06 |
| US-06 · G-1 | As a poll worker I need to reconcile activations and paper so a missing cast record cannot be silently ignored. | AC-06 · A difference of one is reported and blocks certification. | FT-15, UAT-03 |
| US-07 · G-5 | As a voter I need a paper route during loss of service. | AC-07 · A mock outage still permits voting. The batch remains separately accountable. | FT-18, UAT-04 |
| US-08 · G-2, G-3 | As a voter I need to dispute a wrong receipt status without disclosing my vote. | AC-08 · The dispute is logged and tracked without cast choices. | FT-20, AT-02, UAT-02 |
| US-09 · G-1, G-2 | As a certifier I need missing and conflicting evidence distinguished so an incomplete result cannot pass. | AC-09 · Contradictions take precedence. No verdict triggers automatic certification. | FT-13, FT-14, UAT-05 |
| US-10 · G-4 | As a first-time voter I need to understand what my receipt proves. | AC-10 · I can distinguish a matching fingerprint from cast status and final verification. | NT-05, UAT-02 |

## Review questions

- Who cannot complete the task independently? Include those participants in the study design.
- Which participant would notice the failure? Ask them to describe both successful and failed outcomes.
- What remains unobservable? A voter observing the right interface cannot establish that logs preserve anonymity. Pair usability work with [threat analysis](../THREAT-MODEL.md).

## From a library example to a requirement

Start with the [STAR Voting Education and Test-Case Library](https://masiarek.github.io/star-voting-library/). Read [Two denominators, one winner](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/runoff_percentages.html) and compare [BV210 in the process map](../testing/BPML.md#bettervoting-test-catalogue).

**US-11 · G-2.** As a results reader, I want to see how many ballots expressed no preference so I can tell whether a percentage describes everyone who cast a ballot or only those who preferred a finalist.

**AC-11.** Given the Y fixture, the report shows Ash 0, Birch 1 and neither 2 out of three casts. If percentages appear, the reader can identify their denominator. No percentage is computed over zero expressed preferences.

Trace to [FR-04.11](../FSD.md#fr-04-11) and [UAT-06](../testing/ACCEPTANCE.md#uat-06). A correct winner alone would miss this reporting error. The example motivates the proposed clause. Review it with actual readers before approving.
