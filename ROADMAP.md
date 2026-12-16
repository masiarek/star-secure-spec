# STAR Secure roadmap

[Project map](PROCESS.md) · [Current scope](FSD.md#scope) · [Open decisions](QUESTIONS.md)

**Priority decision proposed for review.** Complete the single-winner reference case first. Plan Bloc STAR as the first multi-winner extension. Both remain research exercises. These milestones do not authorize implementation or a binding election.

| Priority | Milestone | Evidence needed to move forward |
|---|---|---|
| Early learning · optional | [Plurality and Approval](METHODS.md) | Check binary ballots and method-specific reports before considering an encrypted prototype. |
| Must · current | One electronic-first, single-winner STAR contest | Reproduce the [plaintext examples](SCENARIOS.md), resolve the [encrypted runoff](QUESTIONS.md#q-21) and document optional profile P reconciliation, verification and disclosure decisions. |
| Should · next extension | One Bloc STAR contest with two seats | Reuse the single-winner checks, independently reproduce both seats, review additional disclosures and agree on tie and stopping rules. |
| Deferred | More seats and larger candidate fields | Repeat the [capacity study](CAPACITY.md) for additional runoff proofs, openings and audit work. |
| Deferred · future methods | [Proportional STAR and Ranked Robin](#future-methods) | Revisit each separately after the single-winner and Bloc STAR milestones. No release or order assigned. |
| Low priority · deferred | [Voter quorum and winning thresholds](#participation) | Revisit when a specific organization requires a participation or winner rule. |
| Optional experiment · deferred | [Phone-assisted paper counting](#phone-count) | Compare staff time and transcription accuracy against manual entry on mock ballots. |
| Separate scope decisions | Multiple contests, district-specific rules and mixed voting channels | Each needs its own goals, electorate, threat assumptions and acceptance criteria. |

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

<a id="future-methods"></a>
## Future voting methods

Proportional STAR and Ranked Robin remain on the backburner. [Plurality and Approval](METHODS.md) are available as early teaching exercises. Keep them outside the current FSD, implementation milestones and active test coverage. The questions below are starting points for future review. They do not require building a general-purpose voting engine now.

| Method and learning resource | First decision | First example to study |
|---|---|---|
| [Proportional STAR](https://masiarek.github.io/star-voting-library/03_STAR_PR/index.html) | Which representation goal and counting rule should the association adopt? | Compare the library's 02a, 02b and 02c cases. They use the same 63 ballots. Explain how support for the first winner affects the next seat. |
| [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/index.html) | How do equal ranks, omitted candidates and tied pairwise results count? | Compare a clear head-to-head winner with a three-way cycle. Record which comparisons are needed to verify the outcome and which results can be published. |

### Why Proportional STAR needs a separate decision

The library compares **Allocated Score**, **Sequentially Spent Score** and **Reweighted Range Voting**. They can use the same score grid. They differ in how a seat changes the influence of each ballot in later rounds. No variant has been selected for STAR Secure.

For the two-seat Bloc STAR example, removing the first winner leaves every ballot at full weight. A proportional method may require new calculations on individual encrypted ballots. Before choosing a variant, work a small election by hand, document intermediate quantities and rounding, and ask what an independent verifier could check without revealing individual choices.

### When to bring a method forward

Choose one concrete user need, name the exact voting rule and version, and derive a positive case and a counterexample independently. Review privacy, proof, audit and reporting implications before proposing new FSD clauses and traceable tests. A runnable library example alone does not establish encrypted support.

<a id="participation"></a>
## Voter quorum and winning thresholds

**Deferred for the research baseline.** The current STAR count determines the winner under its own rules. Do not infer a participation minimum or a separate majority requirement. The cryptographic trustee threshold remains in scope.

For a future HOA profile, identify the governing rule before configuring any limits. Define the unit (event or contest), eligible population, treatment of abstentions, denominator, comparison at equality and consequence of falling short. Keep participation, winner qualification and verification as separate report fields.

**Example for later testing.** Assume 100 eligible members and a minimum of 50 participants. Of 50 submissions, 48 express a preference and two explicitly abstain. Participation meets the minimum if both abstentions count and falls short otherwise. A 25–23 result exceeds half of 48 but equals exactly half of 50. A strict majority rule therefore needs an explicit denominator.

<a id="phone-count"></a>
## Could an iPhone help count paper ballots?

**Proposed experiment, outside the first release.** As a polling-place administrator, I want a phone camera to read marked score bubbles so I can check the scores against the paper instead of typing every number. No dedicated scanner is required. Start with synthetic paper ballots only.

### Two uses, one count

- **Paper-only entry.** Read a standardized 0–5 grid using optical mark recognition. Display each proposed score next to its paper row for human confirmation. Keep the original paper for independent review.
- **Check an existing electronic tally.** Treat the scan as a separate comparison. Never add the paper copy as a second vote. Route disagreements to reconciliation under [FR-05](FSD.md#fr-05).

Preserve the scores together per ballot in the private counting process. Column totals alone cannot reproduce the [automatic runoff](RUNOFF.md). If Ash and Birch advance, a ballot marked 5, 4, 0 contributes one preference for Ash. The phone must not decide the official result.

### What would justify continuing?

Use a controlled test phone with local processing. Keep images out of the photo library, cloud backups, analytics and logs. Do not capture voter identities. Test image disposal and recovery after interruption. Do not use personal phones with actual ballots under this proposal.

| Synthetic trial | Expected observation |
|---|---|
| Clear 5, 4, 0 | Reviewer confirms all three values, including the explicit zero. |
| Blank, two marks on one row, glare, or a cropped page | Request review or a new capture. Never guess a score or silently convert a blank to zero. |
| Rescan or interrupted entry | Reconcile paper inventory and accepted entries. Count each paper once. Two different papers with identical scores still count twice. |
| Device unavailable | Complete the same exercise by manual entry. |

Compare the same mock batch against an independently double-checked hand count. Record staff minutes including review, missed errors, corrections, rescans and unresolved papers. Compare both score totals and runoff preferences. Defer further work if review eliminates the time saving or any unexplained discrepancy remains.

Before any broader use, resolve [paper design](QUESTIONS.md#q-02), [audit independence](QUESTIONS.md#q-09), device custody, privacy, duplicate prevention and who may adjudicate unclear marks. A verified encrypted sum cannot establish that a camera read the paper correctly.
