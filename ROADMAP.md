# STAR Secure roadmap

[Project map](PROCESS.md) · [Current scope](FSD.md#scope) · [Open decisions](QUESTIONS.md)

**Priority decision proposed for review.** Complete the single-winner reference case first. Plan Bloc STAR as the first multi-winner extension. Both remain research exercises. These milestones do not authorize implementation or a binding election.

| Priority | Milestone | Evidence needed to move forward |
|---|---|---|
| Early learning · optional | [Plurality and Approval](METHODS.md) | Check binary ballots and method-specific reports before considering an encrypted prototype. |
| Must · current | One electronic-first, single-winner STAR contest | Reproduce the [plaintext examples](SCENARIOS.md), resolve the [encrypted runoff](QUESTIONS.md#q-21) and document optional profile P reconciliation, verification and disclosure decisions. |
| Should · next extension | One Bloc STAR contest with two seats | Reuse the single-winner checks, independently reproduce both seats, review additional disclosures and agree on tie and stopping rules. |
| Deferred | [Four-seat tie exercise](#bloc-08) and larger candidate fields | Repeat the [capacity study](CAPACITY.md) for additional runoff proofs, openings and audit work. |
| Deferred · future methods | [Proportional STAR and Ranked Robin](#future-methods) | Revisit each separately after the single-winner and Bloc STAR milestones. No release or order assigned. |
| Low priority · deferred | [Voter quorum and winning thresholds](#participation) | Revisit when a specific organization requires a participation or winner rule. |
| Low priority · deferred | [Sandbox ballot copies](#sandbox-copies) | Reproduce a synthetic tally from compact input and save the exercise for reuse. |
| Optional experiment · deferred | [Phone-assisted paper counting](#phone-count) | Compare staff time and transcription accuracy against manual entry on mock ballots. |
| Separate scope decisions | Multiple contests, district-specific rules and mixed voting channels | Each needs its own goals, electorate, threat assumptions and acceptance criteria. |

<a id="bloc"></a>
## Bloc STAR · One board, two seats

**User story.** As an association member filling two identical board positions, I want to see how each seat was awarded so I can check that the first winner was removed and every voter's ballot still counted for the second seat.

Bloc STAR is majoritarian. A cohesive majority can win every seat. If the association wants proportional representation, review that goal before selecting this method. Electing a president and a treasurer separately would instead involve two distinct contests.

[Does a two-seat contest limit positive scores?](#selection-limits) · [How to report abstentions](#abstention)

**Learn the rule** in the [STAR Voting Library](https://masiarek.github.io/star-voting-library/02_STAR_Bloc/index.html) and compare its [two-seat baseline](https://masiarek.github.io/star-voting-library/02_STAR_Bloc/02_Examples/cases/cases_pages/00_c3_b3_bloc-baseline-2-seats.html).

### BLOC-01 · Can the third-highest scorer win?

Use [five synthetic ballots](data/bloc-two-seats.yaml). Score once. For each seat, choose the two highest-scoring remaining candidates and count each ballot's preference between them. Remove only the winner from consideration. Keep each ballot at full weight.

| Number of ballots | Peach | Berry | Lime |
|---|---|---|---|
| 3 | 5 | 4 | 5 |
| 1 | 5 | 5 | 0 |
| 1 | 4 | 5 | 0 |
| Total points | 24 | 22 | 15 |

| Seat | Finalists | Preferences | Neither | Elected |
|---|---|---|---|---|
| 1 | Peach and Berry | Peach 3, Berry 1 | 1 | Peach |
| 2 | Berry and Lime | Berry 2, Lime 3 | 0 | Lime |

The first three ballots prefer Peach to Berry, then Lime to Berry. The fourth ballot gives no preference in the first runoff and favors Berry in the second. **Peach and Lime win.** Taking the two highest score totals would incorrectly seat Berry.

To reproduce the count, download the YAML file and run this from the [voting library](https://github.com/masiarek/star-voting-library) checkout, adjusting the download path if needed.

```bash
./star run ~/Downloads/bloc-two-seats.yaml
```

### Proposed acceptance cases

These are backlog cases. Keep them outside the single-winner [traceability matrix](traceability/RTM.md) until the scope decision is approved.

| Case | Exercise | Expected observation |
|---|---|---|
| BLOC-01 | Reproduce the complete two-seat count above. | Ordered winners Peach, Lime. Each seat accounts for five ballots including neither. |
| BLOC-02 | Award seat two to the next highest scorer without checking preferences. | Reject Berry as the second winner. |
| BLOC-03 | Include Peach as a finalist again or omit the first three ballots after Peach wins. | Reject the repeated candidate or changed cast set, even if the reported arithmetic is internally consistent. |
| BLOC-04 | Run the same inputs for one seat. | Match the single-winner result for seat one, Peach. No second opening. |
| BLOC-05 | Publish the Peach–Lime comparison without authorization. | Reject the extra opening under a finalist-only policy. Neither seat used that pair. |
| BLOC-06 | [Three candidates remain tied](#bloc-06) with no final fallback. | Report zero seats awarded. Do not run either runoff. |

<a id="bloc-06"></a>
### BLOC-06 · What should a voter see when the count stops?

**Unresolved tie · 0 of 2 seats awarded.** Three ballots counted. All three candidates remain tied for the two finalist positions for seat 1. The configured rules provide no further tie-break. No runoff occurred. Seat 2 has not started.

| Seat | Stage reached | Result |
|---|---|---|
| 1 | Selecting two finalists | A, B and C remain tied. No winner. |
| 2 | Waiting for the first winner | All three candidates remain eligible. |

**Why did the count stop?** In candidate order A, B, C the synthetic ballots are (3, 4, 5), (5, 3, 4) and (4, 5, 3). The example uses a 0–5 scale, full ballot weight and no final fallback after the two built-in tie checks.

| Candidate | Total score | Ballot preferences across pairs | Matchups won | Five-star scores |
|---|---|---|---|---|
| A | 12 | 3 | 1 | 1 |
| B | 12 | 3 | 1 | 1 |
| C | 12 | 3 | 1 | 1 |

**Read A’s row.** One voter prefers A over B and two prefer A over C. That gives A three preferences and one matchup win. B beats A, C beats B and A beats C, each by 2–1. No voter scores either member of any pair equally. Three pairs times three ballots gives nine comparisons, with three voters throughout.

**Reviewer check.** The supplied transcript counts preferences. Matchups won is a separate explanatory column. Freeze which measure controls advancement under [Q-03](QUESTIONS.md#q-03). This symmetric case cannot distinguish the rules. Use the control below. Reorder candidates and ballots and expect the same unresolved outcome. Reject any report that silently fills seats by display order. A correctly verified count can still leave the outcome unresolved.

**Control where the rule matters.** Try (0, 1, 2), (0, 1, 3), (1, 2, 0) and (4, 1, 0). Each candidate scores 5. B beats A 3–1 and both comparisons involving C split 2–2. Counting ballot preferences gives A 3, B 5, C 4 and advances B and C. Counting outright matchup wins gives A 0, B 1, C 0 and leaves the second finalist unresolved at this step. Counting losses, as the [Phase 1 ladder](QUESTIONS.md#repeat-head-to-head) does, drops A, the only candidate with a loss, and advances B and C.

**Publication boundary.** The breakdown above uses invented ballots. For encrypted reports show only evidence authorized under [Q-08](QUESTIONS.md#q-08). Keep the public outcome, the verification verdict and the detailed count log separate. Identify the frozen rule version and the procedure for referring an unresolved tie to the responsible authority.

Compare [BetterVoting issue 348](https://github.com/Equal-Vote/bettervoting/issues/348) and the library’s [similar rotating-score case](https://masiarek.github.io/star-voting-library/02_STAR_Bloc/02_Examples/cases/cases_pages/b484mbm_tie_every_rung.html). Check the configured tie rules before comparing winners across systems.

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

Preserve the scores together per ballot in the private counting process. Column totals alone cannot reproduce the [automatic runoff](RUNOFF.md). If Vanilla and Chocolate advance, a ballot marked 5, 4, 0 contributes one preference for Vanilla. The phone must not decide the official result.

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


<a id="sandbox-copies"></a>
## Sandbox · Enter repeated ballots once

[What can a rehearsal carry forward?](#rehearsal) · [Which records can be exported?](#receipt-exports)

**Low priority · proposed teaching exercise.** As a demonstrator, I want to enter a repeated score pattern once, keep candidate order fixed and replay the same example later. Start with a local synthetic sandbox. A count of copies represents separate fictional voters. Weighted voting rights, official paper transcription and imports into an election remain separate decisions.

| Copies | A | B | C |
|---|---|---|---|
| 3 | 4 | 1 | 5 |

**Expected report.** Show one input row, three ballots and score totals A 12, B 3, C 15. In single-winner STAR, C defeats A 3–0 with zero equal preferences. Entering three separate rows with one copy each must reproduce both rounds. In a two-seat Bloc STAR exercise, remove C and A defeats B 3–0 for seat 2.

**Proposed review checks**

- Default Copies to 1. Reject zero, negative, fractional or missing explicit counts and totals over the declared exercise capacity before accepting any rows. Check each score is an integer from 0 through 5.
- Show candidate IDs in the saved order. Save the method, seat count, tie rules, ordered IDs and compact rows locally. On reload, recompute the report and compare it with the original. Mark every view and export as synthetic.
- The [single-winner Lab](data/star-ballot/index.md#import-review) now checks simple numeric CSV and YAML examples. For the proposed sandbox exchange, require an explicit format version and candidate mapping. Preview the expanded count. Reject ambiguous columns or incompatible methods without partially loading a case.
- Keep sandbox records outside election evidence. Never convert a saved demo into cast ballots. If encryption is exercised, create a fresh commitment with independent randomness for each copy. Only the plaintext totals and outcomes should repeat.

Compare BetterVoting’s [demo multiplier](https://github.com/Equal-Vote/bettervoting/issues/349), [YAML proposal](https://github.com/Equal-Vote/bettervoting/issues/778) and [sandbox](https://bettervoting.com/sandbox). These are design references. No file compatibility is assumed.

<a id="copies-vs-weight"></a>
### Does one ballot with weight 3 equal three ballots?

For the arithmetic below, yes. For voter accounting, no. Assume the same multiplier applies to both score and runoff contributions.

| Scenario | Voters | Cast ballots | Total weight | A, B, C points | C over A |
|---|---:|---:|---:|---|---|
| Three sandbox copies, each weight 1 | 3 simulated | 3 | 3 | 12, 3, 15 | 3 voters |
| One hypothetical voter with weight 3 | 1 | 1 | 3 | 12, 3, 15 | 1 voter contributing 3 units |

**Suggested sandbox interaction.** Choose **Add sample ballots**, set A to 4, B to 1 and C to 5, then enter **Copies = 3**. Preview three rows before adding them. For similar ballots, duplicate a row, edit the changed scores and check the total. For example, changing one C from 5 to 4 gives C 14 points and a 2–0 runoff with one equal preference. Sharing a device only affects entry workflow. Clear the previous scores between independent entries.

**Why use YAML?** CSV is enough for repeated rows. A reusable test case can also carry rules and expected results. This illustrative YAML uses an explicit count to disambiguate the shorthand `3: 4, 1, 5`. It is a design sketch for a future importer.

```yaml
format: sandbox-example-v1
method: STAR
seats: 1
candidates: [A, B, C]
ballots:
  - copies: 3
    scores: [4, 1, 5]
expected:
  ballots: 3
  totals: [12, 3, 15]
  winner: C
```

**Deferred policy question.** If an HOA ever assigns unequal voting rights, define the rule per contest and freeze each authorized entitlement before opening. A member might have three shares for a budget vote and one vote for a director. Keep weights off the ordinary ballot form. A different URL must never confer voting power. Reject a weight field in a copies-only import. Review quorum units, changes of ownership, privacy of distinctive weights and how to prove each entitlement was used once. For a 0–5 encrypted score with integer weights, size the maximum total using five times the sum of eligible weights. Revisit tie rules and verification before enabling such a profile.

<a id="abstention"></a>
## How should a contest report an abstention?

**Proposed for future multi-contest ballots.** A member wants to vote for directors and treasurer while declining to choose a president. Offer **Abstain from this contest** alongside the scoring form. Keep the choice private. Show “President — abstained” on the private review screen and allow correction before commitment. Keep scores and abstention mutually exclusive. Ask before clearing scores. A missing answer prompts review and never silently becomes an abstention.

<a id="budget-vote"></a>
### Did the budget pass?

For a future budget motion, count **Yes**, **No** and **Abstain** separately. Abstention records a decision to sit out the choice. Apply the approval rule announced before voting.

**Example report.** Of 13 ballots, 5 said Yes, 2 said No and 6 explicitly abstained. Assume quorum was met. The same responses give different outcomes under two possible rules.

| Rule requiring more than half | Yes share | Yes votes needed | Budget outcome |
|---|---|---:|---|
| Count only Yes and No | 5 of 7 (71.4%) | 4 | Approved |
| Count all submitted ballots including abstentions | 5 of 13 (38.5%) | 7 | Not approved |

If the rule or quorum evidence is missing, show **Decision pending**. The 13 responses alone cannot establish [quorum](#abstention-quorum). With zero Yes and zero No, the first rule has no denominator. Flag that case for the predeclared procedure.

**Check the wording.** Show “Skipped” separately from “Abstained” on the [private review screen](RELATED.md#review-or-receipt). If all six had skipped, claiming that six people deliberately abstained would add information the ballot never recorded. A STAR runoff with equal finalist scores likewise tells us only that the ballot gave neither finalist a preference.

**Background.** [BetterVoting issue 519](https://github.com/Equal-Vote/bettervoting/issues/519) illustrates what happens when Abstain competes with Yes and No. A later comment discusses treating skipped contests as abstentions.

<a id="abstention-quorum"></a>
### Ten eligible voters · Does an abstention count toward quorum?

**Recommendation.** Set “Allow abstention” per contest before opening. Use the same scope for STAR and Approval. A voter may decline one contest while completing others. For Bloc STAR the decision covers every seat in that contest. Keep the election-wide measure for participation and candidate rows for scores or approvals.

| Single-contest example | Count | Share of eligible voters |
|---|---:|---:|
| Submitted a scored ballot | 7 | 70% |
| Explicitly abstained | 2 | 20% |
| Did not cast a ballot | 1 | 10% |
| Total eligible | 10 | 100% |

**Turnout is 9 of 10 (90%).** Two of the nine submissions explicitly abstained. With a fixed minimum of eight participants, counting all cast ballots gives 9 and meets quorum. Counting only scored entries gives 7 and falls short. The minimum stays eight. Publish the governing rule, numerator, denominator and decision separately from the winner. If no rule applies, report “No quorum requirement.”

**STAR check.** Suppose the seven scored entries split 4–2 with one equal preference. Reconcile 4 + 2 + 1 + 2 abstentions = 9. Even if the two abstentions add zero points, encoding them as ordinary zero scores would incorrectly report three equal preferences. Keep them distinguishable under encryption. Never infer familiarity from a blank.

**Approval check.** Seven voters submit approval sets, two abstain and one does not participate. If four approve A and five approve B, the sum of nine approvals does not measure turnout. Voters can approve both. If an empty approval set is permitted, distinguish a confirmed empty set from an explicit abstention.

**Privacy check.** Use aggregate counts subject to disclosure review. Reject a secret-ballot dashboard or export that pairs names, device numbers or identifiable colors with choices or abstentions. Even when every contest is declined, a submitted ballot still counts once in this example’s turnout.

### Worked report for one election with three contests

Ten synthetic members each cast one ballot and all are eligible for all three contests. One member explicitly abstains for president and scores the other two contests. Everyone else scores all three. The table illustrates internal accounting with two finalists per contest. Small counts require [disclosure review](QUESTIONS.md#q-08) before any public release.

| Contest | Eligible cast ballots | Explicit abstentions | Scored | Prefer first finalist | Prefer second | Equal scores |
|---|---:|---:|---:|---:|---:|---:|
| President | 10 | 1 | 9 | 5 | 3 | 1 |
| Directors | 10 | 0 | 10 | 6 | 4 | 0 |
| Treasurer | 10 | 0 | 10 | 4 | 5 | 1 |

**Read the first row.** Ten ballots include this contest. One explicitly abstains. Of nine scored ballots, five favor the first finalist, three favor the second and one scores both equally. The abstention contributes to neither round. Count the member once in election participation. Never sum the three rows to report 30 voters.

**Review checks.** Reject a report that adds the abstention to equal scores or counts it twice. Reject an attempt containing both scores and abstention for one contest. Changing the president choice must leave the other two contests intact. Exclude ineligible members from that contest’s denominator. If future rules allow skipped or invalid contests, reconcile those categories separately. Never deduce abstentions by subtraction from the runoff alone.

**Encrypted evidence still needed.** Before adopting this feature, define how to prove each eligible entry contains either valid scores or an abstention, exclude abstentions from both rounds and verify the accounting totals without opening individual choices. Keep the decision off public receipts and identity records. Never publish linked patterns of abstention across contests.

### What did the voter actually communicate?

| Observation | Interpretation |
|---|---|
| No ballot cast | No participation recorded through a cast ballot. The reason is unknown. |
| Candidate left blank | [Published STAR rules](https://www.starvoting.org/blank_vs_zero) count this as zero. [FR-02.2](FSD.md#fr-02-2) currently requires an explicit score. [Q-04](QUESTIONS.md#q-04) considers changing that input rule. |
| Every score explicitly zero | A scored ballot with zero points and equal finalist scores. See [FT-30](TESTS.md#ft-30). |
| Both finalists receive 5 | Equal runoff scores even though the voter awarded both maximum points. |
| Explicit contest abstention | Record a deliberate choice to sit out this contest. The voter gives no reason. |
| Candidate-level “no opinion” | Deferred. Giving A 1 and B 0 favors A over B. Omitting that comparison would change the rule and require new denominators and proofs. |
| None of the Above (NOTA) | A separate proposal to reject the field. Decide what happens if it wins before considering adoption. |
| Protest | A possible motivation. Never infer it from a blank, an abstention or [a low score pattern](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/voting_styles/protest_vote.html). |

A completely unmarked ballot alone establishes neither intent nor validity. Use the declared rules. Once blanks and zeros have been encoded identically, the tally cannot distinguish them. Avoid collecting extra personal signals solely to subdivide the report.

**Quorum check.** With 100 eligible people and three participating, report 3% participation. A declared minimum of 50 participants fails even with a unanimous 3–0 runoff. Without a minimum, low turnout alone does not invalidate the arithmetic. Specify separately whether abstentions count toward each [quorum](#participation).

<a id="selection-limits"></a>
## Two seats · Must I support two candidates?

**Recommendation for Bloc STAR.** Leave “Require full vote” and limits on positive scores out of the standard method. Say “Two seats will be filled. Score each candidate from 0 to 5. You may give any number of candidates the same score.” An explicit zero satisfies score entry. There is no minimum number of positive scores.

In the [N-of-M glossary](https://electionsecurityglossary.com/glossary/n-of-m-voting), M counts available choices and N is the vote allowance. Specify seats separately. “Choose up to two” permits one choice. “Choose exactly two” requires two. Neither instruction describes [STAR scoring](https://www.starvoting.org/faq). Three positive scores in a two-seat Bloc STAR contest are valid.

### BLOC-07 · Can a limit change who wins?

Try the same three voters twice. In the experimental column each keeps only the two highest scores and voluntarily changes the others to zero. Never silently rewrite an actual ballot.

| Voter | Original A, B, C, D | Experimental A, B, C, D |
|---|---|---|
| 1 | 1, 4, 3, 5 | 0, 4, 0, 5 |
| 2 | 4, 5, 3, 1 | 4, 5, 0, 0 |
| 3 | 3, 2, 4, 1 | 3, 0, 4, 0 |
| Totals | 8, 11, 10, 7 | 7, 9, 4, 5 |
| Seat 1 | B beats C 2–1 | B beats A 2–1 |
| Seat 2 after removing B | C beats A 2–1 | A beats D 2–1 |

The second seat changes from C to A. Keep this as a sandbox comparison. The scoring restriction changes what voters can express even with identical tally software.

<a id="bloc-08"></a>
## BLOC-08 · Can a tie for seat one change who gets seat four?

**Yes. With the supplied priority A → B → C → D → E, the winners in order are Apple, Pear, Plum and Kiwi.** Mango ties for the highest score and misses every seat. This four-seat exercise is outside the active single-winner specification.

### Reproduce the count

Use [the compact ballot file](data/bloc-four-seats.csv). Expand each copy into a separate ballot. Keep all 16 ballots at full weight for every seat. Choose the two highest remaining scorers, compare their scores on each ballot and remove only the winner. For a tied runoff compare total points, then five-star counts, then use the earliest tied candidate in the predeclared priority list if one exists.

| Copies | A · Apple | B · Mango | C · Pear | D · Plum | E · Kiwi |
|---:|---:|---:|---:|---:|---:|
| 8 | 3 | 0 | 1 | 1 | 1 |
| 5 | 0 | 4 | 0 | 0 | 0 |
| 2 | 0 | 1 | 3 | 2 | 1 |
| 1 | 0 | 2 | 5 | 4 | 3 |
| Points | 24 | 24 | 19 | 16 | 13 |

**Seat 1.** Both leaders advance. Eight ballots prefer Apple and eight prefer Mango. Both have 24 points and neither has a five-star rating. Without a final fallback, report an unresolved runoff, zero seats awarded and seats 2–4 pending. This differs from [BLOC-06](#bloc-06), where no runoff could begin.

### Two controlled runs

Each cell gives the winner first, followed by the opponent, preference counts and the number of equally scored ballots. Every comparison accounts for 16 ballots.

| Seat | A before B | B before A |
|---|---|---|
| 1 | Apple over Mango by priority, 8–8, equal 0 | Mango over Apple by priority, 8–8, equal 0 |
| 2 | Pear over Mango, 11–5, equal 0 | Apple over Pear, 8–3, equal 5 |
| 3 | Plum over Mango, 11–5, equal 0 | Pear over Plum, 3–0, equal 13 |
| 4 | Kiwi over Mango, 9–5, equal 2 | Plum over Kiwi, 3–0, equal 13 |
| Left out | Mango | Kiwi |

**Check the last seat by hand.** With Apple first, eight ballots prefer Kiwi 1 to Mango 0 and one prefers Kiwi 3 to Mango 2. Five favor Mango and two score both 1. Kiwi earns 8 × 1 + 2 × 1 + 1 × 3 = 13 points. A report showing a zero-point fifth candidate or an 8–0 final runoff cannot describe this input. Mango loses three comparisons but ties Apple, so Mango does not meet the strict definition of a Condorcet loser, who loses to every opponent.

### Comparing tabulators

- Freeze the ballot data, candidate IDs, seats, rule version and fallback before comparing runs. In a sandbox, supply the exact priority order separately from [ballot display order](RELATED.md#candidate-order). A seed alone requires both programs to use the same generator, ordering and shuffle procedure.
- Compare the first differing step. A different authorized priority can explain a different committee. It cannot explain different initial score totals. Reject awarding both tied finalists seats together or reusing later results after changing the first winner.
- For encrypted verification, check the same cast set and the authorized pair for each seat. After Apple wins, the next comparison must be Mango versus Pear. After Mango wins, it must be Apple versus Pear. A valid proof for the wrong pair cannot establish the next seat.
- A reproducible test order makes no claim about a fair draw. Keep discretionary overrides out of the count. A future draw procedure would need independently checkable evidence and a rule against rerolls.

Sources include the [original starvote fixture](https://github.com/larryhastings/starvote/blob/7c1c46f1dd00625260be5fdb6a5f74aa8fdfab09/test_elections/test_election_bloc_star_and_electowiki.starvote), [BetterVoting issue 358](https://github.com/Equal-Vote/bettervoting/issues/358) and its [historical tie-order change](https://github.com/Equal-Vote/bettervoting/pull/379). The table uses renamed candidates and independently recomputed counts.


<a id="rehearsal"></a>
## From practice to an election draft

**Research proposal. Secure STAR has no live election mode.** A first-time administrator may want a tutorial. Every administrator needs evidence that this particular election is ready. Keep three decisions separate.

| Question | Example answers | What it controls |
|---|---|---|
| What is this exercise for? | Sandbox, rehearsal, future binding election | Which data and evidence may be used |
| Where is it in its lifecycle? | Draft, frozen, open, closed, reviewed | Which actions are permitted now |
| Who authorized this action? | Named role and independent approver | Whether this transition may proceed |

**Suggested workflow**

1. **Learn.** Use invented ballots with known answers. Repeat as needed. Returning users may skip the tutorial.
2. **Prepare a new draft.** Start empty or copy only reviewed template fields such as contest text, candidate display names, method and seat count. Show a difference report and require confirmation. Never convert an existing rehearsal into a binding election.
3. **Rehearse separately.** Check every contest, candidate mapping, score limits, tie rules, accessible review, opening times and time zones, receipt checks, outage handling and expected totals with synthetic records. Keep a reference to the tested configuration and repeat affected checks after changes.
4. **Check readiness.** Reconcile the authorized roster and entitlements against the intended electorate. A valid email format cannot establish eligibility or completeness. Review trustee independence, credentials, evidence publication, recovery and the [open research questions](QUESTIONS.md). Stop on missing evidence.
5. **Require separate authorization.** A future deployment would need independent approval of the exact frozen context and a separately authorized opening. Neither training, accepting terms, payment nor a scheduled time authorizes voting. Binding use remains outside this specification.

**Isolation check.** Start with a closed rehearsal containing 16 ballots. Prepare a new draft from it. Expect a new election ID, zero ballots, no inherited roster, invitations, keys, receipts, results, approvals or scheduled actions. The original remains closed. Try importing an old signed record. Reject it even if the candidates match. Repeat with an experienced administrator and verify identical checks.

<a id="practice-import"></a>
## Can I load the election setup now and supply practice ballots later?

For paper entry and report design, [compare eight original papers with their counted scores](data/star-ballot/index.md#eight). The [proposed file checks](data/star-ballot/index.md#validate) extend this exercise to ambiguous marks. The numeric example below keeps its existing format.

**Deferred training proposal.** Start with a reusable setup template. Ask the class to predict the result before revealing the synthetic ballots.

1. **Preview the setup.** Show the format version, contest, method, seats and candidate IDs with their labels. For this lesson accept one single-winner STAR contest. Flag the mixed Plurality, Approval and STAR example as unsupported. Let the trainer prepare a separate STAR template. Never silently drop contests or apply [personal defaults](QUESTIONS.md#admin-preferences) over imported choices.
2. **Confirm and freeze a practice draft.** Assign a fresh practice ID and a revision identifying the reviewed setup. Give the trainer a blank ballot file for that revision. Exclude email addresses, voter IDs, credentials and approvals. Freezing sends no invitations and opens no voting.
3. **Preview the batch.** Match the practice ID, revision, contest and candidate IDs. Report errors by row and field. Require one integer score from 0 through 5 per candidate for this exercise. Reject the whole batch on error. Show the row count and require confirmation before counting.
4. **Check the result.** Display and export a report marked **Practice** with the setup reference, batch ID, count, totals, finalists and runoff. Compare with the answer key. Keep all practice records inside the [rehearsal boundary](FSD.md#fr-07-3).

**Try the two-file exercise.** The setup below uses JSON for named fields. Assume the preview assigns practice ID `demo7` and revision `r1`. The second file uses CSV with candidate IDs as column headings.

```json
{"version":1,"contest":"chair","method":"STAR","seats":1,"candidates":{"A":"Vanilla","B":"Chocolate","C":"Mint"}}
```

```csv
practice,revision,contest,batch,A,B,C
demo7,r1,chair,b1,5,0,0
demo7,r1,chair,b1,5,4,1
demo7,r1,chair,b1,5,4,1
demo7,r1,chair,b1,0,5,2
demo7,r1,chair,b1,0,5,2
```

Chocolate leads with 18 points, Vanilla has 15 and Mint has 6. Vanilla wins the runoff 3–2. Compare the five counted rows in the [answer key](data/RESULTS.md#base). Equal scores across two rows can represent two ballots. Replaying batch `b1` must leave the count at five. Reject changed contents under the same batch ID.

**Try a failure before counting.** Change the last Mint score to 6. Expect “Row 5, C — enter an integer from 0 through 5” and zero rows added. Try a stale revision or duplicate column heading. Both should also leave the rehearsal unchanged.

**One file?** A self-contained lesson could package setup and sample ballots together using the [YAML example](#copies-vs-weight). Preview both sections before saving anything and retain separate confirmation steps. The file format and version rules remain open. [FT-32](TESTS.md#ft-32) covers copying a rehearsal into a fresh draft. These import exercises extend beyond that check.

**Background.** BetterVoting contributors proposed [a reusable setup](https://github.com/Equal-Vote/bettervoting/issues/90) and [separate uploads or two sections in one file](https://github.com/Equal-Vote/bettervoting/issues/616).

<a id="receipt-exports"></a>
## What should a voter be able to prove?

A confirmation code should help a voter locate the encrypted record. If a buyer can enter that code and see exact scores, the system has created transferable evidence of choices. Displaying the code on screen instead of emailing it does not remove this risk. A system cannot claim receipt-freeness from this change alone.

| Proposed output | Include | Exclude |
|---|---|---|
| Synthetic teaching CSV | Invented scores, example IDs and expected outcomes, clearly marked as synthetic | Real voter data or links to operational records |
| Secret-ballot results CSV | Approved aggregate totals, denominators and verification status | Individual cast scores, receipt codes, voter IDs, timestamps and linked rows across contests |
| Public verification record | Authenticated encrypted records, fingerprints, dispositions, proofs and authorized aggregate openings | Identities, voting credentials and secrets that open individual cast ballots |

**Voter workflow.** Review and correct scores privately. Label the final action **Cast your vote**. Confirm casting only after independent acceptance evidence arrives. Otherwise show pending. Offer an accessible way to retain the signed receipt without displaying selections alongside it. Keep receipts and selections out of email. A neutral notification still requires a participation privacy review. Under [FR-03.5](FSD.md#fr-03-5), editing ends at cast.

**What belongs on the receipt?** Bind the signed evidence to the frozen election context and the encrypted commitment. Exclude voter IDs, access keys and precise submission times. A short display code can help locate the record. Verify the full signed evidence before claiming a match. If a code is missing or ambiguous, offer the [dispute route](FSD.md#fr-09-1). A generic participation alert may help flag unauthorized activity but can expose participation in a shared inbox. Keep it outside the baseline pending privacy review.

**Try two failures.** Present an authentic receipt from another election. Reject it for this context. Then substitute challenged B17 for cast K92 in the [five-ballot puzzle](SCENARIOS.md). The tally still uses five records. Compare the exact eligible cast set with the records used in each round. Counting confirmation codes cannot establish inclusion.

**Verification exercise.** Check the signed fingerprint, then the CAST disposition, then independent verification of inclusion exactly once in both rounds. A receipt match by itself establishes neither inclusion nor a correct outcome. Reject any release that lets someone join a code to cast scores across separate files. Removing a code alone still leaves distinctive score patterns. Review small groups, overlapping releases, lookup logs and screenshots. [AT-23](TESTS.md#at-23) covers this example.

For comparison, see BetterVoting discussions on [emailing choices](https://github.com/Equal-Vote/bettervoting/issues/890), [confirmation codes](https://github.com/Equal-Vote/bettervoting/issues/888) and [public audit records](https://github.com/Equal-Vote/bettervoting/issues/106). These historical proposals provide review questions only.
