# Synthetic data dictionary

**[Read the answer key · Ballots, scores and runoff votes](RESULTS.md)**

We use [synthetic inputs](../GLOSSARY.md#synthetic-inputs) (example data created for testing) to check the count without using real voter records.

**[STAR Ballot Format v0.1](star-ballot/index.md)** is a separate paper-entry and reporting proposal. Compare three CSV spellings of eight papers and see how an unresolved double mark can change the winner. The Phase 1 record and catalogue below stay unchanged.

The [Bloc STAR fixture](bloc-two-seats.yaml) is a standalone future-scope example for the [roadmap](../ROADMAP.md#bloc). Its expected winners are separate from the single-winner catalogue.

[Master data](master.json) defines the arithmetic profile only.
The default columns A, B and C stand for Vanilla, Chocolate and Mint.
The `case_labels` entries change only the display names for individual exercises.
In the [Voting Lab](https://masiarek.github.io/star-secure-spec/phase1/play.html), compare `same_totals_x` with Lunch and `same_totals_y` with Dessert.
The cutoff exercise uses the Breakfast names with a smaller set of ballots.
The master file deliberately omits real election configuration and cryptographic material.

[Ballots](ballots.csv) contains independent cases.
Group by case before counting.
The id identifies an attempt within that case and carries no voter identity.
Only CAST contributes.
A, B and C are integer scores.
Even abandoned selections are visible here solely for arithmetic testing.
Never publish this format for actual voters.

The [JSON file for automated checks](expected.json) has one key per case, plus three deliberately incorrect reports defined in [the scenarios](../SCENARIOS.md).
Preferences are keyed by candidate ID, independent of ranking order.
Null means no runoff or no winner, as applicable.
DECIDED describes arithmetic only.
REJECTED describes the verification of a false report.
In `disposition_swap` the record itself is altered as `record_states` shows.
Its arithmetic is CONSISTENT with the altered record, and only evidence from outside the voting device makes the verdict REJECTED ([SEC-018](../FSD.md#sec-018)).
No hashes, ciphertexts or proofs are simulated.

Expected results follow this draft's tie policy.
Under STAR's published tie-breaker, `scored_runoff_tie` would elect A instead ([Q-03](../QUESTIONS.md#q-03)).
Any change to an expected result needs an independent recount from the ballot sheet.
