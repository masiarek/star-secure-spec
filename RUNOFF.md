# The second round under encryption

[Learn the automatic runoff](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff.html) · [Seven runoff checks](testing/BPML.md#runoff-checks)

[Discuss Q-21](QUESTIONS.md#q-21) · [Counting rule](FSD.md#fr-04) · [Proof obligations](HE.md#verifier-steps) · [Runoff tests](TESTS.md#ft-21)

**Start here.** The voter scores candidates once. The automatic runoff asks a new question of the same ballots. Which finalist did each voter score higher? A lead of one point and a lead of five points each give one preference.

**What happens to a 5–5 ballot?** Both finalists get five stars. This ballot counts once in the equal support column. In the [three-ballot example](https://masiarek.github.io/star-voting-library/01_STAR/04_Real_Elections/abstain_bugs/bv11_6xhfp8_full_equal_support.html), three voters each give both finalists 5. Each finalist earns 15 stars. The runoff has zero preferences for either finalist and three ballots showing equal support. All three ballots count. A separate [tie rule](phase1/README.md#how-the-lab-breaks-ties) determines what happens next.

## Can the score totals tell us?

Adapted from [STAR Toy, same totals, same winner?](https://github.com/masiarek/star-toy/blob/main/FSD.md#lesson-5). In the [Voting Lab](https://masiarek.github.io/star-secure-spec/phase1/play.html), load Lunch for X and Dessert for Y. A and B are Pizza and Tacos in X, Cake and Pie in Y. Soup and Flan each score zero in column C. Cover the last two columns and predict each winner.

| Ballot | X scores A, B | Y scores A, B | X prefers | Y prefers |
|---|---|---|---|---|
| 1 | 5, 4 | 5, 5 | Pizza | Equal support |
| 2 | 5, 4 | 5, 5 | Pizza | Equal support |
| 3 | 0, 3 | 0, 1 | Tacos | Pie |
| Totals | 10, 11 | 10, 11 | Pizza wins 2–1 | Pie wins 1–0 |

Even a perfect decryption of the score totals returns exactly the same numbers. No rule using only those totals can return both correct winners. The information was lost during aggregation.

<a id="same-distributions"></a>
## What if we know how many voters gave each score?

Each group has three voters. A and B each get 1 star from one voter, 2 from another and 3 from the third. Both finish with 6 stars. Everyone gives C zero. [Both tied leaders advance](FSD.md#fr-04-5). Can you predict who wins before you see which scores appear together?

| Ballot | Group 1 · A, B | Group 2 · A, B |
|---|---|---|
| 1 | 1, 2 | 1, 3 |
| 2 | 2, 3 | 2, 1 |
| 3 | 3, 1 | 3, 2 |

**Group 1 elects B 2–1.** Ballots 1 and 2 score B higher. **Group 2 elects A 2–1.** Ballots 2 and 3 score A higher.

Open the [Group 1 report](https://masiarek.github.io/star-secure-spec/phase1/report-style.html#title=Same+stars+%C2%B7+Group+1&rows=120.230.310&choice=A&choice=B&choice=C&draw=2.1.0) and the [Group 2 report](https://masiarek.github.io/star-secure-spec/phase1/report-style.html#title=Same+stars+%C2%B7+Group+2&rows=130.210.320&choice=A&choice=B&choice=C&draw=2.1.0). The **Score distribution** tables match exactly. Now compare the **Runoff vote** column. Only the second ballot switches sides.

What if B gets 1, 2 and 3 in the same order as A? All three ballots show equal support. The runoff is now tied 0–0. The [draft stop rule](FSD.md#fr-04-9) leaves it unresolved.

A verifier needs evidence that the runoff counts reflect [the comparisons on the same cast ballots](FSD.md#fr-04-7). Even a complete score distribution loses those pairings. The [comparison with another Rust counter](RELATED.md#star-voting-alpha) shows why it matters.

## One candidate design

1. **Before the finalists are known**, the device compares the scores for each possible pair. For Pizza and Tacos it creates two indicators. Higher Pizza gives (1,0), higher Tacos gives (0,1), equal gives (0,0).
2. **At commitment**, encrypt the scores and indicators. Require a proof that the hidden scores and comparisons agree for every pair and belong to this ballot. A check that each bit is zero or one would also accept a reversed preference, or the bits (1,1) that turn Y's Pie win into a tie ([FT-23](TESTS.md#ft-23)).
3. **First round**, add the encrypted score columns over the authenticated cast set. Check the permitted openings and derive finalists. Stop if the draft rule cannot select two.
4. **Second round**, add the two matching encrypted preference columns over exactly that set. For X the plaintext equivalents are 1+1+0 and 0+0+1. Open the permitted aggregate results with proofs. Neither is 3 − 2 − 1 = 0.
5. **Verify**, independently recomputing both rounds and checking dispositions against evidence outside the device. Block unauthorized openings. Do not open individual cast choices.

Here additive homomorphic encryption adds numbers. The device does the comparison before encryption. The method still requires a reviewed consistency proof. These examples do not provide one.

## What should observers learn?

| Candidate | Benefit | Question for review |
|---|---|---|
| Precomputed pairwise indicators | Round two needs encrypted additions. | Can we prove the comparisons at realistic cost and limit disclosures? |
| Secure computation of comparisons after finalist selection | Could support different disclosure choices, such as a winner-only result. | Which parties are trusted, how is correctness verified, and what changes to public reporting and paper auditing follow? |
| Open individual scores | Useful only as a plaintext teaching control. | Violates SEC-004 for cast ballots. Exclude from the current design. |

[Q-21](QUESTIONS.md#q-21) proposes six checks that any design must pass, compares these candidates, and recommends publishing the three finalist counts.

A unanimous aggregate reveals the group's shared preference. A one-ballot aggregate reveals the preference directly. Set a disclosure policy for small contests and related reports before claiming privacy. The three-ballot examples teach arithmetic only.

## Read and review

- [Pairwise counting](https://masiarek.github.io/star-voting-library/07_Concepts/topics/pairwise_counting.html) connects individual comparisons to matrix entries.
- [Counting under encryption](https://masiarek.github.io/star-voting-library/07_Concepts/topics/homomorphic_tallying.html) explains the two rounds, the pairwise matrix and alternative disclosure models.
- [STAR rules](https://www.starvoting.org/star) and [BetterVoting](https://bettervoting.com/) provide context for the voting method.
- [ElectionGuard comparison](ELECTIONGUARD.md) separates aggregate verification from STAR-specific consistency proofs.
- [Expected answers](data/RESULTS.md#same_totals_x) use the keys same_totals_x and same_totals_y. FT-21 tests the rule. FT-22 tests the proposed representation. AT-03b tests a changed runoff set. AT-18 tests changed dispositions.
