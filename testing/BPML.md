# Automatic runoff · Business Process Master List

[Learn the count](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff.html) · [Encrypted example](../RUNOFF.md) · [Open design question Q-21](../QUESTIONS.md#q-21)

These proposed rows supplement the [BetterVoting BPML](https://docs.google.com/spreadsheets/d/1liOfuP3iE4Y5saNRTwB-j5JF42yO7sp9-1owNN4CCtg/edit?gid=0#gid=0). The existing sheet identifies **BV90** for scoring and runoff divergence, **BV705** for the preference matrix and a separate tie procedure. These are related references. The new SR IDs are local proposals for STAR Secure.

## Count one example before reading about encryption

The [automatic runoff examples document](https://docs.google.com/document/d/1Htd-g_SX-KneqcsSdqaowlTosR57VljpLEFA34sHO24/edit?tab=t.0) gives two ballots of 5, 4, 0 and one of 0, 5, 0. The totals are A = 10, B = 13, C = 0. The first two ballots favor A by one point each. The last favors B by five points but contributes only one preference. A wins 2 to 1. Compare this with X in the encrypted example, where the last ballot is 0, 3, 0 instead.

## Suggested BPML entries

Use **Voting Methods** for L1 and **Voting Methods-Single Winner** for Level 2. The table supplies the other four columns. [FSD counting clauses](../FSD.md#fr-04) · [Test cases](../TESTS.md#functional-checks)

| Level 3 process | Functional specification or training | Test case | Additional information and expected result |
|---|---|---|---|
| SR-01 · Establish eligible inputs | FR-04.1–2, SEC-018 | FT-09, AT-18 | Freeze the same authenticated cast set for both rounds. Exclude challenged and abandoned attempts. |
| SR-02 · Select finalists | FR-04.3–6 | FT-11, FT-12 | Advance two highest scorers. Two tied leaders advance. Stop when the draft cannot select two. Resolve Q-03 before adopting another rule. |
| SR-03 · Compare each ballot | FR-04.7, BV705 | FT-21, FT-22 | Higher score gives one preference regardless of gap. Prove consistency for encrypted comparisons. |
| SR-04 · Account for equal scores | FR-04.7, FR-04.11 | FT-11, FT-21 | Neither gets a preference on that ballot. Retain it in the cast count. A preferences + B preferences + neither equals cast count. |
| SR-05 · Determine winner | FR-04.8–10, BV90 | FT-11, FT-12, FT-21 | Higher preference count wins. X reverses the lead. Empty and unresolved contests have no winner. |
| SR-06 · Publish and explain | FR-04.11, NFR-05 | FT-11, NT-05 | Show totals and both preference counts plus neither for a completed runoff. Explain any denominator used. No invented counts for an unheld runoff. |
| SR-07 · Independently verify | SEC-003, SEC-004, SEC-018 | AT-03, AT-03b, AT-18 | Rebuild both rounds, check evidence and authorized openings. An altered runoff alone must fail even when score totals match. |

## How to read percentages

In Y, Birch has one preference, Ash has zero and two ballots favor neither. Birch has **1 of 1 expressed preferences** and **1 of 3 cast ballots**. Both descriptions are true. Reporting only “100%” hides the denominator. If nobody expresses a preference, the expressed-preference percentage is undefined. A tie in this draft remains unresolved.

[Two denominators, one winner](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/runoff_percentages.html) · [Example with nine candidates](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/cases/cases_pages/06b_c9_runoff-overturns-leader.html) · [Slide outline](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff_slides.html)

## BetterVoting test catalogue

[Compare election and contest terminology in BetterVoting](../RELATED.md#terms).

Use the [test catalogue](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit?gid=0#gid=0) for scenario discovery and the [STAR Voting Education and Test-Case Library](https://masiarek.github.io/star-voting-library/) for explanations and examples. The BPML describes workflows. The catalogue identifies concrete cases. The FSD defines STAR Secure behavior.

These are thematic matches. Search by BV ID if the sheet is reordered. The links point to the rows at review time. No BetterVoting pass or failure is a STAR Secure result.

| Catalogue case | Process | Requirement → local test | Reuse decision |
|---|---|---|---|
| [BV10](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A6:V6) · Equal preference | SR-04 | FR-04.7 → FT-11 | Adapt the two-candidate example to our three-candidate synthetic profile. |
| [BV90](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A29:V29) and [BV155](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A55:V55) · Score leader loses | SR-05 | FR-04.8 → FT-21 | Use X as an independently calculated reversal. Confirm source ballots before calling it an exact reproduction. |
| [BV200](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A65:V65) · Ties and equal preferences | SR-04, SR-05 | FR-04.7, FR-04.9 → FT-12 | Distinguish equal scores on one ballot from a tied contest. |
| [BV210](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A67:V67) · Reporting equal preferences | SR-06 | FR-04.11, NFR-05 → UAT-06 | Review denominator labels and raw counts. Keep the [historical display issue](https://github.com/Equal-Vote/star-server/issues/802) separate from local findings. |
| [BV705](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A183:V183) · Preference matrix | SR-03 | SEC-005 → FT-22 | Reuse the logic. The public example cannot authorize extra encrypted openings. |
| [BV1680](#bv1680) · One-star pattern | SR-02, SR-06 | [FR-04.6](../FSD.md#fr-04-6) → [FT-12](../TESTS.md#ft-12) | Additional worked example of a cutoff tie. |
| [BV2120](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A470:V470) · Multi-level tie | SR-05 | FR-04.9 → FT-12 | Compare policies under Q-03 before adopting any winner. |

For an exact import, record a versioned source, candidate order, ballot multiplicities, blanks, tie and rounding policies, then derive totals, finalists, preferences and verdict separately. Review any difference. Never infer cryptographic validity from a matching winner.

<a id="bv1680"></a>
## BV1680 · Can three identical ballots leave the result unresolved?

**Classification.** A synthetic scenario for testing finalist selection and explaining a [voting style](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/voting_styles/protest_vote.html). “Protest” describes one possible intention. The count can establish only the recorded scores.

| Copies | Andre | Blake | Carmen | David | Ella |
|---|---|---|---|---|---|
| 3 | 0 | 1 | 0 | 0 | 0 |
| Total points | 0 | 3 | 0 | 0 | 0 |

**Expected observation under the Secure STAR draft.** Blake leads. Four candidates tie for the second finalist position. [FR-04.6](../FSD.md#fr-04-6) requires UNRESOLVED_TIE. Stop before opening any runoff. Blake would beat any one of the four 3–0 in a hypothetical comparison. Reporting an actual runoff or declaring Blake elected would bypass this draft’s stopping rule. Other tie protocols can differ.

**Range of scores.** Calculate maximum minus minimum within each ballot. Each has range 1 − 0 = 1. All 3 of 3 ballots (100%) fall in that bucket. The range of candidate totals is 3, a different statistic. As a control, add one all-zero ballot. The range-1 bucket becomes 3 of 4 (75%) and the range-0 bucket becomes 1 of 4 (25%). Candidate totals stay unchanged. State the denominator and include flat ballots in this exercise.

**Scope.** Use plaintext teaching data. Aggregate candidate totals alone cannot recover this distribution. For example, (0, 3, 0, 0, 0) plus two all-zero ballots has the same totals as the original three ballots and ranges 3, 0, 0. Any encrypted range report needs separate evidence and disclosure review.

**Historical context.** For [the BetterVoting election](https://bettervoting.com/tg284w/), [issue 1188](https://github.com/Equal-Vote/bettervoting/issues/1188) records the browser and beta setting behind the missing chart. [Issue 1187](https://github.com/Equal-Vote/bettervoting/issues/1187) concerned the administration screen. See also [the denominator discussion](https://github.com/Equal-Vote/bettervoting/issues/1487).

<a id="span"></a>
## Does a wider span express more preferences?

**Teaching exercise only.** Imagine the finalists are A and B. The ballot (5, 5, 5, 0, 0) gives neither finalist a preference. The narrower ballot (4, 3, 3, 3, 3) gives A one full runoff preference. If the finalists are A and E, the first ballot also gives A one preference. Span alone cannot measure influence.

For five candidates there are ten possible pairs. Count how many pairs have unequal scores to see how many possible runoffs the ballot distinguishes. Only the actual finalists matter for the single-winner runoff.

| Scores in A–E order | Span | Distinct scores | Population variance | Pairs with a preference |
|---|---:|---:|---:|---:|
| 5, 5, 5, 0, 0 | 5 | 2 | 6 | 6 of 10 |
| 5, 4, 3, 2, 0 | 5 | 5 | 2.96 | 10 of 10 |
| 4, 4, 3, 3, 2 | 2 | 3 | 0.56 | 8 of 10 |
| 5, 5, 5, 5, 5 | 0 | 1 | 0 | 0 of 10 |

**Why six?** Each of three candidates scored 5 beats each of two candidates scored 0. That gives 3 × 2 = 6 strict comparisons. The other four pairs tie. Separately, the mean score is 3 and the average squared deviation is (3 × 4 + 2 × 9) / 5 = 6. The two sixes are a coincidence. The second row shows how the measures diverge.

**Keep the denominator visible.** Under [STAR’s blank rule](https://www.starvoting.org/blank_vs_zero), three fives and two blanks give a span of 5. Looking only at the three marked fives gives a span and variance of zero. An explicit zero is a mark. A positive-only calculation discards it too. With no positive scores that calculation is undefined. Preserve raw blanks in synthetic exercises before converting them to zero. [Secure STAR currently requires explicit scores](../FSD.md#fr-02-2).

### Three different checks

- **Find a record.** [Tim Peters’ voter walkthrough](https://discuss.python.org/t/analyzing-the-2025-sc-election/105303/12) compares a receipt identifier with an exported row. This is read-only. For secret elections, use [encrypted evidence](../ROADMAP.md#receipt-exports) because a plaintext lookup can disclose choices to anyone holding the code.
- **Reproduce the outcome.** [His original count](https://discuss.python.org/t/analyzing-the-2025-sc-election/105303) runs Bloc STAR. Reproducing a result from a file still leaves the completeness and authenticity of the input to verify.
- **Explore voting patterns.** Histograms and repeated searches for a candidate who defeats every remaining opponent answer different questions. A tied pair can prevent a strict Condorcet winner even when Bloc STAR fills every seat. See [BetterVoting’s report proposal](https://github.com/Equal-Vote/bettervoting/issues/1196).

Use invented ballots for these statistics. They establish neither voter intent nor correct inclusion. Adding them to encrypted election reports would require separate evidence and disclosure review.
