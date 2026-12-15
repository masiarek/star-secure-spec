# Can a correct count hide a wrong winner?

Use the base rows in [the ballot sheet](data/ballots.csv). Treat eligibility and final states as given for this exercise. Keep the original sheet fixed.

1. **Control.** List the five cast IDs. Add each score column. Does the score leader also win the runoff?
2. **Both rounds.** Use B17 in place of K92 in the working tally for both rounds. Did a record change? Did the number counted change?
3. **Runoff only.** Restore the correct score totals and finalists. Make the same substitution only when adding preferences. Which check would catch it?

<details>
<summary>Reveal the arithmetic</summary>

The cast set is K92, P21, M08, Z44 and F32. Birch leads Ash 18 to 15. Cedar has 6. Ash wins 3 to 2 because two voters who gave Birch 4 gave Ash 5.

B17 favors Birch. Replacing K92 changes the score totals to 10, 23 and 6 and flips the runoff to Birch 3, Ash 2. In the runoff-only variant the original totals survive. Neither variant changes any underlying record. A verifier must independently rebuild each encrypted aggregate from the same authenticated cast set.

</details>

## Boundary cases

- **cutoff** tests one leader and a tie for second. Stop before opening runoff totals.
- **runoff** tests two tied leaders and an equal preference. Count one neither and declare no winner.
- **empty** tests a fully challenged contest. No winner can be inferred.

[Machine-readable answers](data/expected.json) · [Full test plan](TESTS.md)
