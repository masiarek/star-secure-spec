# Different voting rules need different reports

[Roadmap](ROADMAP.md) · [Compare the pet polls](https://masiarek.github.io/star-voting-library/method_comparisons/pet_poll_four_methods/index.html) · [Reporting acceptance example](testing/ACCEPTANCE.md#uat-06)

**Early exercises.** Use Plurality and Approval to learn how to validate and add encrypted binary marks. Single-winner STAR remains the first system in scope. These examples propose reporting checks for review. They add no binding election support.

## Which question are we asking?

- [Choose-one Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) asks each voter for one favorite. It fits a simple club poll when the group wants the option with the most first choices and accepts a winner below 50%. With two choices and one valid mark per voter, a unique winner has a majority of valid marks. With three or more, similar options can split support.
- [Approval](https://masiarek.github.io/star-voting-library/04_Approval/index.html) asks which options are acceptable. For a single meeting date, let each member approve every date they can attend. The date with the most approvals wins under a single-winner rule. The marks do not say which of two approved dates a voter prefers.

Both exercises use one mark per candidate, either 0 or 1. A complete proposed Plurality ballot has exactly one 1. Approval permits multiple 1s. Define blank, invalid, abstention and tie handling before using either method. Explicit approvals cannot be inferred from STAR scores without a separate conversion rule.

<a id="styles"></a>
## One star or four for a backup?

In STAR, each voter scores each candidate from 0 to 5. The two highest totals advance. In the automatic runoff, each ballot counts once for whichever finalist it scored higher. Both scores count toward the star totals. Matching scores show equal support in the runoff.

Imagine three ways to fill out the same ballot. Cover the last column and predict what happens if Ella and Blake advance.

| Voting style | Carmen | Ella | Blake | Ella vs. Blake |
|---|---:|---:|---:|---|
| One favorite | 5 | 0 | 0 | No preference |
| Slight preference for Ella over Blake | 5 | 1 | 0 | Ella |
| Strong preference for Ella over Blake | 5 | 4 | 0 | Ella |

Changing Ella’s score from 1 to 4 gives her **three more points** toward reaching the runoff. Once she faces Blake, either score gives her **one vote**. Against Carmen, Ella loses this ballot either way.

[Explore more STAR voting styles](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/voting_styles/)

<a id="opposites"></a>
## Can two ballots cancel out?

[Try two opposite ballots in the ice cream Lab](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=surprise&report=steps#balance). Predict whether Vanilla’s 3–2 lead will grow, shrink or stay the same. Choose **Add both ballots**, then **Undo** to compare.

Try making the opposite of any STAR ballot. For each candidate, subtract the first voter’s score from 5. Can you predict the second voter’s scores before reading down the column?

| Candidate | Voter 1 | Voter 2 | Points added |
|---|---:|---:|---:|
| Abby | 2 | 3 | 5 |
| Ben | 1 | 4 | 5 |
| Carmen | 0 | 5 | 5 |
| DeAndre | 1 | 4 | 5 |
| Eric | 5 | 0 | 5 |
| Freya | 4 | 1 | 5 |

**Scoring round.** Every candidate gains five points. A lead of two stays two. A tie stays tied.

**Automatic runoff.** Try Eric against Freya. Voter 1 prefers Eric by 5 to 4. Voter 2 prefers Freya by 1 to 0. Each finalist gains one vote. Now try Ben against DeAndre. Both voters score them equally, so the count for “no preference” rises by two.

That covers all 15 possible pairs. Subtracting both scores from 5 reverses every strict preference and preserves every tie. The two ballots leave every runoff margin unchanged.

**Where the lesson stops.** Under [this draft’s counting rules](FSD.md#fr-04), an unresolved tie stays unresolved. A separate rule that counts five-star ratings can behave differently. Eric gains a five-star rating and Freya gains none, so a previous tie on that measure would break. See [the tie policy discussion](QUESTIONS.md#q-03).

## BV2132 · One electorate, different questions

These are separate ballot files for 22 simulated voters. The candidate order is Dog, Cat, Fish.

| Example | Ballots | Dog | Cat | Fish | Winner |
|---|---|---|---|---|---|
| Plurality | 9 Dog, 6 Cat, 7 Fish | 9 (40.9%) | 6 (27.3%) | 7 (31.8%) | Dog |
| Approval | 9 Dog + Cat, 13 Cat + Fish | 9 (40.9%) | 22 (100%) | 13 (59.1%) | Cat |

**Why does the second row add to 200%?** Each person approved two pets. Cat received 22 of 44 marks but was approved on all 22 ballots. A label saying “50% of voters approved Cat” fails the reporting check. Each percentage below uses ballots unless the report explicitly names another denominator.

<a id="pet-schulze"></a>
### Why does Schulze choose Cat?

Read the [22 STAR ballots](https://masiarek.github.io/star-voting-library/method_comparisons/pet_poll_four_methods/cases/cases_pages/bv2132_ykjjhy_pet_star.html#what-the-engine-says) in order of preference. Seven Fish fans join six Cat fans to put Cat ahead of Dog **13–9**. Nine Dog fans join the six Cat fans to put Cat ahead of Fish **15–7**. Cat beats every rival directly. That makes Cat the **Condorcet winner**.

**Ranked Robin** counts two wins for Cat. **Schulze** also checks chains of wins. Draw an arrow from each winner to the opponent it beat. Both arrows touching Cat point outward. No chain can lead back to Cat, so Schulze also picks Cat.

These comparisons use the scores to infer rankings. They add no new races to the original poll. [See the Pets report](phase1/play.html?scenario=pets&report=text) · [Edit the rankings](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/02_Examples/voting_lab/play.html?scenario=pets&compare=irv) · [Try a cycle with different winners](phase1/play.html#compare-cycle)

### Repeat the original counts

Run these in the [voting library](https://github.com/masiarek/star-voting-library) checkout.

```bash
./star run pets-plurality
./star run pets-approval
./star run pets-star
```

## What belongs on each report?

For a future [multi-contest election](GLOSSARY.md#contests), summarize participation once per event and show one result per contest. Use that contest's own electorate and denominator. A voter who submits three contest responses is still one participant. Never add contest counts to infer unique turnout.

Every report identifies the election, contest, method and version, seats, stage, reporting scope, counted ballots, exclusions, applied tie rules and separate verification and certification statuses. Each percentage identifies its numerator and denominator. Preserve raw counts, show an unavailable percentage for a zero denominator and explain suppressed values. Generate exports from the same reviewed data.

| Method | Result fields | Mistake the reviewer should catch |
|---|---|---|
| Plurality | Votes per candidate, share of valid votes, margin in votes, blank and invalid counts separately | Dog leads Fish by two votes. Calling 9 of 22 a majority is wrong. |
| Approval | Approvals per candidate, approval rate using stated eligible ballot denominator, total marks and average approvals per ballot | Dividing by all marks or requiring approval rates to sum to 100%. |
| Single-winner STAR | Score totals, two finalists, both preference counts, neither and applicable tie steps | Naming the score leader without checking the runoff or confusing points with preferences. |
| [Bloc STAR](ROADMAP.md#bloc) | One row per seat with remaining candidates, finalists, runoff counts, neither, winner and exclusion from later seats | Taking the top scores or reducing the weight of ballots that helped elect an earlier winner. |
| [Proportional STAR](ROADMAP.md#future-methods) | Exact variant, seats, per-round totals, applicable quota, spending or reweighting rule, precision and ordered winners | Treating all variants as one algorithm or publishing individual residual ballot weights. |
| [Ranked Robin](ROADMAP.md#future-methods) | Permitted head-to-head results, pairwise wins, treatment of equal or omitted ranks, cycles and applied tie steps | Showing only first choices or claiming a head-to-head winner when the comparisons form a cycle. |

## Stage and privacy limits

Before opening, publish the approved rules and clearly labeled synthetic examples. While a binding vote is open, restrict public reporting to authorized operational information. Closing alone does not authorize result disclosure. After authorized tallying, distinguish preliminary, verified and certified status. Preserve the revision and reason for every corrected report.

An illustrative field is not permission to decrypt it. Apply [Q-08](QUESTIONS.md#q-08) to each proposed statistic and combinations of reports. When disclosure is restricted, identify the withheld statistic without exposing its value. If a required public check becomes impossible, document the gap before approving that method.

## Why start with these two?

Under a simple additive design, three candidates require three encrypted marks for either binary example. The [precomputed STAR design](CAPACITY.md) uses nine ciphertexts for three candidates. Plurality also needs evidence that the ballot obeys its selection limit. Both still need ballot validity, cast-set verification, opening proofs and disclosure review. Lower ciphertext counts alone cannot establish safety or implementation effort.
