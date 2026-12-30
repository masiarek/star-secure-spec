# STAR Secure · Election specification library

**[What does “secure” mean in voting?](requirements/SECURE.md)** · Can you check the winner and still keep your vote secret?

**[Try a practice ballot →](https://masiarek.github.io/star-secure-spec/practice.html)** · No account or invitation needed.

**[Walk through an administrator’s first election →](QUESTIONS.md#try-setup)** · Read a worked example without signing up.

**[How an election works →](testing/BPML.md)** · Follow a club’s vote from the first draft to independent review.

[About STAR Secure and how to check the work](ABOUT.md) · [Find a topic, decision or test](PROJECT_MAP.md)

[What problem are we solving?](requirements/PROBLEM.md)

**[Nine security questions](SECURITY-ASSURANCE.md)** · What can an independent observer actually establish?

**Research draft 0.3 · Unsuitable for real elections.**
The [scope](FSD.md#scope) prioritizes remote electronic voting. A separate supervised profile adds voter-verifiable paper.

This collection includes requirements, scenarios, [synthetic inputs](GLOSSARY.md#synthetic-inputs) (example data created for testing) and documentation checks.
A [practice counter and verifier](phase1/README.md) work with invented ballots. No election service, approved cryptographic suite or election certification is provided.

<a id="audiences"></a>
## Who is this for?

Pick a question you might face in your community. Each example uses invented ballots or a hypothetical scenario.

<div class="audiences" markdown="0">
<section>
<span>Current exercise</span>
<h3>Students and teachers</h3>
<p>Can every receipt match while the tally counts the wrong ballots?</p>
<a href="SCENARIOS.md">Solve the five-ballot puzzle →</a>
</section>
<section>
<span>Future policy</span>
<h3>Homeowners and co-ops</h3>
<p>Ten members are eligible. Seven score candidates and two abstain. Did the group meet quorum?</p>
<a href="ROADMAP.md#abstention-quorum">Compare two quorum rules →</a>
</section>
<section>
<span>Planned extension</span>
<h3>Clubs and associations</h3>
<p>A board has two vacancies. Can the third-highest scorer win a seat?</p>
<a href="ROADMAP.md#bloc">Follow both seats in Bloc STAR →</a>
</section>
<section>
<span>Open research</span>
<h3>Election observers</h3>
<p>A voter sees one score and the device records another. What could reveal the error?</p>
<a href="SECURITY-ASSURANCE.md">Explore nine security questions →</a>
</section>
<section>
<span>Future policy</span>
<h3>Community organizers</h3>
<p>Can a new officer take over an election without using the previous officer’s account?</p>
<a href="QUESTIONS.md#q-36">Review the handover exercise →</a>
</section>
<section>
<span>Open research</span>
<h3>Developers and reviewers</h3>
<p>How can a verifier check the runoff while individual scores stay encrypted?</p>
<a href="RUNOFF.md">Trace the encrypted runoff →</a>
</section>
</div>

## Try two STAR ballot puzzles

<div class="audiences" markdown="0">
<section>
<span>Voting styles</span>
<h3>One star or four for a backup?</h3>
<p>You give Carmen 5 stars and Blake 0. If Ella faces Blake in the runoff, does it matter whether you gave Ella 1 star or 4?</p>
<a href="METHODS.md#styles">Compare three ballots →</a>
</section>
<section>
<span>Equal weight</span>
<h3>Can two ballots cancel out?</h3>
<p>You give Abby 2 stars. A friend gives her 3. Can your friend balance every score you give and every runoff preference too?</p>
<a href="METHODS.md#opposites">Check six candidates by hand →</a>
</section>
</div>

## Explore the specification

[Roadmap · Single-winner STAR first, then Bloc STAR](ROADMAP.md#bloc) · [Future methods · Proportional STAR and Ranked Robin](ROADMAP.md#future-methods)

[Start with Plurality and Approval · Compare reports for six methods](METHODS.md)

**[Open STAR Voting Lab in your browser](https://masiarek.github.io/star-secure-spec/phase1/play.html)** · **[Run the Phase 1 Rust prototype](phase1/README.md)** — [Open the project map and readiness review](PROCESS.md) · [Trace a requirement to its tests](traceability/RTM.md) · [Learn the method in Requirements Lab](https://masiarek.github.io/requirements-guide/)

[Learn the automatic runoff](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff.html) · [Seven runoff checks](testing/BPML.md#runoff-checks)

[How does the encrypted runoff work?](RUNOFF.md) · [Join the Q-21 review](QUESTIONS.md#q-21)

## Start with a puzzle

Five ballots were cast.
The tally uses five records.
Every receipt matches.
Can the tally still be wrong?

[Try the substitution scenario](SCENARIOS.md) before reading [the expected results](data/RESULTS.md).
Then inspect [SEC-003](FSD.md#sec-003) to see what an independent verifier must establish, and question 4 of the scenario to see what it cannot.

| Review question | Read |
|---|---|
| What must the system do? | [Functional specification](FSD.md) |
| Whom must we trust? | [Threat model](THREAT-MODEL.md) |
| What can we add while encrypted? | [Homomorphic tally specification](HE.md) |
| How does ElectionGuard 2.1.0 apply? | [Verification references and illustrated results](ELECTIONGUARD.md) |
| What would disprove each claim? | [Acceptance tests](TESTS.md) |
| What is still undecided? | [Open questions and challenged assumptions](QUESTIONS.md) |
| What do the words mean? | [Glossary](GLOSSARY.md) |
| Which inputs are shared across tests? | [Master data](data/master.json) · [Synthetic ballots](data/ballots.csv) (invented voting preferences) · [Data dictionary](data/README.md) |

For hands-on arithmetic, visit [STAR Toy](https://masiarek.github.io/star-toy/).
Its small numbers, simulated checks and visible secrets are teaching aids.
This library requires independent evidence for each security claim.

## Review policy

- Keep IDs stable. Number new parts of a requirement as sub-IDs, such as FR-04.12.
- Update the requirement, test and affected data together.
- Document changes to expected outcomes and request an independent recount.
- Record every undecided point in [the open questions](QUESTIONS.md) with a stable Q ID. When it is decided, move the answer into the requirement.
- Write one sentence per line in prose, so that a review comment can point at one sentence.
- Use the terms in [the glossary](GLOSSARY.md).
- Use invented data only. Never submit voter records, operational credentials, secret keys or live election logs.

[How big is a 61-candidate encrypted ballot? Try the BV2181 calculator.](CAPACITY.md)

## Compare STAR voting examples

[Related voting projects](RELATED.md) covers BetterVoting, Helios and the difference between an election, a contest and a counting round.

[STAR Voting Education and Test-Case Library](https://masiarek.github.io/star-voting-library/) · [BetterVoting case mapping](testing/BPML.md#bettervoting-test-catalogue)

[STAR voting test library](https://github.com/masiarek/star-voting-library) · [STAR voting rules](https://www.starvoting.org/star) · [BetterVoting](https://bettervoting.com/)

Check the tie policy first. Compare the same ballots under each rule and explain any disagreement before changing an expected result.

## Reading

- [STAR Voting](https://www.starvoting.org/star) for the two-round voting rule, and [BetterVoting's tie-breaker page](https://docs.bettervoting.com/help/ties.html) for the published tie protocol.
- [STAR-Vote](https://www.usenix.org/jets/issues/0101/bell), the closest prior art: an in-person design with paper, cast or challenge, a homomorphic tally and risk-limiting audits.
- [ElectionGuard specifications](https://electionguard.vote/spec/) and the [ElectionGuard 2.0 release notes](https://github.com/Election-Tech-Initiative/electionguard/releases/tag/v2.0) for comparison with published cryptographic election protocols.
- [SHANGRLA](https://arxiv.org/abs/1911.10035) for risk-limiting audits of scoring rules and STAR-Voting.
- [US Election Assistance Commission voting system guidelines](https://www.eac.gov/voting-equipment/voluntary-voting-system-guidelines) for broader assurance questions.

These are references.
No endorsement, compatibility or compliance is claimed.

## Licence

Free to use, change and republish under the [MIT licence](https://github.com/masiarek/star-secure-spec/blob/main/LICENSE). Code from other projects keeps its own notices, listed in [third-party notices](https://github.com/masiarek/star-secure-spec/blob/main/THIRD_PARTY_NOTICES.md).
