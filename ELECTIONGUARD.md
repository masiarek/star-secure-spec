# ElectionGuard 2.1.0 and STAR Secure

**Reading guide · No protocol or library selected.** Josh Benaloh, Michael Naehrig and Olivier Pereira, Microsoft Research, [ElectionGuard Design Specification, version 2.1.0, August 12, 2024 (PDF)](https://github.com/microsoft/electionguard/releases/download/v2.1/EG_Spec_2_1.pdf). See the [official version index](https://electionguard.vote/spec/).

Search the PDF for the numbered **Verification** boxes below. The numbers refer to this edition only. The [FSD](FSD.md) defines the required outcomes. Each row identifies a design reference and a separate STAR obligation. A change of edition requires reviewing every row and its tests.

## From requirements to evidence

| STAR requirement | ElectionGuard verification | What STAR still needs to establish | Review tests |
|---|---|---|---|
| FR-01, SEC-006 | 1–4, parameters, public keys and election context | Bind the actual STAR rules and trustee roster to the frozen contest. Require a valid quorum for openings. | FR-01, AT-06 |
| SEC-005 | 5–7, identifiers, selection encryptions and vote limits | Prove every score is in 0–5 and each preference bit is consistent with the same encrypted scores. A contest sum limit alone cannot do this. | AT-05 |
| SEC-002 | 8, confirmation codes | Show the receipt match, final disposition and tally verdict separately. | AT-02 |
| SEC-003 | 9, equations (9.A) and (9.B), ballot aggregation | Recompute both score and runoff columns from the same authenticated cast set. | AT-03, AT-03a, AT-03b |
| SEC-003, SEC-006 | 10–11, tally decryption and contents | Check the exact authorized openings, derive finalists, count equal preferences and apply the declared tie rule. | AT-03c, AT-06, FR-04 |
| SEC-003, SEC-018 | 13–14, challenged ballots | Verify challenges and obtain independent evidence of which attempts were cast. In profile E reconcile acceptance records with every published disposition, including ABANDONED. | AT-03, AT-18 |

[Read the acceptance criteria](TESTS.md#security-tests) · [Inspect the encrypted tally design](HE.md) · [Review the suite decision](QUESTIONS.md#q-20)

## One ballot, two different questions

**Voter story.** I challenged B17. I want to confirm that the record matches my receipt and that the attempt was excluded. AT-02 should show a match and a challenged state. The receipt alone says nothing about the winner.

**Auditor story.** I want to reconstruct both rounds without learning individual cast scores. Verification 9 checks both components of an aggregate ciphertext. For STAR, repeat the check for every required column, including both directions of the runoff.

The illustration uses [invented plaintext ballots](data/ballots.csv) so you can check the arithmetic. Each square represents one preference. The letters identify Vanilla and Chocolate.

| Report | Scores A / B / C | Runoff preferences | Expected verdict |
|---|---|---|---|
| AT-03 · Honest | 15 / 18 / 6 | A ■■■ 3 · B ■■ 2 | VERIFIED with complete evidence. Vanilla wins. |
| AT-03a · B17 replaces K92 twice | 10 / 23 / 6 | A ■■ 2 · B ■■■ 3 | REJECTED. Score and runoff aggregates disagree with the cast set. |
| AT-03b · Replacement in runoff alone | 15 / 18 / 6 | A ■■ 2 · B ■■■ 3 | REJECTED. The score check passes and the runoff check fails. |
| AT-18 · Published dispositions also swapped | 10 / 23 / 6 | A ■■ 2 · B ■■■ 3 | Aggregation agrees with the altered record. REJECTED with contradictory independent evidence, INCOMPLETE without it. |

**Why the last two rows matter.** K92 favors Vanilla. B17 favors Chocolate. Substitution removes one preference from Vanilla and adds one to Chocolate. The count stays five. AT-03b asks whether the tally follows the record. AT-18 asks whether the record reflects what happened. These examples specify expected outcomes. They contain no cryptographic proof vectors.

## A test for the STAR extension

Take scores A = 5, B = 4, C = 1. The ordered pair of bits (A over B, B over A) must be (1, 0). Reversing the bits gives (0, 1). Each bit remains in range and their sum still equals one. **AT-05 must reject the contradiction.** For equal scores the only valid pair is (0, 0). A future proof design must establish these relations without revealing the scores.

## ElectionGuard Rust implementation status

**Checked December 14, 2026.** Microsoft describes its [ElectionGuard 2.1.0 Rust implementation](https://github.com/microsoft/electionguard-rust/blob/e0378a95cf6d59ede0004b1d580b78e43b1d1957/README.md) as **incomplete and experimental**. This status applies to the Rust code. The design specification is a separate publication.

| Public evidence | What we found |
|---|---|
| [Main branch history](https://github.com/microsoft/electionguard-rust/commits/main/) | The [latest commit](https://github.com/microsoft/electionguard-rust/commit/e0378a95cf6d59ede0004b1d580b78e43b1d1957) was May 20, 2025 (UTC). |
| [GitHub releases](https://github.com/microsoft/electionguard-rust/releases) | No published releases. |
| [Open pull requests](https://github.com/microsoft/electionguard-rust/pulls) | Three automated dependency updates and [one contribution of test utilities](https://github.com/microsoft/electionguard-rust/pull/34). |

The repository was unarchived at review time. The long gap between commits does not establish that Microsoft discontinued development or explain the cause. Recheck these sources before any adoption decision.

## Could we reuse Rust code?

STAR Secure treats the Rust project as a reference for comparison. The plaintext prototype uses Rust. No cryptography language or dependency has been selected.

Before adopting code, pin a revision, check its license and maintenance history, and document which verification boxes it implements. Compare published vectors and independently derived expected results with a separate verifier. Require review of dependencies, unsafe code, secret handling and the STAR-specific proofs. Agreement between two programs sharing the same tally routine is weak evidence of correctness.
