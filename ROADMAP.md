# STAR Secure roadmap

[Project map](PROCESS.md) · [Current scope](FSD.md#scope) · [Open decisions](QUESTIONS.md)

**Priority decision proposed for review.** Complete the single-winner reference case first. Plan Bloc STAR as the first multi-winner extension. Both remain research exercises. These milestones do not authorize implementation or a binding election.

| Priority | Milestone | Evidence needed to move forward |
|---|---|---|
| Must · current | One supervised, single-winner STAR contest | Reproduce the [plaintext examples](SCENARIOS.md), resolve the [encrypted runoff](QUESTIONS.md#q-21) and document paper reconciliation, verification and disclosure decisions. |
| Should · next extension | One Bloc STAR contest with two seats | Reuse the single-winner checks, independently reproduce both seats, review additional disclosures and agree on tie and stopping rules. |
| Deferred | More seats and larger candidate fields | Repeat the [capacity study](CAPACITY.md) for additional runoff proofs, openings and audit work. |
| Separate scope decisions | Proportional STAR, multiple contests, district-specific rules and remote voting | Each needs its own goals, electorate, threat assumptions and acceptance criteria. |

<a id="bloc"></a>
## Bloc STAR · One board, two seats

**User story.** As an association member filling two identical board positions, I want to see how each seat was awarded so I can check that the first winner was removed and every voter's ballot still counted for the second seat.

Bloc STAR is majoritarian. A cohesive majority can win every seat. If the association wants proportional representation, review that goal before selecting this method. Electing a president and a treasurer separately would instead involve two distinct contests.

**Learn the rule** in the [STAR Voting Library](https://masiarek.github.io/star-voting-library/02_STAR_Bloc/index.html) and compare its [two-seat baseline](https://masiarek.github.io/star-voting-library/02_STAR_Bloc/02_Examples/cases/cases_pages/00_c3_b3_bloc-baseline-2-seats.html).

### BLOC-01 · Can the third-highest scorer win?

Use [five synthetic ballots](data/bloc-two-seats.yaml). Score once. For each seat, choose the two highest-scoring remaining candidates and count each ballot's preference between them. Remove only the winner from consideration. Keep each ballot at full weight.

| Number of ballots | Ash | Birch | Cedar |
|---|---|---|---|
| 3 | 5 | 4 | 5 |
| 1 | 5 | 5 | 0 |
| 1 | 4 | 5 | 0 |
| Total points | 24 | 22 | 15 |

| Seat | Finalists | Preferences | Neither | Elected |
|---|---|---|---|---|
| 1 | Ash and Birch | Ash 3, Birch 1 | 1 | Ash |
| 2 | Birch and Cedar | Birch 2, Cedar 3 | 0 | Cedar |

The first three ballots prefer Ash to Birch, then Cedar to Birch. The fourth ballot gives no preference in the first runoff and favors Birch in the second. **Ash and Cedar win.** Taking the two highest score totals would incorrectly seat Birch.

To reproduce the count, download the YAML file and run this from the [voting library](https://github.com/masiarek/star-voting-library) checkout, adjusting the download path if needed.

```bash
./star run ~/Downloads/bloc-two-seats.yaml
```

### Proposed acceptance cases

These are backlog cases. Keep them outside the single-winner [traceability matrix](traceability/RTM.md) until the scope decision is approved.

| Case | Exercise | Expected observation |
|---|---|---|
| BLOC-01 | Reproduce the complete two-seat count above. | Ordered winners Ash, Cedar. Each seat accounts for five ballots including neither. |
| BLOC-02 | Award seat two to the next highest scorer without checking preferences. | Reject Birch as the second winner. |
| BLOC-03 | Include Ash as a finalist again or omit the first three ballots after Ash wins. | Reject the repeated candidate or changed cast set, even if the reported arithmetic is internally consistent. |
| BLOC-04 | Run the same inputs for one seat. | Match the single-winner result for seat one, Ash. No second opening. |
| BLOC-05 | Publish the Ash–Cedar comparison without authorization. | Reject the extra opening under a finalist-only policy. Neither seat used that pair. |

### What changes under encryption?

In the [precomputed design](HE.md), three candidates still require nine ciphertexts per ballot, or 45 for five ballots. Keeping the cast set and weights unchanged lets the verifier reuse score totals and encrypted comparison columns. The ordinary two-seat example opens two pairs instead of one. A verifier must reconstruct the remaining candidates before checking each seat. Opening every pair would disclose more than these runoffs require.

[Q-34](QUESTIONS.md#q-34) tracks what must be decided before promoting the extension into the FSD.
