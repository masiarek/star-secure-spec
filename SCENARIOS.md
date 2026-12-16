# Can a correct count hide a wrong winner?

Use the base rows in [the ballot sheet](data/ballots.csv).
The [Voting Lab](https://masiarek.github.io/star-secure-spec/phase1/play.html) calls A Vanilla, B Chocolate and C Mint in the ice cream example.
Treat eligibility and final states as given for this exercise.
Keep the original sheet fixed.

1. **Control.** List the five cast IDs. Add each score column. Does the score leader also win the runoff?
2. **Both rounds.** Use B17 in place of K92 in the working tally for both rounds. Did a record change? Did the number counted change?
3. **Runoff only.** Restore the correct score totals and finalists. Make the same substitution only when adding preferences. Which check would catch it?
4. **Record swap.** This time nobody touches the tally. The published record itself says B17 was cast and K92 was challenged, and every sum and proof is recomputed to match. Does the check from question 3 catch it? Who can?

<details>
<summary>Reveal the arithmetic</summary>

The cast set is K92, P21, M08, Z44 and F32.
Chocolate leads Vanilla 18 to 15.
Mint has 6.
Vanilla wins 3 to 2 because two voters who gave Chocolate 4 gave Vanilla 5.

B17 favors Chocolate.
Replacing K92 changes the score totals to 10, 23 and 6 and flips the runoff to Chocolate 3, Vanilla 2.
In the runoff-only variant the original totals survive.
Neither variant changes any underlying record.
A verifier must independently rebuild each encrypted aggregate from the same authenticated cast set.

</details>

<details>
<summary>Reveal the record swap</summary>

Rebuilding the aggregates no longer helps: the totals 10, 23 and 6 and Chocolate's 3 to 2 win follow correctly from the altered record.
Three things can still catch it.
The K92 voter finds their cast receipt listed as challenged.
The B17 voter finds their challenged ballot listed as cast, with no opening.
Evidence created outside the device, such as the ballot box scanning K92's paper, contradicts the record ([SEC-018](FSD.md#sec-018)).
The paper also still says Vanilla wins, so the audit must address the discrepancy under its escalation rules. A sample alone does not guarantee detection.
Rebuilding the aggregates is necessary but not sufficient.

</details>

[How does the encrypted second round work?](RUNOFF.md) · [Discuss Q-21](QUESTIONS.md#q-21)

## Boundary cases

[STAR voting test library](https://github.com/masiarek/star-voting-library) · [STAR voting rules](https://www.starvoting.org/star) · [BetterVoting](https://bettervoting.com/)

- <a id="cycle"></a>**cycle** uses the three ballots from [BetterVoting issue 347](https://github.com/Equal-Vote/bettervoting/issues/347). In A, B, C order they are (3, 4, 5), (5, 3, 4) and (4, 5, 3). Each candidate earns 12 points and one five-star score. In this plaintext exercise B beats A, C beats B and A beats C, each 2–1. Each wins one matchup. Under [FR-04.6](FSD.md#fr-04-6) stop at the scoring tie. Display “Three tied leaders · Runoff not held · No winner.” Leave runoff counts absent. A 0–0 graph would imply a comparison took place. Compare [the two-seat exercise](ROADMAP.md#bloc-06).
- **all_equal** gives each candidate five points. No pair can be selected under the draft rule. Do not open a runoff.
- **mixed** gives Vanilla 14, Chocolate 10 and Mint 1. T07 and T09 favor Vanilla. T08 scores both finalists 4. Preferences total 2 + 0 + 1 = 3. Vanilla wins.

- **cutoff** tests one leader and a tie for second. Stop before opening runoff totals.
- **runoff** tests two tied leaders and an equal preference. Count one neither and declare no winner.
- **empty** tests a fully challenged contest. No winner can be inferred.
- **scored_runoff_tie** tests a runoff tie between finalists with different score totals: Vanilla 8, Chocolate 4, preferences 1 to 1. This draft stops with UNRESOLVED_TIE. STAR's published tie-breaker would elect Vanilla, the finalist with the higher score ([Q-03](QUESTIONS.md#q-03)).

[Worked answers](data/RESULTS.md) · [Machine-readable answers](data/expected.json) · [Full test plan](TESTS.md)
