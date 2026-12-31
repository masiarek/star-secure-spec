# Which STAR Voting report should users see?

**Proposal for review.** Start with the Lab panel. Let readers open **Check the count** for the ballots, rules and arithmetic. Put the step headings from LH style in that expanded report. Keep the existing links working. The quotations and line counts below refer to the examples as supplied, before [the wording updates](https://github.com/masiarek/star-secure-spec/pull/152). This proposal leaves the three current views available.

STAR means [Score Then Automatic Runoff](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff.html). Scores decide which two choices advance. A ballot gives a runoff vote to the finalist it scored higher. Equal scores count as **Equal Support** and give neither finalist a vote. The examples below use the [Lab’s practice rule](../QUESTIONS.md#repeat-head-to-head).

## 1. What should a beginner see first? (High confidence)

The panel keeps the explanation next to the ballot the reader just changed. Keep the winner at the top and say why. “Neither finalist gets a vote” is the most important line in the first example. Pair it with “Abby’s ballot counted” so a 0–0 runoff makes sense.

For a first lesson, start with an ordinary count. Then try Example 2, where the ballots decide a tie. Save Example 1 for the question “What happens when the ballots can’t decide?”

## 2. Which report is best for checking? (High confidence)

The Full report. Its “Runoff vote” column lets a reader follow one ballot from scores to a preference. The individual matchups explain the losses. Keep the matrix and score distribution after the result. Give one example of how to read a cell before showing the whole grid.

## 3. Which lines need work? (High confidence)

| Report | Current wording | Suggested wording |
|---|---|---|
| LH style | “Compare those still tied again.” | “Vanilla has one spot. For the other, compare only Mint and Chocolate on the same four ballots.” |
| LH style | “Each ballot is one vote for the finalist it scored higher.” | “A ballot gives one vote to the higher-scored finalist. A tie counts as Equal Support and gives neither finalist a vote.” |
| Full | “Matchups lost · Fudge 0, Vanilla 0, Mint 0.” | “Fewer losses are better. All three matchups tied, so each flavor had zero losses.” |
| Full | “Fudge comes before Mint.” | “The same order used to choose the finalists puts Fudge ahead of Mint. Fudge wins by lot.” |
| Lab | “Three choices tie at 5 stars for two spots.” | “Fudge, Vanilla and Mint tie at 5 stars for two spots.” |
| Lab | “One on one · Nobody lost a matchup.” | “Fewer losses are better. All three had zero losses, so they’re still tied.” |
| Lab | “One on one again” | “Only Mint and Chocolate remain tied. Two ballots prefer Mint, one prefers Chocolate and one scores them equally. Mint advances.” |

## 4. Is anything wrong or missing? (High confidence)

Both results check out. Two distinctions matter.

- “The three reports agree” applies to three ways to display **one Lab count**. The [four-ballot comparison](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/ice_cream_ties.html#four-ballots-three-winners) also uses “LH” for Larry Hastings’ original program. That program elects Chocolate, the Library elects Vanilla and BetterVoting’s rule elects Mint. Calling a layout “LH” invites a false contradiction.
- “A second count agrees” needs a scope. Say “We added the stars again and checked the runoff votes for these two finalists. Both totals agree.” The [page’s check](https://github.com/masiarek/star-secure-spec/blob/120942b/phase1/web/text-report.mjs#L89-L93) takes the finalists as given. It cannot independently confirm their selection or the draw.

## 5. Should every step appear in full? (High confidence)

Show each step used. Give one line to a step that changes nothing. When someone advances, show who advanced, the deciding numbers and who is still tied. Let readers open the individual matchups. Omit unused steps. Dark and Rocky’s tie for fourth needs no decision.

## 6. Should we merge reports? (Medium confidence)

Try one count with two levels of detail. Preserve the ballot grid while expanding the explanation. Offer **Copy summary** and **Copy full count**. A copied summary should include the rule, ballot count and a link back to the practice example. Print the full draw order once, at the first tie that needs it. Use this mock-up to test whether readers can explain both decisions.

### Example 1. Fudge wins by lot

**One draw, used twice.** The order drawn in advance chose both finalists and then broke their 0–0 runoff tie.

**Scoring round.** Fudge, Vanilla and Mint tied at 5 stars for two places. Dark and Rocky had 3 stars each. Berry had 0.

1. **Fewest losses.** All three head-to-head matchups tied. Each flavor had zero losses.
2. **Most five-star ratings.** Each of the three had one.
3. **Draw order.** The order drawn before counting was Fudge, Mint, Berry, Rocky, Dark, Vanilla. Of the three tied flavors, Fudge and Mint came before Vanilla, so they advanced.

**Automatic runoff.** Abby’s ballot counted. She gave Fudge and Mint 5 stars each, so neither received a runoff vote.

**1 ballot counted.** Fudge 0 votes, Mint 0 votes, Equal Support 1 ballot.

1. **Most total stars.** Both had 5.
2. **Most five-star ratings.** Both had one.
3. **Same draw order.** Fudge came before Mint. **Fudge won by lot.**

<details markdown="1">
<summary>Check the count for Example 1</summary>

The Lab used the STAR Voting Library’s practice rule. These are synthetic scores.

| Ballot | Dark | Rocky | Fudge | Vanilla | Mint | Berry | Runoff vote |
|---|---:|---:|---:|---:|---:|---:|---|
| Abby | 3 | 3 | 5 | 5 | 5 | 0 | Equal Support |
| Total stars | 3 | 3 | 5 | 5 | 5 | 0 | |

| Flavor A | Flavor B | Prefer A | Equal Support | Prefer B |
|---|---|---:|---:|---:|
| Fudge | Vanilla | 0 | 1 | 0 |
| Fudge | Mint | 0 | 1 | 0 |
| Vanilla | Mint | 0 | 1 | 0 |

**Runoff check.** One ballot minus one with Equal Support leaves zero with a preference. A percentage among ballots with a preference is undefined here.

[See the full matrix and score distribution](https://masiarek.github.io/star-secure-spec/phase1/report.html#title=Blank+grid+%C2%B7+Your+own+group&rows=335550&choice=Dark&choice=Rocky&choice=Fudge&choice=Vanilla&choice=Mint&choice=Berry&draw=2.4.5.1.0.3). For example, read 0–1–0 in Fudge’s row under Mint as zero for Fudge, one equal and zero for Mint.

</details>

### Example 2. Vanilla wins 2–1

All three flavors had 10 stars. Vanilla lost no matchups. Chocolate and Mint lost one each. Vanilla took the first spot. **Mint took the second** because two ballots preferred Mint to Chocolate, one preferred Chocolate and one scored them equally.

In the runoff, two ballots preferred Vanilla to Mint, one preferred Mint and one scored them equally. No draw was needed.

<details markdown="1">
<summary>Check the count for Example 2</summary>

| Ballot | Chocolate | Vanilla | Mint | Second spot (Mint or Chocolate) | Library runoff (Vanilla or Mint) |
| --- | ---: | ---: | ---: | --- | --- |
| Abby | 0 | 1 | 1 | Mint | Equal Support |
| Ben | 0 | 2 | 1 | Mint | Vanilla |
| Cara | 5 | 4 | 3 | Chocolate | Vanilla |
| Dan | 5 | 3 | 5 | Equal Support | Mint |
| Total stars | 10 | 10 | 10 |  |  |

Chocolate and Vanilla tied 2–2. Mint beat Chocolate 2–1 with one equal. Vanilla beat Mint 2–1 with one equal. The same ballots settle the second spot and the runoff, but the pairs differ. On ballot 4, Dan gave Mint and Chocolate 5 stars each, so neither got his vote for the second spot. In the runoff his 5 for Mint beat his 3 for Vanilla.

[Try the four ballots](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=three2) or [compare both counts in the BetterVoting layout](https://masiarek.github.io/star-secure-spec/phase1/report-bv.html?rule=compare#rows=011.021.543.535&choice=Chocolate&choice=Vanilla&choice=Mint&draw=1.2.0). Under [BetterVoting’s rule](https://docs.bettervoting.com/help/ties.html), a three-way tie goes straight to five-star ratings. Chocolate had two, Mint one and Vanilla zero. Mint then beat Chocolate 2–1 with one equal.

</details>

## 7. What should we call LH style? (High confidence)

**Step-by-step count** if it stays separate. Use “Show each tiebreaker” inside a combined report. Credit Larry Hastings’ [starvote](https://github.com/larryhastings/starvote) for the presentation in a note. Name the counting rule separately.

## 8. What did we miss? (Medium confidence)

- “Short” depends on the example. Counting from scoring through the result, the panel takes 39 lines against the Full report’s 42 in Example 1. In Example 2 the panel takes 34, Full takes 33 and LH style takes 30. A reader’s ability to find the decisive step matters more.
- Switching from a sentence to rows is useful when it signals a change. Keep the step name, rule and outcome in a predictable order. Check narrow screens and a copy pasted as plain text.
- In [the visual report with four flavors tied](https://masiarek.github.io/star-secure-spec/phase1/report-bv.html?rule=compare#rows=111100&choice=Dark&choice=Rocky&choice=Fudge&choice=Vanilla&choice=Mint&choice=Berry&draw=2.4.5.1.0.3), name the tied group beside the bars. Mint and Berry each had 0 stars, so the order skipped them. Fudge and Rocky came first among the four with 1 star. Both rules pick Fudge with this draw, by different steps.

**Try this with a new reader.** Ask “Did Abby’s ballot count?”, “Was there a second draw?” and “Why did Mint advance ahead of Chocolate?” Watch where they look before offering help. The recommendations are design judgments. We have no reader-study results for these examples.
