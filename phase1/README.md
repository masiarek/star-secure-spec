# Run the plaintext STAR prototype

[Gate 1 decisions](../GATES.md#gate-1) · [Source and sample files](https://github.com/masiarek/star-secure-spec/tree/main/phase1) · [Hand calculation](../data/RESULTS.md#base)

**Synthetic records only.** These exercises expose every score. They have no encryption, authentication, signatures, eligibility checks or certification. A matching witness file can be fabricated. The exercises test arithmetic and consistency only.

**Practicing with a group?** [Start a STAR Voting Room](https://star-voting-room.mobileoleander3.chatgpt.site/) or [read the guide and check a result](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/room.html). This separate teaching activity keeps shared totals, allows repeat submissions and can export fictional ballot rows if enabled before opening. It makes no claim about voter eligibility or ballot secrecy.

## Present the count

**[Open STAR Voting Lab](https://masiarek.github.io/star-secure-spec/phase1/play.html)** in a modern browser. No terminal or installation is needed. The page runs the Rust counter locally through WebAssembly. Changes disappear on reload.

**New to voting methods?** [Start with five ice cream ballots](https://masiarek.github.io/star-secure-spec/phase1/play.html#compare-icecream). Each card shows who wins and why. Open one to follow the count.

Next, [try nine voters](https://masiarek.github.io/star-secure-spec/phase1/play.html#compare-nine). STAR adds the stars and compares the two highest scorers. Ranked Robin compares every pair. [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) (instant runoff voting) counts first choices and moves votes from the candidate with the fewest to each voter’s next remaining choice until someone has more than half the active votes.

Choose **More → Earlier Lab, same ballots** and then **Compare voting methods** there to compare your current scores. It opens in a new tab. **Your ballots** returns to those same voters after a worked example. **Back to STAR Voting Lab** there keeps your edits and Undo history. Sharing a link shares the lesson, never your edited scores.

Use **Method** to switch to another voting method in the same tab. Open **How to play** for the three steps and the keys, and **More** for reports and links. New to STAR Voting? Start with [Level 1, Meet the ballot](https://masiarek.github.io/star-secure-spec/phase1/levels.html?level=1). The guide explains [why there are two tools](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/hands_on/star_levels.html#the-levels-or-the-lab). To present, press **T** in the Lab to hide the text report and begin with the ballots and the graph. Press it again to go through the report line by line beside the graph. **G** hides the graph. With both hidden, only the ballots show, so people can count first. Choose a voter’s name, and the Lab puts that ballot into plain words in the empty space: what the voter likes best and least, what gets the same score, the runoff vote and the voting style. ↑ and ↓ then go from voter to voter. **Voting styles** opens this way. To compare first choices, open Chocolate and select Plurality.

- **Single Winner STAR Voting** fills one seat here. The top two by total stars advance to the automatic runoff.
- **[Bloc STAR Voting](https://masiarek.github.io/star-voting-library/02_STAR_Bloc/02_Examples/voting_lab/play.html)** starts with two winners. Change **Winners** to try other seat counts. Remove each winner and count every ballot again.
- **[Approval Voting](https://masiarek.github.io/star-voting-library/04_Approval/02_Examples/voting_lab/play.html)** uses checkboxes. Each check gives that choice one approval. The highest total wins the single seat. The Lab uses the boxes you check. The [method comparison](../METHODS.md) on a STAR result estimates approvals from scores.
- **[Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/02_Examples/voting_lab/play.html)** compares each pair of choices. A win counts as one and a draw counts as half for each side. Open **Compare with instant runoff** to follow [the same nine rankings](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/02_Examples/voting_lab/play.html?scenario=nine&compare=irv) through an elimination and a transfer. Add two ballots and see what changes.
- **[Range (Score Voting)](https://masiarek.github.io/star-voting-library/06_Other/Range/voting_lab/play.html)** elects the highest total scorer. Try the Library’s 0–5, 0–9 and 0–10 examples. Switch between STAR and Range in Lunch or Dessert to compare the same starting scores. In STAR the two highest scorers advance to a runoff.
- **[Plurality (Choose One)](https://masiarek.github.io/star-voting-library/06_Other/Plurality/voting_lab/play.html)** gives each voter one choice. Whoever gets the most votes wins, even without a majority. Try [Chocolate in STAR](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=chocolate) and follow the link next to the result. The two labs provide separate ballots for the same seven fictional voters. Their first choices alone cannot tell us their other ratings.

The Library hosts the other five labs as teaching examples. The [Phase 1 counter and verifier](../GATES.md#gate-1) remain single-winner STAR. [Q-34](../QUESTIONS.md#q-34) stays open.

### Present level by level (prototype)

[Open the levels](https://masiarek.github.io/star-secure-spec/phase1/levels.html) on a projector or a large monitor. This page tries another way to show the same counts. It uses the Lab's counter and elections, and the Lab stays the main tool.

- **[Level 1](https://masiarek.github.io/star-secure-spec/phase1/levels.html?level=1)** starts with a ballot to click, with its rules above and the count explained below. Space goes on to things to try and open BetterVoting polls. Links to equal scores, blank or 0 and finalists appear once the ballot has a score. So does a link to [Start here](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=one) in the Lab, which shows what one ballot does.
- **[Level 2](https://masiarek.github.io/star-secure-spec/phase1/levels.html?level=2)** turns that ballot into a row of numbers, `Chocolate,Vanilla,Mint` over `3,1,2`, and a row back into a ballot. There, each right score flies over from the row, and Space shows the rest. It then puts a blank beside a 0. After that, Space goes through ten voting styles, one at a time. Each one says whether it's recommended and why, and the last one is a ballot with eight flavors.
- **[Level 3](https://masiarek.github.io/star-secure-spec/phase1/levels.html?level=3)** adds up the stars. Choose **My ballot** to review your scores from the practice ballot. Use **Add this ballot** to join the five friends. A completely empty ballot stays open. A single explicit 0 counts, and blanks on a marked ballot count as 0. Click a row to see that person’s ballot, then change a score and watch the count. [Its second election](https://masiarek.github.io/star-secure-spec/phase1/levels.html?level=3&part=2), Breakfast, has a tie for the last spot. Space opens the checks one at a time, down to the draw.
- **[Level 4](https://masiarek.github.io/star-secure-spec/phase1/levels.html?level=4)** runs the automatic runoff twice. The first count uses the same five friends as Level 3, including any edits, added ballots and Undo history in this tab. **Start over** on either five-friend screen resets both. Breakfast and the second ice cream election keep their own tables. The latter lists Vanilla first, so **My ballot** matches the practice scores by flavor.
    - Try Chocolate 1, Vanilla 5, Mint 4 in Level 1. Add your ballot in Level 3, reveal the finalists and choose **Follow these ballots into Level 4**. Chocolate goes from 17 to 18 stars, Vanilla from 15 to 20 and Mint from 8 to 12. Your ballot votes for Vanilla and ties the runoff 3–3. The practice tiebreak gives Vanilla the win on total stars. Reloading the page clears the practice session.
- **[Level 5](https://masiarek.github.io/star-secure-spec/phase1/levels.html?level=5)** goes one ballot at a time. Six ballots come in, and the bars grow. Then each ballot goes into one of three boxes: one finalist, Equal Support or the other finalist. The page asks which box before it shows the answer. Finn’s Equal Support ballot comes last and has a step of its own, and the winner comes after it. During the runoff, the bars are plain and the flavors that are out are pale. These are the ballots from the Lab’s Your turn.
- **[Level 6](https://masiarek.github.io/star-secure-spec/phase1/levels.html?level=6)** counts your own group. Type scores into a grid, paste them from Google Sheets or Excel, or click the ballot beside it. Press D to repeat the previous ballot. A blank counts as 0, and a row with no scores isn’t counted. Press Enter for the next voter. When the group is ready, press Space to count the ballots. Pause at the totals, the finalists and the runoff. On the last screen, ask everyone to find their row and explain where their vote went. Choose **Return to levels** when you’ve finished discussing the result. Scores stay in the open page, so use **Copy scores** to keep them.
- **Levels 7–9** open a large BetterVoting poll and two Lab examples.

**Learn more** on each level opens its part of the [guide to the levels](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/hands_on/star_levels.html) in the Library. It explains why we chose the example, what to ask a group, what to try on your own and which video to watch. A opens it too. Beside it, **STAR Voting Lab** opens the Lab with the ballots of that level: one ballot on levels 1 and 2, the level’s election on levels 3 to 5, and an empty grid for three flavors on level 6.

Press Space or use a presentation clicker for the next step. Press ? for all the keys. The star bars are solid, with the sum under each one. Open a ballot, and that voter’s part lights up in the bar and in the sum. With more than eight ballots, the line under a bar counts the 5s, the 4s and so on, so it stays readable with 100.

### What the Lab’s screen is for

The Lab puts the ballots, the text report and a few bars with a pie side by side. It should let a presenter type in ballots and explain the result from one screen. Check a change to the page against these goals.

| Goal | How to check it |
|---|---|
| The whole count fits on a big monitor without scrolling | Open [Pets](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=pets) with 22 voters. The winner, the count and the bars should all be visible. A long list of ballots, tie steps or notes about other methods may scroll. |
| Every runoff result shows a count and a percentage | Read the text report. Each finalist’s line should say how many votes, the sentence below them what share, and the pie’s key both. The scoring round has only star totals. Shares of the stars possible don’t add up to 100%, so they looked like a mistake. |
| The keyboard is enough | Open the [blank grid](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=blank). Enter three voters, fix a score and undo it without the mouse. |
| Each guided ballot answers a question | Open [Runoff tie 1](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=runoff1). Can Cara change the winner with one star? Add her ballot. The finalists now have 7 stars each. Cara prefers Vanilla, so Vanilla wins the runoff 2–1. The next button opens a different tie. To try your own idea, edit a score or choose **Add random ballot**. |
| A vote can change when the finalists change | In [Six flavors](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=six), Cara gives both finalists 3 and Hugo gives both 0. Each shows **Equal Support**, so neither ballot gives a runoff vote to either finalist. Add Iris to see why Hugo’s vote now goes to Mint. |
| How do I finish the puzzle? | In [Puzzle](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=empty), add Cara. Lower her Chocolate score until Vanilla has more stars. The Lab explains the outcome and offers the next example once you solve it. |
| Someone new can say why the winner won | Show [Ice cream](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=surprise) and ask, “Chocolate has the most stars. Why does Vanilla win?” |

**Compare the rounds.** In [Six flavors](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=six&hide=text), find the dashed line between second and third place. The scoring round shows all six star totals together. Only the two finalists can get votes in the runoff. On a wide screen, press **T** to switch between the text report and a side-by-side view of the rounds. With seven or more choices the rounds already sit side by side below the ballots.

**Compare the two STAR counts.** Choose **More → Compare Library and BetterVoting** in the Lab. **Step by step** has the same link under its tables, but only if the two rules count your ballots differently. That takes three or more choices tied for a place in the runoff, or a ballot that scores every choice the same. If the two rules elect different winners, the report also says so at the top. In the BetterVoting layout choose **Library**, **BetterVoting** or **Compare both**. Copy the address to share the selected view with the same practice scores and draw order. Earlier `report-bv.html` links still open the Library count.

- [Same winner, different steps](https://masiarek.github.io/star-secure-spec/phase1/report-bv.html?rule=compare#rows=111100&choice=Dark&choice=Rocky&choice=Fudge&choice=Vanilla&choice=Mint&choice=Berry&draw=2.4.5.1.0.3). Four flavors tie at 1 star. The Library counts zero losses for each. BetterVoting goes straight to five-star ratings. All four have zero. Of the four tied, Fudge and Rocky come first in the saved draw. Mint and Berry have 0 stars, so the draw skips them. One ballot scores both finalists equally. Both counts use the same order to elect Fudge after a 0–0 runoff.
- [Different winners](https://masiarek.github.io/star-secure-spec/phase1/report-bv.html?rule=compare#rows=011.021.543.535&choice=Chocolate&choice=Vanilla&choice=Mint&draw=1.2.0). Chocolate, Vanilla and Mint each have 10 stars. Vanilla loses no matchup. Mint beats Chocolate for the second spot. Vanilla beats Mint 2–1 with one equal. Under [BetterVoting’s tie rule](https://docs.bettervoting.com/help/ties.html), the five-star counts of 2, 0 and 1 send Chocolate and Mint to the runoff. Mint wins 2–1 with one equal. Neither count needs a draw.
- [One ballot, all fives](https://masiarek.github.io/star-secure-spec/phase1/report-bv.html?rule=compare#title=Blank+grid+%C2%B7+Your+own+group&rows=555555&choice=Dark&choice=Rocky&choice=Fudge&choice=Vanilla&choice=Mint&choice=Berry&draw=2.4.5.1.0.3). The only ballot gives all six flavors 5 stars. The Library counts it, every step stays tied, and Fudge wins by lot. BetterVoting excludes a ballot that scores every choice equally, so no ballots remain and there is no result.

This comparison is for people who check a count or ask why two programs disagree. Without a tie of three or more and without a ballot that scores every choice equally, both rules give the same numbers. Somebody new to STAR Voting starts better with [Level 1](https://masiarek.github.io/star-secure-spec/phase1/levels.html?level=1).

These are local simulations. The [Library rule](../QUESTIONS.md#repeat-head-to-head) counts every submitted practice ballot. The [BetterVoting version compared here](https://github.com/Equal-Vote/bettervoting/blob/4b2d42732587b2c37ae1c08e1ad5a279fb4eead2/packages/backend/src/Tabulators/Star.ts#L5-L15) excludes a ballot that scores **every** choice equally. With none left, that view shows no result. Scoring only the finalists equally still counts as Equal Support when other scores differ. Both views reuse the saved order to isolate the rules. A separate BetterVoting election can generate another order. The [scoring tiebreaker](https://github.com/Equal-Vote/bettervoting/blob/4b2d42732587b2c37ae1c08e1ad5a279fb4eead2/packages/backend/src/Tabulators/Star.ts#L97-L162) changes only how a tie of three or more for too few places is resolved. This comparison leaves the practice counter and the draft stop rule unchanged.

**The [earlier Lab](https://masiarek.github.io/star-secure-spec/phase1/play-classic.html) stays online.** It has the method comparison, the tiebreak settings, the tie replays, the practice file check and the teaching guide. Links to those open it directly, and so does a phone, because the new screen is laid out for a computer. A line at the top says so on a small screen. In the Lab, **More → Earlier Lab, same ballots** opens it in a new tab with the ballots you have on screen.

### Check a practice file

Open [Check a practice file](https://masiarek.github.io/star-secure-spec/phase1/play.html#practice-file) and download **Snacks YAML**. Choose the file, check the three names and four ballots, then select **Load practice ballots**. Popcorn earns 14 stars, Pretzels 10 and Chips 3. All four ballots prefer Popcorn to Pretzels. A failed check or **Cancel** leaves your edits and Undo history intact. Reloading clears the file.

* A CSV is a table with comma-separated names in the first row and one score per choice below. Use whole numbers from 0 through 5. A YAML exercise adds named settings. Write `voting_method: STAR` and `num_winners: 1`. See [the file guide and examples](https://masiarek.github.io/star-voting-library/YAML_library/index.html#practice-files).
* Use 2–5 distinct names, up to 32 characters each. Start with a letter or digit and use only A–Z, a–z, digits, underscores and hyphens. Keep files within 32 KiB and 100 ballots including copies. The Lab checks the entire file before showing a preview. It calculates the winner from the scores.
* With no draw in the file, the Lab stops at a tie that needs a decision. A complete `lot_numbers` list sets the order for the last tiebreak. You can experiment under **Tiebreak settings**.

**Try equal support.** Save the [three 5–5 ballots](https://masiarek.github.io/star-voting-library/01_STAR/04_Real_Elections/abstain_bugs/cases/bv11_6xhfp8_full_equal_support.yaml) and open them in the Lab. Ann and Bob each get 15 stars. All three ballots show equal support in a 0–0 runoff. The Lab stops here because the file omits a draw. Its saved winner and links describe the [Library example](https://masiarek.github.io/star-voting-library/01_STAR/04_Real_Elections/abstain_bugs/bv11_6xhfp8_full_equal_support.html). They cannot decide the Lab result.

For blanks or abstentions, [try the Room](https://star-voting-room.mobileoleander3.chatgpt.site/#practice-file) with its own rules and draw. [Preview a classroom handout](https://star-voting-room.mobileoleander3.chatgpt.site/classroom) without starting a room. Teachers can [return to their rooms](https://star-voting-room.mobileoleander3.chatgpt.site/?view=teacher) or [read how to close voting](https://star-voting-room.mobileoleander3.chatgpt.site/teacher-help). The [paper review exercise](../data/star-ballot/index.md#import-review) shows how the right winner can hide an import error.

**Maintainers.** The browser loads the checker only when someone chooses a file. To reproduce `web/practice-file.mjs`, use [the Library source and lockfile](https://github.com/masiarek/star-voting-library/tree/b9345aceafdb04fa03a2d553c4b3fec810f0c2c2/YAML_library/validation). In that directory run `npm ci --ignore-scripts` and `npm test`. Copy `dist/practice-file.mjs` including its license notices and rerun the Lab checks below.

### One group of voters, three counts

**Ice cream.** Two of the five voters give Vanilla 5 stars, Chocolate 4 and Mint 1. Both can support Chocolate and still prefer Vanilla. This is how their choices count alongside the other three ballots.

| Method | What those two voters do | Result with all five voters |
|---|---|---|
| STAR | Give both flavors stars and back Vanilla in the runoff | Chocolate leads with 18 stars to Vanilla’s 15 and Mint’s 6. Vanilla wins the runoff 3–2. |
| Approval | Check Vanilla and Chocolate if 3 or more stars mean approval | Chocolate wins 4–3. With a cutoff of 5 stars, Vanilla would win 3–2. |
| Plurality | Choose their single favorite, Vanilla | Vanilla wins 3–2. |

Check the [original five ballots and all three counts](https://masiarek.github.io/star-voting-library/method_comparisons/ice_cream/index.html) against [BetterVoting BV2307](https://bettervoting.com/qfd68v/results). The three races appear in the same order as the table. The election is closed with the original five ballots.

**[Why say RCV-IRV?](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html)** In the U.S., “ranked choice voting” (RCV) often refers to instant runoff voting (IRV). The same label can cover different counts. [Portland, Oregon](https://www.portland.gov/vote/ranked-choice-voting-rcv/single-winner-vs-multi-winner-rcv) calls both its single-winner mayoral election and its multi-winner council elections RCV.

In this Lab, Ranked Robin and RCV-IRV both use voters’ order of preference. Ranked Robin compares every pair. RCV-IRV eliminates the candidate with the fewest first choices in each round until someone has a majority of active votes. STAR voters give scores. The last example shows what happens when **scores change and the order stays the same**.

| Try this | Check by hand |
|---|---|
| [Nine voters](https://masiarek.github.io/star-secure-spec/phase1/play.html#compare-nine) · BV2151 | Andy, Beth and Carl earn 19, 31 and 31 stars. Beth beats Andy 6–3 and Carl 5–4. In RCV-IRV the first choices split 2, 3, 4. Both Andy voters put Beth next. All three methods elect Beth. Plurality gives Carl the win with 4 first choices. |
| [Add two voters](https://masiarek.github.io/star-secure-spec/phase1/play.html#compare-eleven) · BV2150 | Two more ballots of 5, 3, 1 bring the totals to 29, 37 and 33. Beth beats Andy 6–5 and Carl 7–4. RCV-IRV starts at 4, 3, 4 and drops Beth. All three Beth votes transfer to Carl, who wins 7–4. |
| [Equal favorites](https://masiarek.github.io/star-secure-spec/phase1/play.html#compare-equal) · Lab variation | Give Beth 5 instead of 3 on one Andy ballot. Beth has 39 stars and still beats Carl 7–4. Beth beats Andy 6–4 with one equal score. Choosing Andy first for RCV-IRV repeats the previous count. Choosing Beth first gives 3, 4, 4 and Andy's three votes move to Beth, who wins 7–4. |
| [Change the stars](https://masiarek.github.io/star-secure-spec/phase1/play.html#compare-scores) · BV2225 and BV2226 | Alex earns 81 stars and Cole 75. Thirty voters raise Blair’s score from 1 to 4 stars, taking Blair from 60 to 150. Each voter still prefers the same candidates in the same order. STAR switches from Alex to Blair. Ranked Robin still elects Blair and RCV-IRV still elects Alex. Each winning matchup ends 21–15. |

**Why did Carl win?** Both new voters put Carl last. Without them, RCV-IRV elects Beth, their second choice. This is Felsenthal’s Example 4 of the [No-Show paradox](https://masiarek.github.io/star-voting-library/07_Concepts/voting_paradoxes/no_show.html). STAR and Ranked Robin keep Beth in this example. Both methods can also give voters a worse result for participating in other elections.

**Why did Blair lose in RCV-IRV?** Blair beats each rival 21–15 one on one but has only 6 first choices, so Blair drops out first. This is called [center squeeze](https://masiarek.github.io/star-voting-library/method_comparisons/center_squeeze/index.html). Open **Other counts** and change Blair’s score. If 3 or more stars count as approval, Blair’s approvals rise from 6 to 36. Real voters decide whom to approve themselves.

Open **How to read the ballots** for the voters grouped by first choice and the sources. The [Library’s council examples](https://github.com/masiarek/star-voting-library/tree/3f361de18fe4112aafca9dee282575c9eb4afca6/method_comparisons/felsenthal_paradoxes/cases) convert first, second and third choices to 5, 3 and 1 stars. Real voters could give other scores. The equal-favorites lesson changes one score locally and has no matching public election. The [Blair examples](https://github.com/masiarek/star-voting-library/tree/3f361de18fe4112aafca9dee282575c9eb4afca6/method_comparisons/preference_vs_support/cases) include complete rankings, even for a candidate with zero stars.

**How the two labs handle ties.** Try the [nine voters](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/02_Examples/voting_lab/play.html?scenario=nine&compare=irv) or [eleven voters](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/02_Examples/voting_lab/play.html?scenario=eleven&compare=irv) in the Ranked Robin Lab to compare just the two ranked methods.

- **Ranked Robin** keeps equal scores tied. A drawn matchup gives half a win to each side. [Equal Vote describes several tiebreaks](https://www.equalvote.org/ranked_robin) to choose from in advance. The Library’s rule adds each leader’s margins (votes for minus votes against) among tied leaders, then against everyone if needed. Compare stops if leaders still tie because there is no Ranked Robin draw for these scores. The Ranked Robin Lab uses its recorded draw or ballot column order.
- **RCV-IRV** treats zero on edited ballots as unranked. Compare pauses only when a vote needs an order between equal positive scores. The Ranked Robin Lab requires distinct marked ranks from the start. With three candidates and two clear finalists, the result matches a two-round runoff if the same voters keep their preferences. A tie for elimination or a final tie needs a separate rule. For example, two ballots each for Andy and Beth and one for Carl, all with zeros elsewhere, leave a **final tie** of 2–2 after Carl drops out.

These are teaching assumptions. They do not settle an election rule.

### Do Ranked Robin and Schulze agree?

In the [Pets text report](play.html?scenario=pets&report=text), **Cat beats Dog 13–9 and Fish 15–7**. Each method chooses Cat. Open the linked report heading for [the 22 ballots and the reasoning](https://masiarek.github.io/star-voting-library/method_comparisons/pet_poll_four_methods/index.html#why-schulze-chooses-cat). These are comparisons inferred from the scores. The STAR winner still comes from the two highest totals and their runoff.

Try [a three-way cycle](play.html#compare-cycle). With 40 voters ranking Camille first, 35 Adele and 25 Sophie, everyone wins once and loses once. Copeland gives everyone zero for wins minus losses. Ranked Robin breaks the tie by adding margins. Adele’s 75–25 win and 35–65 loss give her a net lead of 20 votes.

**Schulze chooses Camille.** A path is a chain of wins. Camille beats Adele with 65 votes and Adele beats Sophie with 75. The weaker win has 65 votes, more than Sophie’s 60 against Camille. That indirect path is stronger than the return path. Open the Ranked Robin card to see the comparisons. A warning means the two methods have no winner in common. A shared winner inside a tie is labeled separately.

The cycle uses invented scores of 5, 3 and 1 for first, second and third. The STAR totals are Adele 320, Camille 310 and Sophie 270. Camille wins the runoff 65–35. If every voter who can give Sophie one more star does so, Sophie reaches 345 without changing any ranking. Adele then beats Sophie 75–25.

The rankings come from [Condorcet.Vote’s cycle](https://condorcet.vote/en/condorcet-ranking). We supplied the star scores for this exercise. The browser adapts [Condorcet PHP’s Schulze winning-votes method](https://github.com/julien-boudry/Condorcet/tree/e86a1fd8e03215ab72541fdccac8966c3f74c162/src/Algo/Methods/Schulze) with its MIT notice in `web/schulze.mjs`. These teaching comparisons run locally and have no role in the STAR count or verification. [Compare 15 criteria](https://masiarek.github.io/star-voting-library/method_comparisons/robin_star/compare.html) · [Ranked Robin versus Copeland](https://masiarek.github.io/star-voting-library/method_comparisons/robin_star/index.html)

### [Why these scenarios? Why this order?](https://masiarek.github.io/star-secure-spec/phase1/play.html?guide=scenarios)

The Lab opens with **Start here**, a single ballot. Add four friends one at a time and the count grows into **Five friends**, the complete count that comes next. Both use the same public election. The menu starts with the **Basics**, enough for a first talk, and ends them with a blank grid for your own group. **Go further** and **Ties** are for the questions that come up. Most examples start with at most six invented ballots, so a learner can check the count by hand. Ask for a prediction before revealing each answer in the guide. Use the arrows beside the scenario menu, or the left and right arrow keys. Select the **STAR Voting Lab** title to go back to Start here with its first ballot. After the last tie comes Start here again. Your edits stay with each scenario until you reload the page. The guide opens examples in separate tabs for side-by-side comparisons.

**More → All scenarios** lists every scenario on one screen, with what it shows and how many choices and ballots it has. Choose one to open it.

**The story follows the ballots.** The text under the ballots changes with each ballot its button adds. It says what that ballot did and asks about the next one. After any other change, it compares the result with the one before your changes. The stories are in `web/scenarios.mjs`, and `web/check.mjs` checks their numbers against the count.

**About this scenario** ends each story. It opens that scenario's section of [Practice scenarios](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/) in the Library, with questions for students first and the reasons and answers for teachers after them. Press A to open it from anywhere in the Lab. A new title in `web/scenarios.mjs` needs the same heading there.

| Menu | Public BetterVoting results | Why this comes here |
|---|---|---|
| Basics | Start here (the same five ballots as Five friends) | See one ballot do two jobs. Its stars count for every flavor and its one vote goes to the finalist it scored higher. The runoff goes 1–0, 2–0, 2–1, 3–1 and 3–2 as friends join. Without Abby the others split 2–2, so a guest who takes Abby’s place can decide between Chocolate and Vanilla. |
| Basics | [Voting styles](https://bettervoting.com/khdkhp/results) | Eight friends fill out a ballot in eight ways. This one opens with the text report and the graph hidden, and explains the open ballot in plain words: what the voter likes best and least, what gets the same score, and the voting style. ↑ and ↓ go from voter to voter. BetterVoting leaves out Hugo’s ballot, which has 3 stars for every flavor, so its totals are 3 lower. |
| Basics | [Five friends](https://bettervoting.com/37w3yf/results) | Follow every step once. Chocolate has 17 stars, Vanilla 15 and Mint 8. Chocolate wins the runoff 3–2. Dan’s favorite is out, and Dan’s ballot still decides it. |
| Basics | [Ice cream](https://bettervoting.com/77qq74/results) | Explain why Chocolate earns 18 stars to Vanilla’s 15 while Vanilla wins the runoff 3–2. |
| Basics | [Chocolate](https://bettervoting.com/9cff2d/results) | Compare first choices with stars. Vanilla wins Plurality 3–2–2 while Milk wins the STAR runoff 4–2. |
| Basics | [Chocolate against the rest](https://bettervoting.com/r4pryf/results) | Three of seven friends love Chocolate and the other four each love a different flavor. Chocolate wins Plurality 3–1–1–1–1. In STAR, Vanilla has 20 stars to Chocolate’s 16 and wins the runoff 4–3. If the four score only their favorites, Chocolate wins again 3–1, so STAR reduces vote splitting only for voters who score more than one choice. |
| Basics | [Guess the winner](https://bettervoting.com/y2qtch/results) | A game for a group. Six friends vote one at a time, and people guess the winner before each new ballot. The winner changes every time, from Chocolate to Vanilla, Chocolate, Mint, Chocolate and Mint. At the end Vanilla has the most stars, 21 to Mint’s 19 and Chocolate’s 18, and Mint wins the runoff 3–2 with one ballot of equal support. |
| Basics | [Your turn](https://bettervoting.com/9wrtc2/results) | Count one alone. Chocolate has 22 stars and Strawberry 20. Strawberry wins the runoff 3–2, and one ballot shows equal support. |
| Go further | [Nine friends](https://bettervoting.com/7223mh/results) | Four friends like Chocolate best, three Mint and two Vanilla. Vanilla has the most stars, 31 to 26, and wins the runoff 5–4 with the votes of the three Mint fans. Plurality and RCV-IRV both elect Chocolate. |
| Go further | [Six flavors](https://bettervoting.com/8wbwxg/results) | More choices, so more favorites miss the runoff. Vanilla has 24 stars and Chocolate 19. Four of seven favorites are out, and three of those ballots still give Vanilla its votes. Vanilla wins 4–2, with one ballot of equal support. |
| Go further | [Ice cream party](https://bettervoting.com/2j69cf/results) | Vote splitting in a bigger group. Five of eight friends want chocolate but have four different favorites, so Vanilla leads the first choices 3–2–1–1–1. Chocolate Chip is nobody’s favorite and everyone’s second choice. It has the most stars, 31 to Dark Chocolate’s 20, and wins the runoff 6–2. Plurality elects Vanilla and RCV-IRV elects Dark Chocolate. It has seven choices, so it also shows the wide layout. |
| Go further | [Love or hate](https://bettervoting.com/2gv4by/results) | The other way around. Five of nine friends love Chocolate and four give it 0, so Chocolate beats each rival 5–4 one on one. RCV-IRV and Plurality elect it. STAR elects Vanilla, 40 stars to Mint’s 29 and Chocolate’s 25. The Chocolate fans’ stars for Mint kept Chocolate out of the runoff, which shows that STAR doesn’t have later-no-harm. |
| Go further | [Lunch](https://bettervoting.com/qdpg77/results), [Dessert](https://bettervoting.com/w4jf67/results) | Pizza and Cake each earn 10 stars, Tacos and Pie 11, Soup and Flan 0. The first two ballots favor Pizza 5–4 in Lunch and give both finalists 5 in Dessert. Pizza wins 2–1 and Pie wins 1–0. |
| Go further | Puzzle (practice ballots only) | Two ballots favor Chocolate. Add a third that gives Vanilla the most stars while Chocolate still wins 2–1. Redistribute one candidate’s stars to change the winner without changing the totals. |
| Ties | [Fruit](https://bettervoting.com/3wffgk/results) | Two tied leaders both advance, so this tie needs no extra step. |
| Ties | [Second place 1](https://bettervoting.com/x23x27/results), [Second place 2](https://bettervoting.com/qbhqy4/results), [Second place 3](https://bettervoting.com/tjdb3d/results) | Two flavors tie for the last finalist spot. One on one settles the first election, five-star ratings the second and a draw the third. |
| Ties | [Runoff tie 1](https://bettervoting.com/36k7rd/results), [Runoff tie 2](https://bettervoting.com/p679mw/results), [Runoff tie 3](https://bettervoting.com/32drvg/results) | The runoff ties 1–1 in each. Total stars settle the first election, five-star ratings the second and a draw the third. |
| Ties | [Three-way tie 1](https://bettervoting.com/xx2f34/results), [Three-way tie 2](https://bettervoting.com/k47mvm/results) | Three flavors tie for two spots, and the rules differ. The Lab and the Library elect Vanilla in both. BetterVoting elects Mint in both. Larry Hastings’ starvote elects Vanilla in the first and Chocolate in the second. All nine ice cream ties are on one [Library page](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/ice_cream_ties.html). |
| Ties | [Worst case](https://bettervoting.com/m3y2xp/results) | Three friends each give a different flavor 5 stars and the others 0. Every step ties in both rounds, so the draw picks both finalists and the winner. One more star for any flavor elects it, whatever the draw says. |
| Links only | [Breakfast](https://bettervoting.com/g2vym7/results), [Gelato](https://bettervoting.com/cbkjwv/results) | A draw picks the second finalist in Breakfast, and total stars pick the winner in Gelato. They left the menu because Second place 3 and Runoff tie 1 show the same steps with two ballots each. |
| Links only | [Snacks](https://bettervoting.com/xwr4m3/results) | Everyone prefers Popcorn, so both steps agree. It left the menu because Five friends covers the same steps. |
| Links only | [Sorbet](https://bettervoting.com/rrt23b/results) | Apply both steps to four choices. Predict which ballots change their runoff vote when Peach replaces Lime. |
| Links only | Pets (saved count below) | Compare first choices for 22 voters. Dog leads 9–7–6 in Plurality while Cat beats Fish 15–7 in STAR. Nine friends teaches the same thing with ballots you can count by hand. |

**Checking the starting ballots.** Open **More** and look under **This example**. Practice edits stay in the Lab. BetterVoting links appear only for closed elections checked against the original ballots. For Pets and the ranked comparisons, use the saved Library counts. Use the [Library lessons](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/index.html) to check the starting ballots. For the paired examples, open [Chocolate](https://masiarek.github.io/star-voting-library/method_comparisons/split_voting/_main/_main_pages/08b_smallest_spoiler_star.html) or [Pets](https://masiarek.github.io/star-voting-library/method_comparisons/pet_poll_four_methods/cases/cases_pages/bv2132_ykjjhy_pet_star.html). Puzzle starts with two ballots. The Library shows one possible solution.

### Can two opposite ballots cancel out?

[Try it with ice cream](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=surprise&report=steps#balance). Vanilla starts ahead 3–2. Choose **Add both ballots**. The first scores Vanilla, Chocolate and Mint 5, 2 and 1. The second gives them 0, 3 and 4. Every flavor gains 5 stars. The totals go from 15, 18 and 6 to 20, 23 and 11. Each finalist gains one runoff vote. Vanilla still wins by one, now 4–3. One **Undo** removes both new ballots.

**When could the winner change?** Start instead with just two ballots, (5, 4, 0) and (4, 5, 0). The finalists tie on votes, total stars and five-star ratings. The ice cream draw favors Chocolate. Add the same opposite pair. The votes still tie 2–2 and the totals are 14 each, but Vanilla now has two 5s to Chocolate’s one. Vanilla wins before the draw. [Explore the six-choice version](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/equal_and_opposite/index.html#what-if-a-tiebreak-is-needed).

### How the Lab breaks ties

Start with [one tie in each round](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/index.html#which-round-tied). The [full Library guide](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/tie_breaking.html) explains the sequence of checks. On the screen, a step that leaves everybody tied takes one line. A step that separates the choices has a row for each one, in the same columns as the scoring round. For a tie among three or more choices, the rows show how many matchups each one lost. If the draw decides, the whole draw order is printed once, at the first tie that needs it. **Full report** lists every matchup in the tie, one by one. The **Ties** menu has one small ice cream election for each step. In [Gelato](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=gelato) it shows how Coffee wins on total stars.

- **Finalist spots.** Two tied leaders both advance. When more choices tie than there are places left, compare every pair in that group. The choice that lost the most matchups drops out, as long as enough choices remain for the open places. Compare the rest again until nobody else drops out. A drawn matchup is not a loss. If dropping the most-beaten would leave too few, the others advance and the most-beaten compete for the last place. Keep any spots already earned. This is the Library’s written rule, a [repeated head-to-head](../QUESTIONS.md#repeat-head-to-head). The Library engine [counts the same way](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/matchups_won_vs_preference_votes.html#matchups-lost-and-repeat) since December 2026.
- **Runoff.** When both finalists have the same number of votes, the one with more total stars wins. In [Gelato](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=gelato), Coffee wins on stars, 15–12. The runoff stays 2–2.
- **Still tied in either round?** Count ballots awarding exactly 5 stars to each remaining choice. If that also ties, use the original recorded draw, called the lot order. Editing scores leaves that order unchanged. In [Breakfast](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=breakfast), Toast and Eggs split their matchup 1–1 with one equal score. Neither received a 5. Toast comes first in the draw and Waffles beats Toast 3–0.

[Try a two-ballot Lunch tie](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=lunch&example=tie). The ballots give Pizza, Tacos and Soup 5, 4, 0 and 4, 5, 3. Pizza and Tacos each get 9 stars, one runoff vote and one five-star rating. Pizza wins by lot. Lower Pizza’s second score to 3. The votes still tie 1–1, and Tacos wins on total stars, 9–8.

[Replay the 16-ballot Snacks example](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=snacks&example=tie). Popcorn has 54 stars. Pretzels and Chips each have 37. Six ballots prefer each and four score them equally. Ballot 7 gives both choices 5 stars. Ballots 9 and 15 also give Chips 5. Chips takes the second spot with three five-star ratings to one, then Popcorn wins 11–5. Reset returns to the original lesson in either replay.

[Replay the Puzzle draw](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=empty&example=tie). Chocolate and Vanilla tie 1–1 with 8 stars and one five-star rating each. The draw lists Mint, Chocolate, Vanilla in that order. Mint has 2 stars and misses the runoff. The report highlights the order among the tied choices alone. Choose **Chocolate wins by lot** to see the complete draw and each step. Lower Chocolate’s second score to 2 and Vanilla wins on total stars, 8–7.

**Try a different draw.** The replays above open in the earlier Lab. Open **Tiebreak settings** below the [Puzzle ballots](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=empty&example=tie). Under **Second**, choose Vanilla. The Lab swaps Vanilla and Chocolate in the draw. Vanilla now wins with the same two ballots, the same 8–8 star totals and the same 1–1 runoff. **Undo** reverses the swap. **Restore scenario settings** keeps any scores you edited.

**Where the order comes from.** Each lesson starts with the [example’s saved draw](https://github.com/masiarek/star-voting-library/tree/fdab10fc27c9def04d622d36af7821732a3c9d35/01_STAR/02_Examples/voting_lab/cases). With no draw, the [Python Library’s practice fallback](https://github.com/masiarek/star-voting-library/blob/3f361de18fe4112aafca9dee282575c9eb4afca6/STARVote_LH_tabulation_engine/starvote_larry_hastings.py#L134-L159) uses the leftmost tied choice on the ballot. The Lab labels that option **Use ballot column order**. It performs no random draw. **Stop at an unresolved tie** lets you try the [draft stop rule](../QUESTIONS.md#q-03). BetterVoting applies its own [tie rules](https://docs.bettervoting.com/help/ties.html).

The [Rust counter](https://github.com/masiarek/star-secure-spec/blob/main/phase1/src/bin/tally/mod.rs) reads the [election settings](#election-settings) and reports which step decided each tie. The [verifier](https://github.com/masiarek/star-secure-spec/blob/main/phase1/src/bin/verify.rs) recomputes both rounds separately. Neither program can show that a supplied order came from a fair draw. A real election’s tie rule remains open for review.

### Reading the reports

In [Ice cream](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=surprise), Chocolate leads Vanilla 18–15 in stars. Three voters prefer Vanilla to Chocolate and two prefer Chocolate, so Vanilla wins. That is a **runoff reversal**. The Lab explains it only when a lower scorer wins. **Step by step** also lists other methods that would elect somebody else, when the estimates give a clear result. For example, treating 3 or more stars as approval gives Chocolate four approvals and Vanilla three. Real approval ballots let voters check boxes directly.

The text report is the main view, with the ballots on its left and the bars and pie on its right. Change a score and all three update. The winner and the reason stand above the report. It is the count of **Step by step**, with the same headings, sentences, colors and badges, and shorter rows so that they fit. In a tie each step has its rule, a row for each choice, and a sentence that says whether the tie is broken. The tables for checking are only in Step by step. The **Total** row under the ballots adds each column.

**Follow one voter.** Each practice ballot has an invented name. Click a name, or press B, to open the ballot of the voter you’re on. B hides it again. The finalist who gets that voter’s runoff vote has a yellow outline. Press Escape to close it. Remove a ballot with ×.

**Enter your own scores.** Type 0 to 5 in the grid and the cursor moves on, or right-click a box to pick the stars from a list. A blank counts as 0, and a row with no scores isn’t counted. You can paste rows from Google Sheets, Excel or one of the Lab’s reports, with or without a heading row and a column of names. A dash is a blank. One bad score stops the whole paste and the Lab names it. **Copy scores** gives you the same table back.

**When RCV-IRV picks someone else.** A short note above the report says who RCV-IRV would pick from the same order of choices. It appears only when that is not the STAR winner and one choice beats every other one on one. That choice is the Condorcet winner, and the Schulze method always picks it too. The note gives the count, such as 6 to 2, and names that choice whichever method picked it. It leaves the judgment to the reader. If two choices tie for last place, RCV-IRV counts here only when every order of dropping them gives the same winner.

**Make a runoff surprise.** Press **W** for a small election where the choice with the most stars loses the runoff. Each press makes another one, with three or five voters, no ties, and a winner who beats every other choice one on one. It opens in the [blank grid](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=blank), so the other scenarios keep their ballots, and Undo brings back what was in the grid. If you typed your own choices there, it uses them. To keep one, copy its link.

**Use the keys, or click them.** **How to play** lists every key. Press one there or click it, and the list closes and does what the key does. A key that changed nothing says why in a yellow notice. E, for example, has nothing to take out when no ballot shows Equal Support. S starts over with the starting ballots, like **Reset**, and Undo brings yours back.

**Set the number of choices.** The cursor starts in the first box of the blank grid, so you can type scores at once. Press Esc to leave the grid. A new grid starts with 6 flavors, and three of them are chocolate: Dark, Rocky, Fudge, Vanilla, Mint and Berry. Saved links that name Strawberry still use Strawberry. Your group can see whether the chocolates split the vote. Use **Choices** in the top bar for 2 to 10, or press Shift and a number (0 for 10). A link can set it too, as in [`play.html?scenario=blank&choices=8`](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=blank&choices=8). Scores stay when you change the number. If you take a flavor away, **Undo** brings it back with its scores. From seven choices up, the ballots get the full width and the reports sit side by side below them.

**Use your own names.** In the blank grid, click a choice in the heading and type a name of up to 24 characters. Tab or Enter goes to the next one. An emptied name goes back to a flavor. The address keeps your names after its #, so a bookmark or a shared link opens the same grid without the scores. You can still change the number in the address. You can also paste a table with your own heading row into an empty grid. The names and the number of choices come from the heading.

**Add random ballot** picks a whole number from 0 to 5 for each choice and draws again if the count would need a tiebreak. A ballot can give several choices the same score, even all zeros. When the two finalists get the same score, the ballot shows Equal Support. The Lab counts the row immediately. Edit any score or choose **Undo** to remove the new row.

**Save your election, or send it to somebody.** Once you change a ballot, **Copy link** appears in the yellow box. The L key copies the link too. The link opens the Lab with your ballots, choices and voters, for example [Fruit with other scores](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=fruit#rows=543.354.435&choice=Apple&choice=Mango&choice=Pear&draw=2.0.1). It also keeps what you see: a report or graph you hid with T or G stays hidden, and an open ballot stays open. Whoever opens it gets their own copy to change, and yours stays as it was. The page address is the same link, so a bookmark or a reload keeps your ballots, and **Reset** brings the example back. If you pasted voters’ names, they are in the link as well. The ballots follow the # in it, and a browser doesn’t send that part to the website. On a phone the link opens the earlier Lab, which has the ballots but not the voters’ names.

**[Step by step](https://masiarek.github.io/star-secure-spec/phase1/report-style.html#title=Five+friends&rows=520.521.152.415.250&choice=Chocolate&choice=Vanilla&choice=Mint&draw=2.1.0)**, or F, counts the ballots on your screen, edits included, on a page of its own. It opens with the winner and the reason. **Small signs beside the link** give a reason to open it. **≠** means another method would elect somebody else. **IRV +** means RCV-IRV’s different winner beats every other choice one on one, and **IRV −** means STAR’s winner does. If no choice beats all the others, or a ballot gives its top choices the same score and leaves RCV-IRV without an order, there may be no IRV sign. A sign opens the report at its part about other methods. The ballot table has every voter’s scores and runoff vote, and the totals. Then every step of the count has its own heading, its rule and a row for each choice. A tie says whose rule breaks it, and the first draw prints the whole order. Gold marks the winner and purple the other finalist, in the ballot table, in each round and in the preference matrix. The names keep the colors of their choices. A **Finalist (Advances)** or **Winner** badge stands on the row where the count decides, so tied choices get none before their tie is broken, and a ✓ follows the sentence that settles the scoring round. The badges are only on the page. **Copy** and a selection leave them out, so a copied ballot table still pastes into the Lab. After the winner come the tables for checking the count. Above the **preference matrix**, three lines read one cell in words, first the runoff’s. Choose any other cell to read that one, or move with the arrow keys. A cell is bold on the page if the row’s choice wins that matchup. The **score distribution** counts how many ballots gave each score. **Divergence from STAR** follows only if another method would elect somebody else. The links under the tables open BetterVoting’s result, the Library’s count and, for the ice cream ties, the Library’s explanation of that tie. A link that compares the Library’s rules with BetterVoting’s joins them only if the two counts differ.

The report ends with **Link to this report**, the page’s whole address. It holds the ballots, the choices and the draw order, so anybody who gets a copy or a printed page can open the same count. **Copy** takes the whole text, with the address. **Download .yaml** saves the same count as a data file, with the counts of every other method too.

**Is this the better winner?** In eight scenarios a line under the result links to the Library’s commentary: who should win, and why. For example, [Love or hate](https://masiarek.github.io/star-secure-spec/phase1/report-style.html#title=Love+or+hate+%C2%B7+Majority+favorite&rows=543.542.543.543.543.054.054.053.054&choice=Chocolate&choice=Vanilla&choice=Mint&draw=0.1.2&bv=2gv4by) opens with one. A commentary is about one set of ballots, so the line goes away when you change a score. **More voting methods examples**, near the end, links to four elections on BetterVoting where several methods count the same voters and elect different winners.

The Lab had a second report, the Full report, with the same count in other words. On 31 December 2026 its ballot table, other methods, links and data file moved into Step by step, and its earlier links open the same ballots there. The layout follows the Library’s version of Larry Hastings’ starvote, and ties follow the Library’s rule.

In both the Lab’s text report and Step by step, a small **learn more** beside the title of each round opens the Library’s page about it. [The Scoring Round](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Scoring_Round.html#what-the-round-does) has the three steps and an example. [The Automatic Runoff](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff.html#first-the-whole-idea-on-one-ballot) takes one ballot through both rounds, says what equal scores do, and links to Levels 4 and 5. When three or more choices tie for too few places, the line about BetterVoting’s different rule has the same small link, to [Three Flavors Tie: Which Rule Decides?](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/three_way_tie_rules.html).

The first part of the YAML file follows the Library’s [shared election format](https://masiarek.github.io/star-voting-library/07_Concepts/tabulation_engines/shared_election_format/), so other tools can open it. `lab_report` holds the Lab’s own results. A blank stays a blank there, as `-`. The ballots travel in the part of the link after #, which the browser doesn’t send to the website.

**More → This example** appears only when the ballots match the starting example. For instance, change Chips from 1 to 0 on the first Snacks ballot. Popcorn still wins 4–0, but the Library’s count gives Chips 3 stars and yours gives it 2. Restore the score by hand, choose **Undo** or use **Reset** to bring the original example back.

| Choose | What you can inspect |
|---|---|
| **[Text report](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=snacks)** | Follow the live count through the finalists, the runoff, any tie steps and the winner. |
| **[Bars](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=dessert)** | Compare the star totals in the bars and the runoff votes in the pie. The text beside them has the same counts. |
| **[Compare voting methods](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=chocolate#compare)** | Count your current ballots with STAR, Ranked Robin and RCV-IRV. Open **See the matchups** for every pair and **Other counts** for Plurality, Score and Approval. |
| **BetterVoting results ↗** | Check the starting ballots in a closed election. BetterVoting applies its own tie rules. |
| **[STAR Library count ↗](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/cases/cases_pages/bv2298_xwr4m3_lab_snacks.html#what-the-engine-says)** | The Library’s version of Larry Hastings’ `starvote` counts the starting ballots. Check its scoring round, runoff and preference matrix. Puzzle links to the [three-ballot worked example](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/cases/cases_pages/bakery_worked_example.html#what-the-engine-says). |

**Stars and votes.** A ballot can give each choice up to 5 stars. [Lunch](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=lunch) starts with three ballots, so each choice can earn up to 15 stars. Add up a column of scores to check its total. In the runoff, each ballot gives one vote to the finalist it scored higher. Both scores count toward the star totals. Matching scores show equal support in the runoff.

**Try a live edit.** Snacks starts with four ballots favoring Popcorn. Three votes are enough to win. On the first ballot change Popcorn from 5 to 0. Pretzels now has 10 stars to Popcorn’s 9, yet Popcorn wins the runoff 3–1. Compare the text with the bars, then choose **Undo**.

**Reading the pie.** It counts every ballot. A ballot that gives both finalists the same score is **Equal Support**, with its own gray slice. **Only the 5 with a preference**, or E, takes that slice out, and the bigger slice is then a majority of the rest. The votes stay the same, and **Why two percentages?** beside the button explains both pies. In [Dessert](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=dessert), two of three ballots give both finalists 5. The pie shows Pie with 1 vote, 33.3% of all three ballots, and Equal Support with 66.7%. Without Equal Support, Pie wins 1–0 with 100% of the one expressed preference. The text report always gives the percentages of the ballots with a preference. If every ballot scores the finalists equally, the preference shares and majority are unavailable. If two finalists cannot be chosen, there is no runoff.

Under **See the matchups**, **Vanilla beats Chocolate 3–2** means three ballots scored Vanilla higher and two scored Chocolate higher. Equal scores are listed separately. A **Condorcet winner** beats every other candidate one-on-one. Only the two STAR finalists decide the runoff. [Compare the methods on Dessert](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=dessert#compare).

**What runs where?** Rust counts both rounds, including tiebreaks, in your browser. The page uses the scores to explain the steps Rust reports. The browser also calculates the method comparisons. These include Approval (3–5 stars) and Plurality (choose the unique highest score, with all-zero rows abstaining). Tied favorites leave the single choice unknown.

Thank you to Larry Hastings for creating [starvote](https://github.com/larryhastings/starvote). Its round-by-round output inspired the Lab’s live text report. The **STAR Library count** link opens the [Library’s adaptation](https://github.com/masiarek/star-voting-library/blob/fdab10fc27c9def04d622d36af7821732a3c9d35/STARVote_LH_tabulation_engine/FORK_NOTES.md), which adds its own tables and formatting.

The [STAR Voting Library’s tabulated cases](https://github.com/masiarek/star-voting-library/tree/b613fe3b8b9ac40ca82a7290f918a962031ad1e9/01_STAR/02_Examples/cases/cases_tabulated) inspired the reports, especially [the example with three different winners](https://github.com/masiarek/star-voting-library/blob/b613fe3b8b9ac40ca82a7290f918a962031ad1e9/01_STAR/02_Examples/cases/cases_tabulated/three_winners_cw_score_runoff_tabulated.txt). The [Python comparison](https://github.com/masiarek/star-voting-library/blob/b613fe3b8b9ac40ca82a7290f918a962031ad1e9/STARVote_LH_tabulation_engine/starvote_larry_hastings.py#L2922) also explores ranked methods and uses candidate priority for some ties.

The menu offers 25 scenarios and a blank grid, with three to seven choices and up to 100 synthetic cast rows. The blank grid takes 2 to 10 choices. The Ice cream example omits the two uncounted attempts from the CLI exercise. Each new row counts immediately, even with all zeroes. Use the CLI for full records and independent verification.

To rebuild the published asset from this directory, run `rustup target add --toolchain stable wasm32-unknown-unknown` and `sh web/build.sh`. Commit the refreshed `web/counter.wasm` with any counter changes. After producing `target/result.json` below, run `node web/check.mjs`. To preview, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local lab](http://127.0.0.1:8000/play.html).

## Play with the count

Run `cargo run --locked --bin play` from the `phase1` directory. On macOS you can also double-click `play.command` in a local checkout with Cargo installed. The launcher uses the phase1 directory for relative paths.

Start with the five cast ballots from the example. Enter one line at a time.

```text
list
0 5 0
0 5 0
undo
demo
```

The CLI uses A for Vanilla, B for Chocolate and C for Mint in the built-in example. Each added ballot prefers B to A. The first ties the runoff 3–3. B wins on total stars, 23–15. The second puts B ahead 4–3. Undo returns to the 3–3 runoff decided on stars. The list explains which finalist each cast ballot favors and labels excluded attempts.

Try your own contest. Each row needs one score per candidate, in the order shown. New ballots receive IDs such as P1.

```text
new Vanilla Chocolate Mint
5 4 0
0 5 1
edit P1 5 0 0
state P2 challenged
list
undo
remove P2
save practice.json
quit
```

Use **help** to see all commands. **undo** reverses the last successful change, including a load or reset. Quitting discards unsaved edits. Save creates a new file and refuses to overwrite an existing path. To resume, use `load practice.json` or start with `cargo run --locked --bin play -- practice.json`. A saved record works with the batch counter below. It contains no independent evidence.

## Election settings

New practice elections use the [STAR tie rules](#how-the-lab-breaks-ties). Set a draw before entering scores. Read the names from first drawn to last. The Lab and command line keep ballot columns in their original order.

```text
new Chocolate Vanilla Mint
ties star Mint Vanilla Chocolate
5 3 1
3 5 1
```

Vanilla wins by lot. Mint comes first in the draw but misses the runoff with 2 stars. Vanilla precedes Chocolate among the two tied finalists. [Download this practice record](examples/draw.json) and run `target/debug/count examples/draw.json` to see the same result.

| Before entering a ballot | Value of `setup.tie_policy` in the saved record | Effect |
|---|---|---|
| `ties star` (new election default) | `{"rule":"STAR"}` | Apply STAR. If all other tests tie, use ballot column order. |
| `ties star Mint Vanilla Chocolate` | `{"rule":"STAR","lot_order":["Mint","Vanilla","Chocolate"]}` | Use the supplied draw as the last step in either round. |
| `ties stop` | `{"rule":"STOP"}` | Stop at a tie across the finalist cutoff or in the runoff. |

The list must include every candidate ID exactly once, even if only two tie. An empty, partial or repeated list or an unknown name fails validation. The command line checks these settings before accepting a change. The browser lets you compare alternate settings on a copy of the same practice scores.

Records saved before this option existed omit `tie_policy`. They retain the [original stop rule](../FSD.md#fr-04-6), including the ten published examples. Opening an existing record never adds a draw or changes its rule.

## Try a count and a challenge

From the repository root, use Rust stable with Cargo. Run the following in one shell.

```sh
cd phase1
cargo build --locked
target/debug/count examples/record.json > target/result.json
cat target/result.json
target/debug/verify examples/record.json target/result.json examples/evidence.json
```

Chocolate has 18 points and Vanilla has 15. Mint has 6. The finalists appear in score order, so preferences `[2,3,0]` mean two prefer Chocolate, three prefer Vanilla and nobody gives them equal scores. Vanilla wins. Only the five CAST attempts count. One challenged and one abandoned attempt remain visible in the report.

Try two failures. Each verifier command below should exit with code 1. Run them separately if your shell stops on a failed command.

```sh
target/debug/verify examples/record.json target/result.json
sed 's/"winner":"A"/"winner":"B"/' target/result.json > target/changed.json
target/debug/verify examples/record.json target/changed.json examples/evidence.json
```

The first review lacks evidence and returns INCOMPLETE. The second detects the altered winner and returns REJECTED. The sample [expected report](examples/report.json) is available for comparison.

## Working file contract, version 1

Use the [JSON Schema](schema.json) for the shape of each file. This experimental version is selected by the program revision. Keep the files and programs from the same revision together. Each file is limited to 4 MiB. Use regular files and integer literals for all numeric fields. JSON Schema considers 1.0 an integer. Both the format checker and Rust enforce the stricter spelling 1 before evaluating the scores. Scores outside the signed 64-bit input representation fail parsing. Representable integers outside 0–5 give SCORE_RANGE. Duplicate keys and unknown fields fail input validation.

- **Record.** Supply one immutable setup with an election ID, ordered candidate IDs and the [tie policy](#election-settings) for new records. Every attempt has a unique ID, state and one explicit score per candidate in setup order. IDs use 1–64 ASCII letters, digits, underscores or hyphens. Counts, ID uniqueness and score lengths are checked in Rust. An empty array of attempts is allowed.
- **Report.** The setup travels with the count. Totals follow setup order. Exactly two tied leaders advance in setup order. Finalists and preferences are null when there is no runoff. The winner is null when the stop rule leaves a tie open or no ballots were cast. A resolved tie adds `scoring_tiebreak` or `runoff_tiebreak`, or both. Each field names the decisive step. `HEAD_TO_HEAD` counts matchups won and `TOTAL_STARS` compares star totals. Either round may reach `FIVE_STAR_RATINGS`, `LOT_ORDER` or `COLUMN_ORDER`.
- **Evidence.** The teaching fixture wraps a second record in `observed`. It models an outside observer with the same setup and all attempt IDs, dispositions and scores. Compare by ID regardless of row order. Never use this plaintext exercise as an operational witness protocol. The example repeats the synthetic inputs to illustrate agreement. Neither program establishes where the observations came from.
- **Review.** Compare the entire report with a fresh count. The verifier checks the supplied record against the observations separately. A different setup (including a different draw), a witnessed attempt absent from the record or a conflicting row gives SETUP_MISMATCH, OMITTED_ATTEMPT or CONTRADICTORY_ATTEMPT. Include REPORT_MISMATCH for any count report difference and MISSING_EVIDENCE for an absent evidence argument or unwitnessed row. List all applicable reason codes alphabetically, once each. Contradictions take precedence. Paper is NOT_APPLICABLE. VERIFIED means agreement on these synthetic inputs only.
- **Exit codes.** Zero means a successful count or VERIFIED. One means INCOMPLETE or REJECTED. Two means a usage, file or input error with no result. Omit the optional argument to model missing evidence. An explicitly supplied unreadable file is an input error. Invalid IDs, duplicate IDs, out-of-range scores, wrong lengths and size limits fail before counting. Structurally readable but false report values are checked by recomputation.

## Reproduce the checks

```sh
cargo fmt --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
```

The [integration tests](https://github.com/masiarek/star-secure-spec/blob/main/phase1/tests/reference.rs) execute both binaries on the existing synthetic catalogue and boundary cases. The [cross-check](https://github.com/masiarek/star-secure-spec/blob/main/phase1/tests/differential.rs) compares the counter with a separately written model of the tie ladder on 5000 synthetic elections built to tie often. The verifier must accept every fifth report. The schema check also requires Python and the test-only jsonschema package. After running the count and successful verification above, save the verifier output to `target/review.json`. Then use `uv run --no-project --with jsonschema==4.25.1 check_schema.py` or follow the [CI workflow](https://github.com/masiarek/star-secure-spec/blob/main/.github/workflows/spec.yml).

## Trace from a module to a requirement

The [Gate 1 scope](../GATES.md#gate-1) covers only these plaintext portions. Each test name below refers to the Rust integration suite. Follow the [test definitions](../TESTS.md) for the complete checks, including later work.

| Rust module | Draft requirements exercised | Integration tests and source cases |
|---|---|---|
| `src/lib.rs` | FR-02.2, FR-03.1, FR-03.6, SEC-016 input shape | explicit_zero_and_invalid_inputs, strict_input_contract and boundaries · FT-30 and FT-09 |
| `src/bin/count.rs`, `src/bin/play.rs` and `src/bin/tally/mod.rs` | FR-04.2 through FR-04.11, arithmetic of SEC-003 | published_counts, boundaries, explicit_zero_and_invalid_inputs and the play integration suite · FT-09, FT-11, FT-12, FT-21 and FT-30 |
| `src/bin/verify.rs` recount | FR-04.2 through FR-04.11, FR-05.1, SEC-003 and SEC-016 report checks | published_counts, changed_reports and walkthrough_and_wire_shape · AT-03, AT-03a, AT-03b, AT-03c and FT-21 |
| `src/bin/verify.rs` evidence comparison | FR-05.2 through FR-05.4 and SEC-018 simulation | independent_dispositions_and_precedence and strict_input_contract · FT-14 and AT-18 |

The test `same_score_distributions_different_runoffs` combines [FT-12](../TESTS.md#ft-12) and [FT-21](../TESTS.md#ft-21). [Rearrange B’s scores](../RUNOFF.md#same-distributions) to get a win for B, a win for A and a tied runoff under STOP. The verifier must reject the first report for either of the other two groups.

The additional practice cases `explicit_stop_and_star`, `recorded_draw_is_part_of_the_setup`, `reject_invalid_setup_even_without_a_tie`, `only_tied_candidates_compete_for_remaining_places`, `head_to_head_repeats_among_the_candidates_still_tied` and `a_drawn_matchup_is_not_a_loss` explore [Q-03](../QUESTIONS.md#q-03). The decision on FT-12 remains open.

The two programs share the input types, parser and validation. A second reviewer should check for mistakes common to both. Real acceptance evidence, cryptographic verification and paper comparisons remain outside these tests.
