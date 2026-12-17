# About STAR Secure

Can a voter check that their ballot counted while keeping their choices private? STAR Secure explores that question for one-seat [STAR Voting](METHODS.md#styles). Voters score each choice from 0 to 5. The two highest totals advance. Each ballot backs the finalist it scored higher, with equal scores helping neither.

**Today’s prototype uses invented ballots with every score visible.** Anyone can repeat the arithmetic. Ballot secrecy, voter eligibility and the authenticity of the records remain open research questions.

<div class="audiences" markdown="0">
<section>
<span>The project</span>
<h3>What can I try?</h3>
<p><a href="https://masiarek.github.io/star-secure-spec/phase1/play.html">Score a practice ballot</a> and watch the runoff change. Use fictional choices only.</p>
<p><a href="testing/BPML.md#election-steps">Follow a club election in five steps</a> from the first draft to the publication decision.</p>
<p><a href="QUESTIONS.md#organizer-sign-in">Explore organizer sign-in</a> and see why an account alone cannot authorize closing a vote.</p>
<a href="requirements/PROBLEM.md">Read the project goals →</a>
</section>
<section>
<span>Transparency</span>
<h3>What can I verify?</h3>
<p><a href="SCENARIOS.md">Try the five-ballot puzzle.</a> Can the arithmetic be right when the wrong ballots were counted?</p>
<p><a href="phase1/README.md#try-a-count-and-a-challenge">Repeat a count and challenge a report</a> with the local verifier.</p>
<p><a href="https://github.com/masiarek/star-secure-spec/tree/main/phase1">Inspect the source</a> and <a href="https://github.com/masiarek/star-secure-spec/pulls?q=is%3Apr+is%3Amerged">review changes</a>.</p>
<a href="SECURITY-ASSURANCE.md">Read the nine open security questions →</a>
</section>
</div>

## What does the public record establish?

The [requirements](FSD.md#scope) describe what the proposed system should do. The [test map](traceability/RTM.md) connects requirements to planned checks. Passing a documentation check tells us that references line up. It cannot establish that a system is secure.

The [encrypted tally design](HE.md) describes future work. The prototype issues no signed election records and has no production signing keys to verify. No security audit, certification or deployment approval is claimed. See the [decisions still required](GATES.md#gate-1) and [related projects](RELATED.md#open-source).
