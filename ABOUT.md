# About STAR Secure

Can a voter check that their ballot counted while keeping their choices private? STAR Secure explores that question for one-seat [STAR Voting](METHODS.md#styles). Voters score each choice from 0 to 5. The two highest totals advance. Each ballot backs the finalist it scored higher, with equal scores helping neither.

**Today’s prototype uses invented ballots with every score visible.** Anyone can repeat the arithmetic. Ballot secrecy, voter eligibility and the authenticity of the records remain open research questions.

<div class="audiences" markdown="0">
<section>
<span>The project</span>
<h3>What can I try?</h3>
<p><a href="https://masiarek.github.io/star-secure-spec/phase1/play.html">Score a practice ballot</a> and watch the runoff change. Use fictional choices only.</p>
<p><a href="testing/BPML.md#election-steps">Follow a club election in five steps</a> from the first draft to the publication decision.</p>
<p><a href="testing/BPML.md#first-visit">Explore sign-up and sign-in</a> and see why an account alone cannot authorize closing a vote.</p>
<a href="requirements/PROBLEM.md">Read the project goals →</a>
</section>
<section>
<span>Transparency</span>
<h3>What can I verify?</h3>
<p><a href="#polling-place">Compare five familiar polling place checks</a> with the practice count.</p>
<p><a href="SCENARIOS.md">Try the five-ballot puzzle.</a> Can the arithmetic be right when the wrong ballots were counted?</p>
<p><a href="phase1/README.md#try-a-count-and-a-challenge">Repeat a count and challenge a report</a> with the local verifier.</p>
<p><a href="https://github.com/masiarek/star-secure-spec/tree/main/phase1">Inspect the source</a> and <a href="https://github.com/masiarek/star-secure-spec/pulls?q=is%3Apr+is%3Amerged">review changes</a>.</p>
<a href="SECURITY-ASSURANCE.md">Read the nine open security questions →</a>
</section>
</div>

<a id="polling-place"></a>
## What can I check for myself?

Imagine you’re watching Oak Club count its votes. Which checks could you repeat at home? In this STAR Secure exercise, you can inspect all seven ballot attempts. The scores are invented and visible to everyone.

| At a polling place | What can I check in STAR Secure today? |
|---|---|
| **Voting booth** · Who can see my choices? | Anyone can read the sample scores. [Keeping real votes secret](SECURITY-ASSURANCE.md#secret-ballot) is still a research question. |
| **Ballot box** · Which ballots went in? | In the [ice cream record](data/RESULTS.md#base), five ballots say **Cast**. One was challenged for inspection and one abandoned. Those two stay out of the count. |
| **Check-in list** · Could someone vote twice? | The labels identify ballot attempts. They cannot tell us whether five different eligible people voted. [Eligibility checks](FSD.md#sec-001) are proposed. |
| **Public count** · Can I repeat the result? | Add the stars, then compare the two finalists on each cast ballot. Chocolate leads 18–15 in stars. Vanilla wins the runoff 3–2. [Try the count](phase1/play.html?scenario=surprise). |
| **Seal on the box** · Did the record change? | [Swap the labels on K92 and B17](data/RESULTS.md#disposition_swap). There are still five cast ballots, but now Chocolate wins 3–2. An independent copy of the original labels exposes the change. |

**Why a recount alone can miss a switch.** Both versions add up. The [practice verifier](phase1/README.md#try-a-count-and-a-challenge) can compare a report with separately supplied sample evidence. Establishing that a real record is genuine and complete would need [independent evidence](FSD.md#sec-018). A real election would also need a separate certification decision.

Thank you to the Condorcet.Vote team for the [polling place illustration](https://condorcet.vote/en#garanties) that inspired this comparison.

## What does the public record establish?

The [requirements](FSD.md#scope) describe what the proposed system should do. The [test map](traceability/RTM.md) connects requirements to planned checks. Passing a documentation check tells us that references line up. It cannot establish that a system is secure.

The [encrypted tally design](HE.md) describes future work. The prototype issues no signed election records and has no production signing keys to verify. No security audit, certification or deployment approval is claimed. See the [decisions still required](GATES.md#gate-1) and [related projects](RELATED.md#open-source).
