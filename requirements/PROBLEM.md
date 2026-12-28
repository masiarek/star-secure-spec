---
title: What problem are we solving?
---
# What problem is STAR Secure trying to solve?

**Draft for review** · [Project map](../PROJECT_MAP.md) · [Goals and scope](../FSD.md#goals)

Voters need to know that their choices were recorded correctly. The public needs enough evidence to check that the announced winner follows from the ballots actually cast. Both groups need those checks to preserve the secrecy of each vote.

## How does STAR Voting work?

[STAR Voting](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) stands for **Score Then Automatic Runoff**. Each voter gives each candidate a score from 0 (no support) to 5 (strongest support). Voters can give several candidates the same score.

In the [scoring round](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Scoring_Round.html), the scores for each candidate are added up. In a single-winner election, the two candidates with the highest totals advance as finalists.

The second round is an [automatic runoff](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff.html). Voters don’t need to vote again. Each original ballot counts as one vote for the finalist it scored higher. If it scored both finalists equally, it counts for neither. The finalist with more runoff votes wins.

The score totals tell us who advanced. Can we use those totals and the number of ballots to check who won?

## How could the wrong winner look plausible?

Consider [two synthetic elections](../RUNOFF.md) with three ballots each. Both give columns A, B and C 10, 11 and 0 points. A and B advance in each contest. In lunch they are Pizza and Tacos. In dessert they are Cake and Pie.

| Election | Prefer A | Prefer B | Score both equally | Winner |
|---|---:|---:|---:|---|
| X | 2 | 1 | 0 | Pizza |
| Y | 0 | 1 | 2 | Pie |

If someone attaches Y’s runoff to X, the ballot count, score totals and finalist IDs all still match. The winner changes. An independent reviewer needs evidence that **both rounds used the same [cast ballots](../GLOSSARY.md#cast)**. Publishing individual ballots could expose private choices.

[FT-21](../TESTS.md#ft-21) tests this distinction. Even a perfect check of the published records leaves a separate question. How do we know that those records include every cast ballot exactly once and exclude [challenged attempts](../GLOSSARY.md#challenge)? That requires evidence from the voting process as well as the tally.

## What would count as success?

- **Voters** can review and correct their scores before casting, understand what a [receipt](../GLOSSARY.md#receipt) confirms and raise a discrepancy without revealing their choices.
- **Poll workers** can keep voting available during a failure and account for cast, challenged and replacement records.
- **Independent reviewers** can check both rounds, identify missing evidence and explain any disagreement with the [paper audit](../GLOSSARY.md#risk-limiting-audit). A voter’s identity must remain separate from their choices.

These are proposed outcomes drawn from [G-1 through G-5](../FSD.md#goals) and the [user stories](STORIES.md). The [threat model](../THREAT-MODEL.md) describes the assumptions behind them.

## Scope and first decision

We study one single-winner STAR [contest](../GLOSSARY.md#contests). The [primary profile](../FSD.md#scope) uses personal devices remotely. A separate supervised profile adds paper. Registration and multi-winner contests remain outside this draft. The target jurisdiction remains open.

For remote voters, [what independently confirms a cast](../QUESTIONS.md#q-35)? For paper, the first policy question is [which record governs when paper and electronic evidence disagree](../QUESTIONS.md#q-01). The answer affects how officials resolve a dispute and what reviewers can conclude. The [audit procedure](../QUESTIONS.md#q-09) and [private runoff verification](../QUESTIONS.md#q-21) also remain open.
