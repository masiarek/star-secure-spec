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
