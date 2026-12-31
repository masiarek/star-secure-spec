# Open questions and challenged assumptions

Under the [two research profiles](FSD.md#scope), paper, polling-place and managed-device procedures apply only to P. Remote profile E requires independent cast evidence even without paper.

Each question names an assumption in this draft, says why it may be wrong, and proposes an answer.
A proposal is a recommendation for review, not a decision.
When a question is decided, move the answer into the requirement it affects and record the decision here under the question.
Keep Q IDs stable. [See the design examples and acknowledgments](#design-sources).

| Area | Questions |
|---|---|
| Records and audit | [Q-01](#q-01) Which record wins · [Q-02](#q-02) Who marks the paper · [Q-09](#q-09) Which audit |
| Encrypted runoff | [Q-21](#q-21) Can the second round be verified without opening individual scores? |
| Future scope | [Q-34](#q-34) Bloc STAR and multiple seats · [Q-36](#q-36) Organizations and administrators · [Provider setup](help/provider-setup.md) |
| Counting rules | [Q-03](#q-03) Ties · [Q-04](#q-04) Explicit zeros · [Q-12](#q-12) Withdrawals |
| Voter flow | [Q-38](#q-38) Ballot access · [Q-05](#q-05) Credentials · [Q-06](#q-06) Challenge publication · [Q-07](#q-07) Abandoned attempts · [Q-16](#q-16) Voter checks |
| Privacy | [Q-08](#q-08) Disclosure policy · [Q-10](#q-10) Trustees · [Q-14](#q-14) Long-term secrecy |
| Scope and law | [Q-11](#q-11) Write-ins and many contests · [Q-13](#q-13) Provisional and emergency ballots · [Q-19](#q-19) Jurisdiction and [terms of use](#terms-of-use) |
| Engineering | [Q-15](#q-15) Verifier independence · [Q-17](#q-17) Number of candidates · [Q-18](#q-18) Name · [Q-20](#q-20) Cryptographic suite |

<a id="q-01"></a>
## Q-01 · Which record wins: paper or encryption?

For profile P, see the [audit tools and risk limit](#q-09).

**Assumption.** [FR-05](FSD.md#fr-05) reconciles the encrypted tally with the paper, but nothing says which one prevails when they disagree.

**Challenge.** Two records with no rule for disagreement invite a dispute exactly when trust is lowest.
In US practice the voter-verified paper is usually the record of last resort.

**Options.** (a) Paper prevails, and the encrypted tally is early public evidence.
(b) The encrypted tally prevails, and paper is a backup.
(c) Any disagreement triggers a full hand count of the paper.

**Proposal.** (a) with the escalation of (c).
Option (b) gives up software independence ([G-1](FSD.md#goals)) for every voter who never challenges.

**Affects.** FR-05, G-1, SEC-003.

<a id="q-02"></a>
## Q-02 · Who marks the paper, and will voters really check it?

[Optional study · Phone-assisted paper counting](ROADMAP.md#phone-count) asks whether camera capture can reduce manual entry while preserving independent paper review.


**Assumption.** The draft requires a voter-verifiable paper record but not how it is made.

**Challenge.** A device-printed record is only as good as the voters' review of it.
In a study of ballot-marking devices that changed votes on purpose, few voters noticed the change on the printout (Bernhard et al., *Can Voters Detect Malicious Manipulation of Ballot Marking Devices?*, IEEE S&P 2020).
A STAR record is long, because every candidate has a score, so a change from 4 to 3 is easy to miss.
Hand-marked paper avoids that, but then a scanner sees every choice and encrypts it, and the voter cannot challenge the scanner.

**Options.** (a) Device-printed record in plain text, never a barcode as the counted content.
(b) Hand-marked paper, scanned and encrypted.
(c) Hand-marked by default, with devices for voters who need them.

**Proposal.** Decide with usability data ([NFR-02](FSD.md#nfr)).
Whatever is chosen, what is counted from the paper must be what the voter can read.

**Affects.** FR-02.4, FR-03, NFR-02.

<a id="q-03"></a>
## Q-03 · Should a tie stop the count?

**Assumption.** [FR-04](FSD.md#fr-04) stops with UNRESOLVED_TIE when a tie spans the finalist cutoff or the runoff is tied.

**Challenge.** A real contest must end with a winner, so stopping moves the decision outside the verifiable process, often to a coin toss nobody can check later.
STAR's published tie-breaker, as [BetterVoting documents it](https://docs.bettervoting.com/help/ties.html), resolves both cases from the ballots.
In the scoring round, a tie between two candidates goes to the one preferred on more ballots, then to the one with more five-star scores, then to a random draw.
In the runoff, the finalist with the higher score total wins, then the one with more five-star scores, then a random draw.
The same page says the election body must set its tie protocol before the election.

**Cost.** Five-star counts are not in the encrypted data today.
Each ballot would need one more encrypted bit per candidate, with a proof that the bit is 1 exactly when the score is 5.
A head-to-head tie-break between two tied candidates opens a pair other than the finalists, which [HE step 6](HE.md#verifier-steps) now forbids.
A random draw needs a procedure anyone can check ([SEC-019](FSD.md#sec-019)).

**Example.** In case `scored_runoff_tie`, Vanilla scores 8 and Chocolate 4, and the runoff is 1 to 1.
This draft returns UNRESOLVED_TIE, and the published protocol elects Vanilla.

**Phase 1 exercise.** New practice elections record a [tie policy in setup](phase1/README.md#election-settings). The STAR option follows the [Library example](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/tie_breaking.html). A supplied priority list can reproduce a draw without reordering the ballot. With no list, the practice fallback uses ballot columns. STOP and older records keep the draft result above. The verifier can detect a different list in the observer file. It cannot establish how or when the list was chosen.

**Still to decide.** Which protocol governs the contest, when must priority be fixed, and what evidence lets the public check the draw? The practice default leaves [FT-12](TESTS.md#ft-12) and [SEC-019](FSD.md#sec-019) open.

**Proposal.** Adopt one complete protocol, either the published one or the jurisdiction's law, and freeze it in the election context ([FR-01.1](FSD.md#fr-01)).
List every conditional opening it can trigger in the disclosure policy ([Q-08](#q-08)).
Keep UNRESOLVED_TIE only for a tie that the protocol's own evidence cannot settle.

<a id="repeat-head-to-head"></a>
### Does the head-to-head step repeat?

**The gap.** Equal Vote's rule breaks a scoring-round tie by comparing the tied candidates head to head and "eliminating the candidate(s) who lost the most match-ups".
The [Library's ladder](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/tie_breaking.html#the-ladder-both-rounds) adds "repeat as needed".
Until 2026-12-25 the Library's LH engine counted matchups won once among the tied group, then went to five-star ratings.
The readings can elect different winners.

**Example.** Six synthetic ballots score A, B, C, D and E.

| Ballot | A | B | C | D | E |
|---|---|---|---|---|---|
| 1 | 5 | 0 | 2 | 0 | 2 |
| 2 | 0 | 3 | 1 | 0 | 3 |
| 3 | 4 | 2 | 2 | 4 | 1 |
| 4 | 0 | 1 | 5 | 3 | 5 |
| 5 | 3 | 4 | 2 | 5 | 1 |
| 6 | 3 | 3 | 1 | 1 | 1 |

A has 15 stars.
B, C, D and E tie for the second finalist spot with 13 each.
Among them, B and C each win two matchups, D and E one each, and B beats C 3–2.
Counted once, B and C stay tied, C has the only five-star rating of the two, and A beats C 4–2.
Repeated, D and E go out, B beats C, and then B beats A 3–2.

| Reading | Finalists | Winner |
|---|---|---|
| Count matchups won once (LH engine before 2026-12-25) | A and C | A |
| Eliminate, then compare the rest again (Phase 1, and the LH engine now) | A and B | B |

A drawn matchup opens the same gap with three candidates tied for the last finalist spot.
If X beats Y, Y beats Z and X draws with Z, X and Y each win one matchup, but only X lost none.
Counting wins once sends X and Y to five-star ratings, while repeating or counting losses advances X.

**Decision for Phase 1 (owner, 2026-12-16).** Repeat head-to-head and count losses.
Among the candidates still tied, those who lost the most matchups drop out, as long as enough remain for the open places.
Otherwise the others advance and the most-beaten are compared again.
A drawn matchup is not a loss.
When everyone still tied has lost equally often, five-star ratings and then the recorded draw follow.
The [Phase 1 counter](phase1/README.md#how-the-lab-breaks-ties) and verifier apply this rule, and the tests `head_to_head_repeats_among_the_candidates_still_tied` and `a_drawn_matchup_is_not_a_loss` in [phase1/tests/differential.rs](phase1/tests/differential.rs) pin it.

**Still open.** Whether the governing protocol for a real contest adopts this reading (see the proposal above).
Whether the ladder should restart at head-to-head after five-star ratings narrow the group.
The Library's LH engine [adopted the same rule](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/matchups_won_vs_preference_votes.html#matchups-lost-and-repeat) on 2026-12-25, and 12,000 random small elections now give the same finalists and winner in both.
BetterVoting still skips this step when more than two are tied, so a case that turns on it can end differently there.

**Open reporting question.** Which steps should a learner see before opening the full count? [Compare the two proposed examples](phase1/report-review.md) and check whether a reader can explain a 0–0 runoff and the repeated comparison.

<a id="ballot-order-draw"></a>
### Can one draw decide both ballot order and a tie?

**Recommendation for review.** Keep [display order](RELATED.md#candidate-order) separate from tie priority. If the governing rules call for a draw, use an independent, publicly checkable draw at the prescribed stage. A fixed display alone grants no priority.

Try [ballot T02](data/RESULTS.md#runoff). Vanilla and Chocolate each earn five points, one five-star rating and zero runoff votes. The ballot gives neither finalist a preference. Suppose officials drew **Mint, Vanilla, Chocolate** for the printed ballot. Mint is outside the tie.

| Rule for the remaining tie | Result |
|---|---|
| Current draft | Unresolved tie |
| First tied name in printed order | Vanilla wins |
| Last tied name in printed order | Chocolate wins |
| Independent draw among tied finalists | The printed order tells us nothing about the winner. |

If earlier placement helps attract votes, forward priority gives that position another advantage. Reverse priority favors the later position in a tie, but there is no reason to expect it to offset the effect on votes.

**If reuse is expressly authorized**, publish the direction and applicable tie stages before drawing lots. Record the draw and the resulting candidate IDs so observers can replay the choice. Have the administrator confirm the authorized rule before voting opens. Never derive priority from a shuffled screen or let an operator choose the direction after seeing the order.

**Why check the exact rule?** For certain elections, [Texas Election Code § 52.094(a)](https://statutes.capitol.texas.gov/GetStatute.aspx?Code=EL&Value=52.094) preserves the relative order of names on a later ballot used to resolve a tie. That provision governs how the later ballot looks. It does not award the seat to the first name.

**Affects.** FR-04, HE, SEC-004, SEC-019, data.

<a id="q-04"></a>
## Q-04 · Must the voter enter every zero?

**Assumption.** [FR-02.2](FSD.md#fr-02) requires an explicit score for every candidate, including zero.

**Challenge.** With ten candidates that is ten extra actions, and many more for voters using audio or switch input.
Every forgotten candidate blocks the ballot, which may raise the number of abandoned attempts.
Under [published STAR rules](https://www.starvoting.org/blank_vs_zero) a blank candidate score counts as zero. See the [abstention report](ROADMAP.md#abstention) for the difference between a blank, an explicit zero and declining an entire contest.
The rule's benefit is that the voter, not the device, chooses each zero, but the review screen and the paper show every zero anyway.

**Options.** (a) Keep explicit zeros.
(b) A blank counts as zero, and the review screen lists the blank candidates before commitment.
(c) Show 0 for every candidate from the start.

**Proposal.** (b), confirmed by a usability test.
Option (c) makes it look as if the device chose the zeros.

**Affects.** FR-02.2, the FR-02 functional check.

<a id="paper-decisions"></a>
### What can a paper entry file decide?

**Open under Q-04.** The [eight-paper exercise](data/star-ballot/index.md#eight) separates recording marks from interpreting them. A blank is observable. The person’s motive is unknown. The [Voting Room](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/room.html) demonstrates confirming blanks as zero. An [optional exercise](data/star-ballot/index.md#room) compares two ways to handle candidate abstentions and records whole-race abstentions separately. That does not settle FR-02.2 or change [FT-30](TESTS.md#ft-30).

* **Rules reviewer.** How should an entirely blank contest, a written candidate abstention or a race abstention affect points, comparisons and [quorum](ROADMAP.md#abstention-quorum)? Which rule resolves two separated marks with no clear correction? See [one paper that changes the winner](data/star-ballot/index.md#review).
* **Operations reviewer.** Who may resolve a paper, record a reason or authorize a replacement? How will the count reconcile papers without exposing a link between the old and replacement ballot? Keep [the current cast rule](FSD.md#fr-03-5) and [AT-21](TESTS.md#at-21) intact.
* **Format and privacy reviewers.** Which import dictionaries may the organizer enable, how are revisions bound to a batch, and which details can be retained or released safely? The [practice file checks](data/star-ballot/index.md#import-review) illustrate a conversion that preserves the winner and loses abstentions. The [draft dictionaries](data/star-ballot/index.md#profiles) and sorted practice exports supply no authority to disclose voter data.
* **Future exchange.** Can a separate [ranked file](data/star-ballot/index.md#condorcet) preserve every intended comparison? Decide how to handle omissions, ties and unsupported marks before promising compatibility with [Ranked Robin](ROADMAP.md#future-methods).

<a id="q-05"></a>
## Q-05 · Do supervised voters need cryptographic credentials?

**Assumption.** [SEC-001](FSD.md#sec-001), SEC-009 and HE step 1 ask for anonymous single-use authorizations, and the threat model lists a credential protocol as a blocking decision.

**Challenge.** In a supervised polling place, eligibility is checked at check-in.
The usual way to separate identity from ballot there is procedural.
A poll worker activates a device for one attempt with a token that carries no identity, and ballot accounting ([FR-06](FSD.md#fr-06)) compares check-ins with casts.
Anonymous credentials add cryptography, key management and new ways to fail.
Remote eligibility needs a separate analysis under [Q-35](#q-35).

**Proposal.** Meet SEC-001 and SEC-009 with single-use activation and ballot accounting.
Evaluate anonymous credentials separately for E.

**Affects.** SEC-001, SEC-009, HE step 1, the threat model.

<a id="q-06"></a>
## Q-06 · What does publishing a challenged ballot reveal?

**Assumption.** A challenge reveals the attempt's selections ([FR-03.3](FSD.md#fr-03)).
The draft does not say whether they are published, when, or with what metadata.

**Challenge.** Voters usually challenge with their real choices and then cast nearly the same ballot moments later at the same device.
A challenged ballot published with a timestamp or device ID is then a close copy of a cast ballot that someone saw the voter make.
Yet a challenge that is never published can be checked by no one but the voter.

**Proposal.** Publish challenged openings in batches after the polls close, without timestamps or device IDs.
Tell voters they may challenge with any choices.
Specify how a voter checks a challenge without trusting the voting device, for example with a printed opening and a checker from another supplier.

**Affects.** FR-03.3, SEC-001, SEC-014.

<a id="q-07"></a>
## Q-07 · What happens to an abandoned attempt?

**Assumption.** [FR-03](FSD.md#fr-03) accounts for abandoned attempts separately but does not say whether they are opened, kept or destroyed.

**Challenge.** An abandoned attempt is the easiest one for an insider to cast after the voter has left.
Opening it proves it was not counted and checks the device for free, but it publishes a real voter's choices.

**Options.** (a) Treat it like a challenge: open it and publish it under Q-06.
(b) Keep it sealed and never open it.
(c) Destroy it.

**Proposal.** (a).
Two poll workers close each abandoned attempt ([SEC-007](FSD.md#sec)), and its paper is spoiled.
Attempt J60 in the data stays uncounted under every option.

**Affects.** FR-03.6, SEC-007.

<a id="q-08"></a>
## Q-08 · What exactly may be decrypted, and at what level?

**Assumption.** SEC-004 suppresses "unauthorized partial tallies", and HE step 6 forbids opening any pair except the finalists.
Neither says what is authorized.

**Challenge.** Many jurisdictions must publish results by precinct, while small or one-sided precinct totals reveal individual votes.
Because each ballot carries all pairwise bits, per-precinct runoff counts can be opened once the contest-wide finalists are known.
Opening the full pairwise matrix would add transparency, for example by showing whether a candidate who beats every other head to head lost, at some privacy cost.

**Proposal.** Freeze a disclosure policy in the election context ([FR-01.1](FSD.md#fr-01)).
It lists which aggregates are opened (scores, the finalist pair, tie-break pairs), at which level (contest or polling place), the smallest batch that may be reported on its own, and when.
The verifier rejects any opening outside the policy ([SEC-004](FSD.md#sec)).

<a id="results-viewing"></a>
### Who can see results, and when?

**Proposed default for discussion.** Decide [who may vote](#q-38), who can see individual choices and who can see totals separately. A secret ballot can have public results. A poll that shows named choices to administrators or a show of hands that reveals them to participants falls outside ballot secrecy goal G-3 and [SEC-004](FSD.md#sec-004).

| Stage | Election administrators | Voters and public observers |
|---|---|---|
| Voting open | Monitor operations without candidate totals or projections. | Voters can check their own submission status. No running results. |
| Closed, review underway | Coordinate review of the frozen record. No privileged preview of standings. | Show review progress. Keep results pending. |
| Results released | See the same published totals as everyone else. | See authorized totals, the outcome and the separate verification verdict. |

Independent reviewers need the evidence authorized for their role. Keep unresolved issues visible even if results are withheld. Closing the polls alone never certifies an outcome. See [review rules](FSD.md#fr-05).

<a id="disclosure-review"></a>
#### What should “Publish results” do?

Offer one **Publish results** action after review. Show exactly what will become public before asking for confirmation.

- **During voting**, disable publication. Apply the same limits to direct requests, downloads and reports. Hiding a button leaves other routes to the data.
- **During review**, show “Voting closed · Review in progress.” Reviewers check the frozen record and independent evidence under [FR-05](FSD.md#fr-05). Administrators have no standing permission to read individual scores, even in a CSV with names removed.
- **At release**, preview which fields will be public. Allow **Publish results** only under the agreed release policy. Record who authorized the release, when and which version was published. A public copy may survive withdrawal. Publication never certifies the result.

**Walkthrough.** Voting closes at 17:00. At 17:15 the arithmetic checks out but required evidence is missing. Show **INCOMPLETE** and identify the missing check. Keep certification blocked. Whether a disputed report can be published with that warning remains open.

#### Can an audit preserve ballot secrecy?

Keep eligibility and participation checks separate from checking the encrypted count. An auditor may investigate a discrepancy without obtaining a list linking names to scores. Asking a voter to confirm their choices would defeat the secrecy goal.

[EZ Vote’s options](https://www.ezvoteonline.com/M/Security-Options/) illustrate why these questions belong on separate lines. An organizer might see who participated and when while individual choices stay hidden. Delaying a ballot download until closing still exposes individual ballots. Showing only a winner leaves a different question open. What evidence lets an observer independently check that winner?

**Try the privacy check.** An administrator sees totals of 31, 24 and 18 stars. One known voter casts a ballot. The totals become 36, 25 and 18. Subtraction reveals that voter’s scores of 5, 1 and 0. Check dashboards, exports and APIs for the same disclosure, including overlapping reports after close.

**Would batches of ten fix this?** Suppose ten synthetic ballots (invented voting preferences) add 32, 19 and 9 stars for A, B and C. Nine classmates disclose that each gave 3, 2 and 1. Their combined scores are 27, 18 and 9. Subtraction reveals the tenth classmate’s exact scores of **5, 1 and 0**. A batch size alone cannot guarantee secrecy. Ask what an observer could combine across reports before approving any release.

**Open decision.** Who authorizes release, and what can be published for a small group or a disputed result? An administrator-only result would also need a way for independent observers to check the outcome.

**Affects.** SEC-004, SEC-014, HE steps 5 and 6, FR-01.

<a id="q-09"></a>
## Q-09 · Which risk-limiting audit, and how does it reach the paper?

**Profile P only.** A risk-limiting audit (RLA) starts from trustworthy voter-verifiable paper, a checked inventory and a random sample. With an illustrative 5% risk limit, if the reported outcome is wrong, the procedure has at most a 5% chance of leaving it uncorrected under its assumptions. This gives no probability that this particular winner is correct. Expand the sample as needed, up to a full hand count. Missing or unreliable paper requires investigation.

**Try the [Berkeley comparison audit tools](https://www.stat.berkeley.edu/~stark/Vote/auditTools.htm).** Explore how the margin and discrepancies affect the sample. The calculator illustrates the mechanics. A STAR audit still needs a reviewed procedure covering both stages and any decisive tie rule. E has no independent paper trail for this procedure.

**Assumption.** [FR-05](FSD.md#fr-05) requires "a predeclared audit procedure" but does not choose one.

**Challenge.** A STAR outcome rests on two kinds of claim.
Verify that the right two finalists advanced and that the right finalist won. For strict results check each finalist against every excluded candidate by total score, then compare preferences for the finalists. When tied, check the declared tie rule and its evidence.
Stark's [SHANGRLA](https://arxiv.org/abs/1911.10035) framework turns claims like these into risk-limiting audits and covers STAR-Voting.
A ballot-polling audit needs no link between paper and encrypted records but can need more ballots, especially for a close runoff.
A ballot-comparison audit can need fewer ballots, but requires a trustworthy way to compare each sampled paper with its corresponding reported interpretation.
That link must not expose fingerprints, or a voter who showed a coercer their receipt would expose their vote.
STAR ballots carry many scores, so an audited ballot shown in full can work as a signature ([SEC-010](FSD.md#sec)).

**Proposal.** Write down the audit claims and the risk limit, and start with ballot polling.
Study comparison audits with a link that reveals nothing beyond the paper itself.
Never publish full ballot images.

**Affects.** FR-05, SEC-010, NFR-04.

<a id="q-10"></a>
## Q-10 · Who are the trustees, and what if too few turn up?

**Assumption.** [SEC-006](FSD.md#sec) requires a threshold of distinct trustees but does not say who they are or how many.

**Challenge.** Any k trustees who collude can decrypt every individual ballot outside the published process, without leaving a trace.
Any n − k + 1 who refuse can block the result.
The threshold trades secrecy against availability.

**Proposal.** Name the organizations, not only the numbers.
Choose trustees from bodies that distrust each other, such as parties, a university and the election office, so that no organization holds k shares.
Tolerate at least two absences.
If fewer than k trustees appear, the paper count decides ([Q-01](#q-01)).

**Affects.** SEC-006, SEC-011, FR-08.

<a id="q-11"></a>
## Q-11 · Are write-ins and many-contest ballots really out of scope?

**Assumption.** One contest per election context and no write-ins.

**Challenge.** A homomorphic tally cannot add free text, so a write-in needs a separate path, and many US offices must offer a write-in line by law.
Real ballots carry many contests.
Each contest needs a distinct identity within the event. A rare combination of contests on one paper record can also identify a small group. See the [HOA example](GLOSSARY.md#contests).

**Proposed future checks.** Use separate contest IDs for all results, proof contexts and reports. Verify that North and South receive only their eligible contests, a neighborhood contest absent because the voter is ineligible does not become an abstention, and an unanswered treasurer contest does not discard a valid presidential vote. Recompute association-wide finalists from the full eligible cast set. Review privacy before publishing subtotals by ballot style.

**Proposal.** Keep both out of scope for this research draft, and list them as blockers for real use in the [threat model](THREAT-MODEL.md#decisions-blocking-real-use).

**Affects.** Scope, SEC-010.

<a id="q-12"></a>
## Q-12 · What if a candidate withdraws after the freeze?

**Assumption.** [FR-01.4](FSD.md#fr-01) requires a new election context for any change.

**Challenge.** A candidate can withdraw or die after ballots are cast, when a new context is no longer possible.
STAR copes well, because scores for the other candidates do not change and the withdrawn candidate can simply be kept out of the finalists.

**Proposal.** Predeclare the rule in the context.
The withdrawn candidate's score is still published, the candidate cannot become a finalist, and the next candidate by score advances under the tie protocol.
Add a synthetic case.

**Affects.** FR-01.5, FR-04, data.

<a id="q-13"></a>
## Q-13 · How do provisional and emergency ballots enter the tally?

**Assumption.** The draft is silent.

**Challenge.** A provisional ballot waits for an eligibility decision and must stay linked to its envelope until then.
An emergency paper ballot is marked by hand while devices are down.
Neither passes through cast or challenge.

**Options.** (a) A central scanner encrypts them later as a separate batch, with its own evidence.
(b) Count them by hand and add the plain totals, which exposes small batches.
(c) Leave them out of the encrypted tally and rely on the paper audit.

**Proposal.** (a), with the batch-size rule from [Q-08](#q-08) and a synthetic case.

**Affects.** FR-08, SEC-014.

<a id="q-14"></a>
## Q-14 · How long must ballots stay secret?

**Assumption.** [SEC-015](FSD.md#sec) asks for a retention and disclosure policy but leaves the design unchanged.

**Challenge.** Exponential ElGamal ciphertexts on a public record will be readable by anyone with a large enough quantum computer, or after a break of the parameters.
Every published ballot would then open at once, decades later, and voters who shared their receipts would be exposed.
Deleting the record later does not help, because copies persist.

**Options.** (a) Publish ciphertexts and accept the risk for a documented period.
(b) Everlasting privacy: publish only perfectly hiding commitments, and give the encryptions to trustees and accredited verifiers (Moran and Naor, CRYPTO 2006; Cuvelier, Pereira and Peters, ESORICS 2013).
(c) Post-quantum encryption, which is not yet mature for verifiable tallies with proofs.

**Proposal.** Evaluate (b) before choosing a suite ([Q-20](#q-20)).

**Affects.** SEC-015, HE.

<a id="q-15"></a>
## Q-15 · What makes a verifier independent?

**Assumption.** [SEC-003](FSD.md#sec-003) relies on an "independent verifier" without defining independence.

**Challenge.** A verifier written by the same team, or sharing a library with the tally software, shares its bugs.
A verifier that rejects everything would also pass every rejection test.

**Proposal.** [SEC-016](FSD.md#sec-016): publish a record format and verifier specification complete enough for two teams, working only from the documents, to build verifiers that agree on every test record.
That includes accepting the honest record (AT-03) and rejecting every mutation.
Invite parties, observers and universities to run them.

**Affects.** SEC-003, SEC-016, TESTS.

<a id="q-16"></a>
## Q-16 · How many voters must check, and what if one finds a problem?

**Assumption.** Receipts and challenges protect the count.

**Challenge.** They deter cheating only if enough voters use them and a failed check leads somewhere.
A voter who reports a problem cannot prove it without evidence the system signed.
A false report must be distinguishable from a true one, or a single person could discredit an honest election.

**Proposal.** Sign receipts ([SEC-002](FSD.md#sec-002)), define a dispute procedure ([FR-09](FSD.md#fr-09)), publish how many checks and disputes there were, and run parallel tests ([FR-07](FSD.md#fr-07)), so that integrity does not rest on voters alone.

**Affects.** SEC-002, FR-07, FR-09.

<a id="q-17"></a>
## Q-17 · How many candidates can a ballot hold?

**Assumption.** FR-01 sets a capacity, but nothing limits the number of candidates.

**Challenge.** In the precomputed design each ballot carries N scores and N(N − 1) pairwise bits: 9 ciphertexts for 3 candidates and 100 for 10.
Each of the N(N − 1)/2 pairs needs a proof that its two bits follow from its two scores.
Review screens and paper records grow too.

**Proposal.** Set the maximum N in the context ([FR-01.6](FSD.md#fr-01)).
Measure proof size, voting time and verification time at N = 3, 6, 10, 20 and 61 for [NFR-03](FSD.md#nfr-03).
Use the [BV2181 calculator and benchmark plan](CAPACITY.md) to separate per-ballot delay from total verification cost. Treat 1,000 as a thought experiment. Keep Q-17 open until measured results and agreed budgets justify a limit.

**Affects.** FR-01, NFR-02, NFR-03, HE.

<a id="q-18"></a>
## Q-18 · Should the name change?

**Assumption.** "STAR Secure" is a clear name.

**Challenge.** "STAR" already names two things in this field.
STAR Voting is the Score Then Automatic Runoff method.
[STAR-Vote](https://www.usenix.org/jets/issues/0101/bell) is a 2013 design for in-person verifiable voting in Travis County, Texas, by Bell, Benaloh, Stark, Wallach and others.
STAR-Vote is also the closest prior art to this library: device-printed paper, cast or challenge, a homomorphic tally and risk-limiting audits.

**Proposal.** Cite STAR-Vote as prior art, compare each requirement here with its choices, and consider a name that cannot be confused with it.

**Affects.** README.

<a id="q-19"></a>
## Q-19 · Which jurisdiction and standard?

**Assumption.** The draft targets no jurisdiction.

**Challenge.** The ballot of record, tie rules, precinct reporting, provisional ballots, write-ins, recount triggers and certification deadlines all come from law.
Without a target, Q-01, Q-03, Q-08, Q-11 and Q-13 cannot be settled.

**Proposal.** Pick one model jurisdiction, real or a model statute, and one standard, such as VVSG 2.0 in the US, and trace each requirement to it.

**Affects.** All.

<a id="terms-of-use"></a>
### Which terms apply when voting is already open?

**Proposed for review.** Keep the terms in effect when voting opened available for that election. Let voters see which version applies even if the service later updates its terms.

**Exercise.** Oak Hill opens under terms A. The service publishes B with a shorter dispute window. Can a voter still find the dated copy of A and the original [dispute procedure](FSD.md#fr-09)? A new election should show B. Neither update should silently alter the [frozen election rules](FSD.md#fr-01).

**Who does what?** Have the organizer identify who checks the roster and [answers voters](#voter-contact). Ask the service operator how it reports an [outage and pending ballots](FSD.md#fr-08-1). Remove the organizer’s account. Check that access ends and the next officer can still find required evidence under the [retention policy](#q-14). Account removal alone should never erase a pending dispute or authorize indefinite publication.

**Open for legal review.** Which version covers scheduled elections? Who gives notice, handles personal data and bears responsibility for failures? Jurisdiction, acceptance, remedies and retention periods remain undecided. This exercise creates no service terms.

<a id="q-20"></a>
## Q-20 · Build on a published suite or design a new one?

**Assumption.** [HE.md](HE.md#evidence-still-needed) says no suite is selected.

**Challenge.** Designing and proving a new protocol is the riskiest part of the project.
ElectionGuard 2.0 added range proofs, and its [release notes](https://github.com/Election-Tech-Initiative/electionguard/releases/tag/v2.0) name STAR-voting among the methods they serve.
The scoring round fits that directly.
The runoff's pairwise bits and their consistency proof have to be checked against its specification and may need an extension.

**Proposal.** Start from ElectionGuard 2.x, list exactly what STAR needs beyond it, and have cryptographers review those extensions.

**Library choice comes later.** [curve25519-dalek](https://docs.rs/curve25519-dalek/latest/curve25519_dalek/) supplies arithmetic used by [CryptoVote](RELATED.md#cryptovote). Consider it only if a reviewed protocol specifies compatible operations, encodings and checks. A Rust dependency alone cannot establish the [relationship between encrypted stars and the runoff](#q-21).

**Affects.** HE, SEC-005, SEC-013.

<a id="q-21"></a>
## Q-21 · What must we prove about the encrypted second round?

**Status.** Open.
A worked proposal follows. [Read the Codex review, counterexamples and questions for reviewers](#q-21-review).
Nothing moves into FR-04, SEC-005 or HE.md until the rules, privacy and cryptography reviewers have checked it.
[Work through X and Y](RUNOFF.md) first.
Bring counterexamples to the [project issues](https://github.com/masiarek/star-secure-spec/issues) with Q-21 in the title.
Use invented data only.

**Assumption.** The automatic runoff compares each voter's original scores for the two finalists.
It uses the same cast set and requires no second ballot.

**Challenge.** Adding encrypted scores loses the within-ballot comparisons, so [X and Y](RUNOFF.md#can-the-score-totals-tell-us) get the same totals and different winners.
A ballot can contain valid scores and valid binary indicators that contradict one another.
Even perfectly proved totals may reveal individual preferences in tiny groups.

**One claim, six checks.** The verifier must establish one sentence: the published runoff counts are what [FR-04.7](FSD.md#fr-04-7) gives on the verified cast set, and every opening in the published record is authorized.
That sentence splits into six checks.
The table describes the precomputed-indicator design. Other designs may require different proofs.

| Check | What must hold | How it is shown | Tests |
|---|---|---|---|
| Same ballots | Round two adds exactly the cast set of round one. | The verifier rebuilds both rounds from the same authenticated set. No proof is needed. | [AT-03](TESTS.md#at-03), [AT-03b](TESTS.md#at-03b), [AT-18](TESTS.md#at-18) |
| Consistent indicators | Each ballot's indicators follow from that ballot's own scores, for the ordered pair they claim. | A zero-knowledge proof for each ballot and pair, bound to that ballot's score ciphertexts. A proof that each bit is 0 or 1 is not enough. | [AT-05](TESTS.md#at-05), [FT-22](TESTS.md#ft-22), [FT-23](TESTS.md#ft-23) |
| Correct sums | Each directional aggregate is the sum of its indicators. | The verifier combines the ciphertexts itself. No proof is needed. | [FT-21](TESTS.md#ft-21) |
| Correct openings | Each opened count is the decryption of its aggregate. | Threshold decryption proofs for the two finalist aggregates and for any conditional opening that the frozen tie protocol triggers ([Q-03](#q-03)). Both counts are nonnegative and add up to at most M. Neither is M minus that sum. | [AT-03c](TESTS.md#at-03c), [FT-26](TESTS.md#ft-26) |
| Correct reading | The published winner follows from the counts. | The verifier applies FR-04.8, FR-04.9 and the frozen tie protocol, and compares every published field. | [FT-12](TESTS.md#ft-12), [FT-21](TESTS.md#ft-21) |
| No extra openings | No published opening falls outside the disclosure policy. | Every published decryption matches an aggregate that the frozen policy allows. A conditional opening needs the tie that triggers it. | [AT-04](TESTS.md#at-04), [FT-22](TESTS.md#ft-22), [FT-26](TESTS.md#ft-26) |

[AT-03](TESTS.md#at-03), the honest record, is the positive control for every row: a verifier that rejects everything fails it.

**Why the arithmetic follows under the stated assumptions.** Combining encryptions homomorphically gives an encryption of the sum.
The consistency proof makes each summand 1 exactly when that ballot scores Vanilla above Chocolate.
The sum is at most M, far below the group order q, so nothing wraps around.
The opened counts are therefore the numbers of cast ballots that score Vanilla higher and Chocolate higher, which is FR-04.7 and FR-04.8 on the plaintext ballots.

**Why the consistency proof carries the weight.** The paper record and a challenge show the voter scores, never indicators.
Without the proof, a device could flip runoff preferences that no voter sees and no receipt reveals.
With it, changing the runoff means changing scores, which voters can check on paper and by challenging ([G-1](FSD.md#goals)).
None of the six checks shows that the scores are what the voter meant.
That remains the job of challenges and paper ([Q-02](#q-02), [Q-16](#q-16)).

**Counterexamples.** Each one passes a check that every bit is 0 or 1 and the bound on the sum of the counts.
Check the full relation even when simpler constraints catch some errors.

- In X, reverse X01's indicators from (1,0) to (0,1). Pizza's 2–1 win becomes Tacos's 2–1 win ([FT-22](TESTS.md#ft-22)).
- In Y, give Y03, which scores Cake 0 and Pie 1, the indicators (1,1). Pie's 1–0 win becomes a 1–1 tie, and the counts still add up to 2, below M = 3 ([FT-23](TESTS.md#ft-23)).
- Present a ballot's indicators for Chocolate and Vanilla with a valid proof for that order, labelled as the pair Vanilla and Chocolate. The proof is correct for the wrong statement. Bind each proof to its ordered pair.
- Copy another ballot's indicators and proof. Bind each proof to its own ballot's score ciphertexts, which the verifier takes from the ballot, never from the proof.

**What to publish.** Recommendation: keep [FR-04.11](FSD.md#fr-04-11) and publish the three finalist counts at contest level.

- They are the STAR result as plaintext STAR reports it. Observers expect "Pizza preferred on 2 ballots, Tacos on 1, neither on 0".
- A risk-limiting audit of the runoff ([Q-09](#q-09)) plans its sample from the reported runoff margin. A winner-only report leaves it nothing to plan from.
- The small-group leak already exists in the score totals: with one cast ballot they reveal the whole ballot. One proposed safeguard is a minimum size for every report below contest level, in both rounds ([Q-08](#q-08)), not a special runoff design.
  The contest result itself is always published, whatever its size. In a tiny contest the result is the leak, and the policy must say so.
- Precinct runoff counts leak the most. Allow them only above that minimum, and only where law requires precinct results.
- A minimum for each report alone fails when reports are subtracted ([FT-25](TESTS.md#ft-25)). One proposed rule: fix reporting groups that do not overlap, each meet the minimum and together cover the cast set, and make every published report, including early and cumulative ones, a union of whole groups. No subtraction can then isolate less than one group.
  A correction is a report too: the difference between two versions of the same report must also meet the minimum, or the report waits until its values are final.

Tally-hiding designs reveal only the winner, using secure computation among the trustees.
[Ordinos](https://eprint.iacr.org/2020/405) (Küsters et al., IEEE EuroS&P 2020) is one.
[Cortier, Gaudry and Yang](https://eprint.iacr.org/2021/491) (ESORICS 2022) give building blocks and report leaks in several earlier tally-hiding schemes.
For STAR such a design would change FR-04.11, add a comparison protocol to the trustees' work, and take away the margin the audit needs.
The original proposal would defer this alternative. The review below recommends keeping it open until the disclosure analysis is complete.

**Two candidate designs to assess against the six checks.** They differ in who makes the comparison.

| Design | Who compares | Consistency evidence | Cost and open risk |
|---|---|---|---|
| Precomputed indicators ([RUNOFF](RUNOFF.md#one-candidate-design)) | The device, before encryption, for every pair | A proof for each ballot and pair. Anyone can compute an encryption of the score difference from the two score ciphertexts, so the proof can cover that difference and two bits: 11 allowed combinations instead of 36 ([HE](HE.md#what-is-encrypted)). | N(N − 1) extra ciphertexts and N(N − 1)/2 proofs per ballot ([Q-17](#q-17)). Probably an extension to ElectionGuard ([Q-20](#q-20)). |
| Comparison after the finalists are known | The trustees, from the finalists' score ciphertexts only | None needed from the device: each ballot's encrypted difference is computed publicly, shuffled with a verifiable mix, and only its sign is revealed, using plaintext equivalence tests (Jakobsson and Juels, [Mix and Match](https://link.springer.com/doi/10.1007/3-540-44448-3_13), ASIACRYPT 2000). | The ballot holds only N scores, and a tie-break pair is computed the same way on demand. Needs a verifiable shuffle and an interactive trustee step, both checked by the verifier. The sign test must not reveal the size of a difference. |

An unordered collection of signs determines the three counts. Whether the complete transcript reveals additional information requires analysis of the shuffle, repeated comparisons and trustee assumptions.

**Ties.**

- Cutoff tie ([FR-04.6](FSD.md#fr-04-6)): open no runoff aggregate. A record that contains one fails "No extra openings".
- Runoff tie under this draft ([FR-04.9](FSD.md#fr-04-9)): stop with UNRESOLVED_TIE after the two counts are opened. Open nothing else.
- Runoff tie under STAR's published protocol: the higher score total is already public and needs no opening. If those are equal too, it needs the finalists' five-star counts, a conditional opening the disclosure policy must list ([Q-03](#q-03)).
- Scoring-round tie-break between two candidates: needs a pair other than the finalists. Precomputed indicators already hold it. The second design computes it on demand.

**What the verifier cannot see.** Trustees who reach the threshold can decrypt any aggregate, or even one ballot, without publishing it.
The verifier can reject only what is published.
"No extra openings" therefore rests on the threshold assumption ([SEC-006](FSD.md#sec-006), [Q-10](#q-10)), and the disclosure policy must say so.

**Original proposal for review.**

1. Adopt the claim and the six checks as the acceptance criteria for any runoff design.
2. Keep FR-04.11: publish the three finalist counts at contest level, under a minimum size for every report below contest level ([Q-08](#q-08)).
3. Carry both designs to [ADR-04](architecture/DESIGN.md#decisions). Choose after measuring cost ([Q-17](#q-17)) and checking what ElectionGuard 2.x already provides ([Q-20](#q-20)). Record tally-hiding as the alternative not taken.

<a id="q-21-review"></a>
### Codex review · What could still go wrong?

**Recommendation — keep Q-21 open.** The six checks are a useful starting point for verifying the published count. The following objections qualify the original proposal. They are review comments, not approved changes to the FSD.

#### 1. Which claim does each check establish?

If all six pass, we still depend on authenticated dispositions, correct parameters, sound proofs and the frozen election rules. Even a correctly encrypted score could differ from what the voter intended. Ask the rules reviewer to trace each claim to its evidence and identify who could invalidate the assumptions. Compare [AT-03b](TESTS.md#at-03b), where the tally uses the wrong set, with [AT-18](TESTS.md#at-18), where the published set itself is wrong.

For the shuffled comparison proposal, what replaces the proof for each indicator and the two aggregate decryption proofs? Does revealing individual shuffled signs comply with the aggregate-only language in [SEC-004](FSD.md#sec-004)? Resolve that question before treating the two designs as interchangeable.

#### 2. Can a public verifier detect a private opening?

The trustee limitation already identified above belongs in the claim itself. Two runs could publish identical records even if a quorum privately decrypted something in one run. A verifier seeing the same bytes cannot distinguish them. [AT-04](TESTS.md#at-04) can test the authorized interface. It cannot establish that no private decryption occurred. Document the assumed trustee behavior, custody controls and residual risk under [Q-10](#q-10).

#### 3. Which wrong preferences can slip through?

In [FT-23](TESTS.md#ft-23), (1,1) fails a simple per-ballot rule that at most one direction may be set. In [FT-22](TESTS.md#ft-22), reversing (1,0) to (0,1) passes that rule and still reverses a vote. Ask for evidence that ties and both directions follow from the exact encrypted scores for the specified ballot and ordered pair.

**Reference answers for [FT-24](TESTS.md#ft-24).** Read Vanilla's score down the left and Chocolate's across the top. A means (1,0), B means (0,1), and = means (0,0).

| Vanilla / Chocolate | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 0 | = | B | B | B | B | B |
| 1 | A | = | B | B | B | B |
| 2 | A | A | = | B | B | B |
| 3 | A | A | A | = | B | B |
| 4 | A | A | A | A | = | B |
| 5 | A | A | A | A | A | = |

Each cell has one valid bit pair. Reject the other three, including (1,1). Across 144 cases this yields 36 valid and 108 invalid combinations. Check the totals independently. The diagonal contains six equalities and each triangle contains 15 strict preferences. The 11 possible differences compress the comparison only if score bounds and the link to the original ciphertexts are also established. Plaintext examples cannot validate a cryptographic proof system.

#### 4. What can observers infer from reports together?

A minimum group size helps with small groups. Consider 101 ballots split 61 for Vanilla and 40 for Chocolate. A second report for a known subset of 100 shows 60 for Vanilla and 40 for Chocolate. If the excluded voter is known, the two reports reveal that person's preference even with a reporting minimum of 100. A unanimous result can also reveal everyone's direction. Compare [Q-08](#q-08) and [FT-25](TESTS.md#ft-25). Which overlapping, corrected or cumulative reports are permitted, and who reviews the combined disclosure?

#### 5. Do we need to publish the exact margin?

Keep a winner-only design available for comparison under [ADR-04](architecture/DESIGN.md#decisions). Have the audit lead explain what the proposed paper audit needs, what must be public and what happens if the margin is unavailable. Have the privacy lead compare the information exposed by scores, preference counts and the winner alone. Document the cost and any changes needed to FR-04.11 before rejecting an alternative.

#### Evidence requested before closing Q-21

- A precise proof statement for each candidate design, with context, ballot and candidate binding.
- An independently checked catalogue of all 36 score pairs. The table above is the proposed answer key.
- Positive and negative proof vectors covering the 144 combinations, plus wrong-context and swapped-pair cases.
- A disclosure analysis covering overlapping reports, unanimity, trustee assumptions and the audit tradeoff.
- Independent cryptographic review with findings, unresolved risks and a recorded disposition for each objection.

**Decision record.** Not decided.
The rules, privacy and cryptography reviewers confirm or change the three proposals, and document the disclosed outputs, leakage assumptions, tie cases, proof statements and independent test vectors.
Record their rationale and the affected tests here.

**Affects.** FR-04.2–11, SEC-003–006, SEC-018, Q-03, Q-08, Q-09, Q-10, Q-17, Q-20, ADR-04, FT-21, FT-22 and FT-23.

<a id="q-34"></a>
## Q-34 · How should Bloc STAR award and verify multiple seats?

**Open · future extension.** [BLOC-01](ROADMAP.md#bloc) uses one contest and one electorate to fill two equivalent seats. Keep separate offices and district-specific electorates outside this example.

**Proposed rule.** Freeze the seat count and method before voting. Use the same verified cast set and full ballot weights for every seat. Exclude earlier winners and independently verify the next pair, runoff and winner. Publish the seat order, remaining candidates, counts including neither and evidence for each authorized opening.

Compare [BLOC-08](ROADMAP.md#bloc-08) for two different committees from one tied runoff. See [BLOC-06](ROADMAP.md#bloc-06) for an unresolved first seat and the distinction between ballot preferences and matchup wins.

**Questions for review.** What happens if the seat count equals or exceeds the number of candidates? If seat two ties, is the first result provisional? When an earlier result changes, how are all dependent seats recomputed and reverified? Which additional openings are permitted and what does their combination reveal? How does the paper audit support the full set of winners?

**Affects.** FR-01, FR-04, SEC-003–005, Q-03, Q-08, Q-09, Q-17 and Q-21. Resolve the scope, privacy and audit questions before drafting binding clauses or adding the proposed cases to active coverage.

<a id="q-35"></a>
## Q-35 · What evidence survives remote voting?

**Open.** How can an eligible voter confirm acceptance independently when the device fails after submission? What prevents an identity link through timing, logs or retries? How can a dispute be resolved if the voter never checks, trustees collude or every surviving record reproduces the same device error?

**Review exercise.** Compare a lost acknowledgement with an unrecorded submission. Identify the independent witness, evidence retention period and safe retry rule for each. If the cases cannot be distinguished, preserve uncertainty and block a verified result. Document which claims fail under coercion or a compromised device. See the [threat model](THREAT-MODEL.md).

**Affects.** FR-01, FR-03, FR-05, FR-06, FR-08, SEC-001, SEC-018. Recovery, independent intent verification and software independence remain unresolved.

<a id="evidence-source"></a>
### What makes a second record independent?

In the [two-record exercise](requirements/SECURE.md#two-records), the practice verifier accepts a copy of the changed record as matching evidence. The sample files model an outside observer. They carry no proof of origin.

**Review exercise for [SEC-018](FSD.md#sec-018) and [AT-18](TESTS.md#at-18).** Compare two sources. One observer independently records acceptance when the ballot is cast. Another copies the published list later. If the entries match, who can establish their origin, when each was created and whether one party could rewrite both? What would survive a disputed cast without linking a voter to their choices?

If the only evidence is a copy of the publication, the required independent evidence is missing. Apply [FR-05.4](FSD.md#fr-05-4). A contradiction still takes precedence. The source of independent evidence and how to authenticate it remain open.

<a id="remote-authorization"></a>
### Does recognizing the same voting key stop a second vote?

[CryptoVote](RELATED.md#cryptovote) illustrates how a service could recognize repeat use of one key in one election. What if recovery issues a different key to the same voter? A voting right must survive replacement without becoming two rights. See [single-use casting](FSD.md#sec-009) and [lost invitations](#missing-invitation).

**Review exercise.** Challenge an attempt, then cast a fresh one. Only the cast counts. Try simultaneous uses of the same authorization, then try it in a different election ([AT-09](TESTS.md#at-09)). Repeat across a replacement. Can we show at most one accepted cast without linking the revealed challenge to the secret ballot? A common public tag on both attempts could expose that link. Who independently checks enrollment, replacement and the shared list of eligible keys? No credential design is selected.

<a id="hybrid-voting"></a>
### Can someone vote online or in person in the same contest?

The [current draft](FSD.md#scope) requires one profile per election. Combining the two channels is a future research exercise. Importing a file alone cannot establish which ballots belong in the count.

**One voting right across both channels.** A member submits online, loses the confirmation and comes to the polling place. Can independent evidence distinguish an accepted ballot from a failed attempt? A confirmed cast consumes the entitlement. If the outcome is uncertain, preserve the claim for review without counting a second ballot or silently dropping the first. Repeat with simultaneous attempts, a disconnected polling place and a repeated import. Keep the eligibility decision separate from the voter’s choices.

**One pair of finalists.** Split the [five invented cast ballots](data/RESULTS.md#base) into two groups. Leave the challenged ballot out. The breakdown below is for teaching only. Publishing small channel totals could reveal choices [by subtraction](#disclosure-review).

| Example group | Vanilla | Chocolate | Mint | Preference between the combined finalists |
|---|---:|---:|---:|---|
| In person · K92, P21, M08 | 15 | 8 | 2 | 3 for Vanilla |
| Online · Z44, F32 | 0 | 10 | 4 | 2 for Chocolate |
| Combined | 15 | 18 | 6 | Vanilla wins 3–2 |

The online group alone would send Chocolate and Mint to a runoff. Add the scores across both groups first. Then count preferences between Chocolate and Vanilla on every accepted ballot. The two local runoff reports compare different pairs, so their counts cannot be added.

**Still open.** How would reviewers reconcile paper custody and independent electronic evidence, detect omissions or duplicates across channels and resolve a disputed cast without linking voters to choices? A paper audit of the in-person group alone cannot check the remote ballots.

<a id="q-36"></a>
## Q-36 · Who runs the election when the administrator leaves?

**User story.** As an HOA board member, I want a successor to administer our next election without sharing a former officer’s login or losing the evidence from our last election.

[Try the organizer’s first visit](testing/BPML.md#first-visit) · [Use the association’s sign-in](#organizer-sign-in) · [STAR Secure provider setup guide](help/provider-setup.md)

**Proposed minimum.** Give each election one accountable organization and a stable election ID. Record who may take which action, for which election and for how long. Preserve that history separately from ballots. Changing officers must leave the frozen election context, public evidence and verification results intact. Apply [independent approval](FSD.md#sec-007) to changes of authority. Leave the recovery authority and evidence required for a handover open for review.

**Example.** One HOA runs two annual elections. North and South are [districts](GLOSSARY.md#contests) if they determine who can vote in a contest. Create separate organizations only when they govern elections independently. A person may serve both boards. Each board must explicitly authorize that person.

| Synthetic review exercise | Expected observation |
|---|---|
| Replace the officer between annual elections. Retry with the former officer’s active session. | Deny further administration under the revoked grant. The successor can perform only approved actions. Last year’s evidence still verifies as before. |
| Give a coordinator access to election 1 with 15 eligible voters. Request the restricted reports for election 2 with 8 voters in the same organization and election 3 with 500 in another. | Deny both requests unless separately authorized. Published results remain publicly verifiable. |
| Give a monitor access to the eight-voter election. | Show only approved status information. Withhold individual participation, receipt lookups and unreleased totals. Review small-group disclosure under [Q-08](#q-08). |
| Change a display name or copy another organization’s short URL. | The accountable body, permissions and election evidence remain unchanged. A URL never grants administrative rights. |

<a id="try-setup"></a>
### Try the administrator’s role

**A worked example.** Imagine you run a club election. You want to see what members will see before you share your email address. You can follow these steps without an account.

1. **Preview the ballot.** Open [the practice ballot](https://masiarek.github.io/star-secure-spec/practice.html). Give Carmen 5 stars, Ella 4 and Blake 0. If Ella and Blake reach the runoff, your ballot counts for Ella. Reset the example when you finish.
2. **Find the right election.** In the [sample dashboard](#dashboard-filters), you are User 2. Two elections have the title “Board.” Which one is still accepting votes?
3. **Check your answer.** Election 4 is Live and Open. Election 5 is a closed Test. In this example, sharing the newest election by mistake would send members to the rehearsal. Check the organization, mode and status before sending invitations.
4. **Plan a fresh draft.** [See what you can reuse](ROADMAP.md#rehearsal) after a rehearsal. No invitation is sent during this walkthrough.

**Future demo proposal.** Offer each visitor a fresh local example with an editable title, closing time and ballot preview. Explain up front that resetting or reloading discards edits. Avoid shared demo accounts. Check that a second visitor starts with the original example and that neither visitor can send messages or change a saved election.

<a id="administrator-registration"></a>
### How does a new administrator get started?

[Walk through a first visit](testing/BPML.md#first-visit) with two fictional club officers. For a future hosted service, offer three choices on the first page.

- [Try a practice ballot](https://masiarek.github.io/star-secure-spec/practice.html) to learn with synthetic ballots (invented voting preferences). No account is needed.
- **Create an administrator account** to begin setup. Offer an email option for people who prefer to proceed without a Google account.
- **Sign in** to return to [elections you manage](#managed-elections).

<a id="direct-signup"></a>
**Which sign-up link can I share?** In a future service, use the same public path, such as `/signup`, for the home page button, help articles and printed QR codes. This example path has no registration service behind it today.

> **Create an administrator account**
>
> Use this account to set up elections. Here to vote? Follow your election invitation. Just exploring? [Try a practice ballot](https://masiarek.github.io/star-secure-spec/practice.html).

Show this introduction with the registration form so visitors arriving directly know where they are. Each visitor starts a fresh registration. Keep personal details, invitation keys and temporary sign-in parameters out of the shared link. The link should work without an existing session. The registration process may still use cookies or temporary parameters after arrival.

**Try sharing it.** Copy the public link before registration. Start signing up, then open the original link in a second browser with no prior visit. Expect a fresh form with no details from the first visitor. Repeat after the first session expires. Opening the link alone creates no account and grants no role.

**Review exercise.** Two people register using the same association name. Neither gains control of the association by typing its name. How should the first representative prove authority? Who can approve the next administrator? Keep those questions open. Voters following an [invitation](#q-38) should never need administrator registration.

Give the organization a permanent internal ID that survives a change of officers. If branded links are added later, a short name (URL slug) must be unique wherever it appears. For example, two administrators could each choose `oak` under a per-user rule, but only one organization can occupy the shared path `/org/oak`.

<a id="organizer-sign-in"></a>
### Can an organizer use the association’s sign-in?

**Proposed for a future service.** An Oak Club officer could use the club’s existing sign-in if the club has approved the service that checks the account. That service is called an **identity provider**. With [OpenID Connect (OIDC)](GLOSSARY.md#oidc), it could confirm which account signed in. STAR Secure would check the officer’s [current role](#active-account) for this election before each restricted action.

**How would STAR Secure find a provider?** For `lee@oak.example`, the part after the @ sign suggests where to look. STAR Secure would check for an approved connection to Oak Club. The [STAR Secure provider setup guide](help/provider-setup.md) walks through a match, an unknown domain and a proposed change of provider. It also explains [what an online lookup could disclose](help/provider-setup.md#webfinger).

Try the [first sign-in exercise](testing/BPML.md#first-visit). If no provider is approved, offer help or an already approved alternative without revealing whether an account exists. If the signed response fails validation, keep the officer signed out. Never lower the sign-in requirements to complete a request.

See [the passkey walkthrough](testing/BPML.md#passkey) for what the browser carries, what the two services exchange directly and how an officer can sign in successfully yet lack permission.

**Try changing officers.** A new treasurer inherits the mailbox. [Check the handover](help/provider-setup.md#handover) before assigning a role. Never transfer permissions based on matching email alone. Remove the former treasurer’s role and retry from an existing session. Then have the same person sign in two ways to request and approve closure. [AT-07](TESTS.md#at-07) still needs two people.

**Open.** Who approves providers and replacements, connects accounts, verifies distinct people and handles recovery? Should a club be able to [publish its provider address](help/provider-setup.md#webfinger)? Keep organizer sign-in separate from [voter access](#q-38). Keep account identifiers and sign-in tokens out of ballots, receipts and public records [to protect ballot secrecy](FSD.md#sec-001).

<a id="voter-contact"></a>
### Who answers voters’ questions?

Show a **Primary contact for voters** where even a voter who never received an invitation can find it.

**Proposal.** Let the organization suggest a monitored mailbox and a public name such as “Oak Hill Election Committee.” Copy both into each new draft. Allow an authorized organizer to choose a different contact for that election, for example an independent committee handling a board election. Show the chosen contact in the notice preview and confirm someone can receive and answer a test message before scheduling notices. Never publish a private account address by default.

Show the same contact on the organization’s election information page before sign-in, in email and SMS notices, and on printed instructions. Use it for email replies. If incoming texts are unsupported, say so. Use “Hello” when the voter’s name is unavailable. See [when to send notices](#scheduled-status).

**Example advance notice**

> **Oak Hill board election · Voting begins 4 May 2027**
>
> Hello,
>
> Voting is scheduled for 4 May 2027, from 9 a.m. to 5 p.m. Eastern daylight time (UTC−04:00). Visit the Oak Hill member portal and select **Board election**.
>
> Missing an invitation or need help? Email the Oak Hill Election Committee at `board-help@example.org`. Please leave out your access key, personal voting link and ballot choices. Replies go to the committee. You cannot vote by email.

**Review exercise.** Change the organization’s default after the board notice is scheduled. A new draft picks up the new address. The scheduled notice keeps the confirmed committee address. If that mailbox stops working, flag affected notices for review and show an approved alternative on the information page. Decide who can approve a replacement and how to correct notices already sent.

Answering questions grants no administrative rights. Route lost keys through [invitation recovery](#missing-invitation). A request to stop optional reminders leaves the voter’s eligibility unchanged.

<a id="operating-costs"></a>
### How could a free service cover hosting and email?

**Proposal.** Keep practice free. Volunteers can give their time, but someone still has to cover hosting and message delivery. For a future hosted election, give the organizing body an estimate before it commits to a date. Keep voting, receipts and verification free for voters.

**Example.** For 500 eligible voters, budget for 500 invitations and up to 500 reminders. That is up to 1,000 emails before receipts or retries. Include hosting through the agreed period for keeping evidence available.

- **Voluntary donations.** An About page could link to a nonprofit’s own donation page once it agrees to participate. Explain who receives the money and whether it supports this service. Keep fundraising away from registration, ballots and receipts. Keep donor records separate from election data.
- **Cost recovery.** If free capacity falls short, a sponsor or the organizing body could cover agreed provider costs directly before scheduling. Disclose any required amount as a cost. Leave the recipient, funding limits and responsibility for overruns open.

**Review exercise.** A sponsor withdraws the day after voting opens. Before scheduling, identify how the organization would finish the election and preserve access to results and evidence. Funding must confer no administrative privileges or early access to results.

<a id="support-options"></a>
### What support could an organizer request?

For a large or unusual election, ask what help is available before setting a date. These service options are proposals. No paid plan or support commitment exists in this draft.

| Option | What the organizer could expect | What to confirm before scheduling |
|---|---|---|
| Free self-service | Practice, instructions and a setup checklist | Available hosting and email capacity |
| Assisted setup | A volunteer reviews the ballot and rehearses delivery with the organizer | Who is available, when and how to reach them |
| Additional services | A written estimate for bulk delivery, printing, postage or custom work | Scope, response times, spending limit, funding source and cancellation terms |

Separate ongoing costs such as hosting, maintenance and independent reviews from costs that grow with each mailing or hour of support. Publish any limits up front. Let organizers estimate costs from a headcount before uploading a voter list. If the list grows, show the revised estimate, preserve the draft and offer a way to request sponsorship. Keep the same voting safeguards and verification tools at every level.

**Boundary example.** The historical examples mention both 20 and 100 voters. Neither limit is adopted. If a future policy covers 100 eligible voters, show the estimate at 100 and request review at 101, even if only 80 might vote. Decide separately who qualifies for a waiver. An open sign-up link says nothing about public office or nonprofit status. See [open polls](#quick-polls).

### Who monitors “Needs payment”?

Keep the election stage and the funding decision in separate fields. A draft can be **Covered**, **Under review** or **Needs payment**. Use the last label only for an agreed charge still due. Skipping a donation changes nothing.

Give designated staff a queue of outstanding requests across organizations. Show the organization reference, request number, estimated usage, amount due and deadline. Record who approved coverage and when. This role needs no election controls, voter lists, ballots or unpublished results. Keep any review of custom registration separate from billing.

Check coverage before confirming the schedule. Compare actual usage with the estimate afterward to plan future capacity. A late invoice must never stop voting, delay results or block access to evidence.

<a id="large-election-rehearsal"></a>
### How can a trainer rehearse a large election with 25 voters?

Use a paper exercise or an isolated simulator with a local outbox and simulated payments. No mailbox accounts, outgoing messages or charges are needed. Ask the trainee to predict each outcome before revealing the answer.

| Exercise | Expected outcome under the example rules |
|---|---|
| Set the practice allowance to 20 eligible voters. Try 19, 20 and 21. | Only 21 triggers a capacity review. A custom request needs a scope review even at 19. Assess the consequences of an error and the evidence needed at every size. |
| Generate 25 distinct voter IDs and addresses from `voter01@example.invalid` to `voter25@example.invalid`. Remove the @ from rows 7 and 12. Give row 25 the ID from row 1. | Preview 22 valid rows. Flag two malformed addresses and one repeated ID. Keep row 1. Send nothing. [Two voters sharing a mailbox](#shared-contacts) is a separate case. |
| Correct the three rows and import again. Simulate one bounce and retry that invitation once. | Count 25 eligible voters, 25 initial invitations and 26 delivery attempts. The retry uses the same voting entitlement. |
| Have 17 voters submit ballots covering three contests. | Under the example pricing model, count 25 eligible voters once across all contests. Ask the trainee to explain why neither turnout nor delivery attempts determine this estimate. |
| Simulate an agreed fee, a failed payment, a successful retry and a repeated success notice. Then try a separate approved waiver. | Failure leaves **Needs payment**. Success records coverage once. A waiver gives coverage without payment. The election stays in draft throughout. |

The allowance, pricing basis and waiver policy remain open. The exercise checks decisions and counts. To measure actual capacity, run a separate [capacity study](CAPACITY.md) with synthetic workloads such as 1,000 and 10,000 ballots and measure bulk invitation processing separately.

<a id="practice-approval"></a>
### How do practice approval and practice payment differ?

**Approval** records who agreed to the proposed work. **Payment** records whether an agreed charge was settled. A waiver covers the cost without recording money received. Opening an election requires its own authorization.

| Step | Isolated training exercise | Proposed future live process |
|---|---|---|
| Start | A trainer selects **Practice · Large election**. A practice-only feature flag can expose the exercise with a 20-voter allowance. | Use the organization’s approved service terms. Ignore practice flags and test thresholds. |
| Review | A trainee acting as reviewer accepts or declines the fictional request. Try a decline and check that no invoice appears. | An authorized reviewer records scope, cost and approval. Confirm the organizer agrees before requesting payment. |
| Request payment | Capture a **TEST · Payment requested** message for `billing@example.invalid` in a local outbox. Disable external delivery. | Use a verified billing contact and an agreed payment channel. Show **Needs payment** while the charge is outstanding. |
| Confirm payment | Simulate success twice. Expect one **TEST · Payment received** notice for the practice administrator and one change to **Covered**. | Reconcile the payment against the request using verified financial records. Notify the administrator once and retain the reference. |
| Schedule | Withhold opening approval after payment. Ask why the exercise still cannot open. Reset clears the exercise and its local outbox. | The administrator reviews readiness and completes [the scheduling steps](#scheduled-status). Only an authorized opening at the appropriate time changes **Scheduled** to **Open**. |

**Sample administrator notice**

> TEST · Payment received. Your practice election is still a draft. Review the voter list, correct any delivery problems and confirm the voting window before requesting approval to open.

Try a separate import with a missing required name, an incomplete postal address and a malformed phone number. Report row and field for each error under the selected delivery rules. An unused phone field should never prevent an email invitation. Keep invalid input separate from an address that passes import and later bounces.

STAR Secure has no live election or billing service. The [practice isolation check](ROADMAP.md#rehearsal) should cover attempts to reuse a simulated approval, payment or outbox in a live workflow. All three should be refused. The responsible reviewers and acceptable evidence remain open decisions.

### Where could voluntary donations go?

Start with a willing nonprofit’s existing donation page. Confirm who receives the funds, which expenses they will cover and how spending will be reported. A North Carolina nonprofit could be considered on the same terms. No recipient has been selected.

| Option for discussion | Benefit | Point to check |
|---|---|---|
| [Equal Vote Coalition’s donation page](https://www.equalvote.org/donate) | Already accepts one-time and monthly gifts | A general gift carries no promise of funding STAR Secure. Confirm any dedicated arrangement first. |
| [Zeffy](https://www.zeffy.com/pricing) | Covers processing costs for eligible nonprofits | Check eligibility and make the optional tip to Zeffy clear to donors. |
| [Donorbox](https://donorbox.org/plans/pricing) | A partner can set up a dedicated donation form | Compare platform and processing fees with the expected size and frequency of gifts. |

These links are for research. Recheck terms with the chosen partner before publishing a fundraising appeal.

<a id="managed-elections"></a>
### Which elections should appear under “Elections I manage”?

Show elections the signed-in person currently has permission to manage. Creating an election, receiving a voter invitation and having an active management role are three different things. Anonymous poll recovery stays outside the proposed scope.

**Proposed check.** Two HOA officers share a computer and network. Alex can manage the North election and has an invitation to vote in South. Blair manages South only.

1. Alex sees only North in the management list. Keep voting invitations separate.
2. Alex signs out. Reopen a bookmarked management link and use the browser’s Back button. Show no private titles, counts or actions. Public results remain available.
3. Blair signs in. Show only South. A shared IP address, browser history or saved sandbox exercise grants no authority. Check permissions again on direct links and exports.
4. Revoke Blair’s role while the list is open. On the next request deny restricted access and refresh the list. A historical creator entry cannot restore access.

Menu placement remains deferred. The exercise tests authorization regardless of how someone reaches the page.

<a id="admin-preferences"></a>
### Which settings should an election administrator be able to save?

[Compare five election drafts](architecture/DESIGN.md#options) to see which settings belong to the election. **Open for Q-36.** Who may approve an example for reuse? Which changes require a fresh review by a second officer?

**Proposed account menu → Administrator settings.** Show the active account and organization. Give each setting a value, its source and a way to restore the default. Preview the effect before saving.

| Section | Example choices | When the choice applies |
|---|---|---|
| My display | Language, time zone for my clock, date format, table sort, number of rows | My own dashboard, across sign-ins. Always show the election time zone alongside any converted opening time. |
| My notifications | In-app or email for optional reminders, immediate or daily summary | My own reminders for the selected organization. Required notices and voter invitations follow separate rules. |
| My defaults for new drafts | Preferred election time zone, ballot language and an approved notice template | Only future drafts I create in the selected organization. Show the proposed values for confirmation during setup. |
| Practice | Show training hints and offer the [25-voter exercise](#large-election-rehearsal) | My learning experience. Starting a rehearsal requires a separate action in the practice environment. |

For a new draft, apply mandatory organization rules first. For an editable field, use the administrator’s explicit draft choice, then their saved preference for that organization, then the organization default. Ask for any missing required value. Explain conflicts and show who can change a locked field. Saving or resetting preferences leaves existing elections and other administrators’ settings unchanged.

Keep eligibility, ballot secrecy, candidate order, instruction confirmation, vote limits, result release, role grants and payment approval out of personal preferences. A feature flag is a switch that makes an experimental feature available. Seeing a control grants no authority to use it.

**Try it.** Alex saves a Spanish notice template for Oak Hill. Open an existing English draft, then create a new Oak Hill draft. Only the new draft should offer the Spanish template. Switch to Pine Hill and check that Oak Hill’s template disappears. Reset Oak Hill’s preference and confirm that the next draft inherits Oak Hill’s default. One decision remains open. Which preferences should sync across devices?

<a id="edit-profile"></a>
### How do I correct my name if the account page stalls?

First check whether STAR Secure or the club’s [sign-in provider](help/provider-setup.md) manages the name. Explain where the organizer will go before sending them to another site.

**Administrator settings → My profile.** Show the first name, last name and chosen display name separately. Explain where each appears and who manages it. Offer **Edit** for locally managed fields. For a field managed elsewhere, identify the provider and destination domain before opening its page. Keep the dashboard available in the original tab and offer a correction contact for locked fields.

**Try it with a practice account.** Change Alex Lee to Alex Li and keep the display name “Alex.” Save, return and refresh the profile. Confirm the updated surname persists after signing in again and the [navigation bar](#active-account) still says “Alex.” Check that the account ID, organization roles, earlier approvals and voter contact details remain unchanged.

**Try a failure.** Cancel the edit, then repeat with an unavailable provider. Cancel should leave all values unchanged. If the provider does not respond, end the loading indicator and offer **Check again**, **Back to dashboard** and **Get help**. If a save may have reached the provider, show “We couldn’t confirm your changes.” Read back the saved values before offering another edit. Never report success from the return redirect alone.

The choice of provider and which fields it manages remain open.

<a id="active-account"></a>
### Which administrator is signed in?

Before sending notices or publishing results, the administrator needs to know which account is active and which organization and election the action affects.

> **Alex Lee** · Oak Hill · Election administrator · **Sign out**

Use a chosen display name in the administrator navigation bar. Keep the full email address private by default. On a small screen, initials can open an accessible account menu that identifies the account and organization. Two people can share initials or names. Offer a distinguishing account label in that menu. Keep administrator identity off voter ballots and receipts.

**Review exercise.** Alex administers Oak Hill and monitors Pine Hill. Switch to Pine Hill with an Oak Hill confirmation still open. Check that the name, organization, role and available actions update together. Cancel the stale confirmation and recheck authority before any new action. After sign-out, the next person should see no previous account details.

**Previous successful sign-in.** Consider showing the prior date, time and time zone privately in account settings with a way to report unfamiliar activity. On first use show “First sign-in.” A familiar time cannot establish that an account is safe. Leave retention and access rules open. Avoid collecting IP addresses just for this display and keep account activity separate from ballot records.

<a id="dashboard-filters"></a>
### What does “All my organizations” include?

**Proposed dashboard exercise.** User 1 manages elections 1 and 2 in Org 1 and election 3 in Org 2. User 2 manages elections 4 and 5 in Org 3. The names, modes and dates below are invented. The table combines both accounts for review only.

| Internal number | Organization | Election | [Mode](ROADMAP.md#rehearsal) | Voting status | Actual close (UTC) | Results |
|---|---|---|---|---|---|---|
| 5 | Org 3 | Board | Test | Closed | 3 May 2026, 18:00 | Practice only |
| 4 | Org 3 | Board | Live | Open | — | Pending |
| 3 | Org 2 | Officers | Live | Closed | 2 May 2026, 19:00 | Pending |
| 2 | Org 1 | Budget | Test | Draft | — | Practice only |
| 1 | Org 1 | Budget | Live | Closed | 1 May 2026, 20:00 | Published |

Show the mode in words even when color is available. A closed election can still await results. Show the scheduled end separately from the recorded close. Keep [funding](#support-options) separate and visible only to authorized staff.

| Search or filter | Expected internal numbers, newest created first |
|---|---|
| User 1 · All my organizations | 3, 2, 1 |
| User 1 · Org 2 | 3 |
| User 1 · Live and Closed | 3, 1 |
| User 2 · All my organizations | 5, 4 |
| User 2 · Board and Closed | 5 |
| User 2 · Direct request for Org 2 | Deny access without disclosing election details |

Apply current election permissions before building organization choices, search suggestions, counts and reports. Offer ascending and descending order. Here the numbers follow creation order. Use creation time with a stable ID to resolve equal timestamps if numbers are unavailable. Keep short numbers internal and retain the stable election ID in external links. Leave numbering scope open.

<a id="title-sort"></a>
#### Why did “With Voter IDs” appear before “aa20240301”?

Keep newest first as the proposed default. When an administrator selects **Election title**, ignore capitalization while sorting and preserve the spelling on screen.

| Direction | Expected order for four example titles |
|---|---|
| A–Z | aa20240301 1 → best xyz → What are good pizza toppings? → With Voter IDs 1 |
| Z–A | With Voter IDs 1 → What are good pizza toppings? → best xyz → aa20240301 1 |

**Check equal titles.** Keep “Board” and “board” together as distinct elections. Within each group, show the newest first in either direction, then use the stable election ID to break any remaining tie. Sort all authorized, filtered rows before dividing them into pages. Check that a report using the same settings gives the same order.

**Which alphabet?** With Polish sorting, expect Lublin → Lwówek → Łódź → Mielec. Compare “ŁÓDŹ” and “łódź” as equal for sorting, including equivalent Unicode spellings. Keep accents and distinct letters. Decide whether the dashboard uses the administrator’s language or the organization’s language and how to handle a missing preference.

<a id="quick-polls"></a>
### Rejected · Unverified quick polls as Secure STAR elections

**Scope decision.** Exclude the open-link quick poll from both election profiles. Do not offer a reduced-integrity election setting or promote poll responses to cast ballots. A [local sandbox](ROADMAP.md#sandbox-copies) may still use invented ballots without an account. Informal public opinion polling belongs outside this project.

**Two separate questions.** Who has authority to create and administer this election? What proves each voting entitlement was used at most once? Require evidence for both. A permanent voter account is one possible design choice. An invitation, email address or login alone does not establish both claims. Preserve ballot secrecy under [SEC-001](FSD.md#sec-001).

**Counterexamples for design review.** Two eligible residents share one network address. Both must be able to vote. One resident submits twice from different networks using the same entitlement. At most one ballot may count. An IP-only rule can fail both checks. See [RFC 6269 on address sharing](https://www.rfc-editor.org/rfc/rfc6269.html). A correct encrypted sum cannot repair an invalid electorate.

<a id="response-limit"></a>
#### What does a limit of 42 measure?

Count accepted responses. The same person could submit several. Try this as a classroom exercise with invented responses. The current [practice ballot](https://masiarek.github.io/star-secure-spec/practice.html) runs locally and collects nothing.

**Proposed wording for a shared demonstration**

> **Maximum responses** · 42
>
> Anyone with the link can respond more than once. This exercise closes after 42 accepted responses or when the facilitator ends it, whichever comes first.

Offer this choice only for a repeatable open-link exercise without a voter list. Use a positive whole number or choose **No response limit** explicitly. A very large number still sets a limit. A forecast of expected attendance should never close the exercise.

| Try this in the example | Expected observation |
|---|---|
| At 41, someone opens the page or submits an invalid response. | Still open with 41 accepted responses. |
| Two valid responses arrive together for the last place. | Accept exactly one and close in the same operation. Tell the other participant their response was excluded. |
| Submit again after automatic closure. | Show “Closed · 42 responses received.” The total stays at 42. |
| Start another round and end it manually at 17. | Keep 17 responses and record that the facilitator ended the round. |

**Ask the class.** Could 21 people each responding twice produce the same count as 42 people responding once? Could one person fill every slot? Yes to both. Report responses only. Distinct participants, turnout and quorum remain unknown. See [eligibility](#q-38) and [scheduled closing](#scheduled-status) for elections.

**Defer** automatic account provisioning, parent and subsidiary hierarchies, unrestricted cross-organization dashboards, branded links and ten-character naming rules. Revisit when a concrete workflow requires them. Holding an administrative role alone grants no voting entitlement, trustee share or right to open ballots.

**Affects.** FR-01.1, SEC-001 and SEC-007. These exercises are proposals outside active test coverage. Who can appoint a replacement if the only administrator is unavailable, and who checks that appointment?

<a id="q-37"></a>
## Q-37 · When does voting start?

**Proposed interaction.** Start a new scheduled election with empty dates. Selecting a time zone leaves both dates empty. After entry, show the local date, zone, UTC offset and corresponding UTC instant for both boundaries. Require review after a zone change. Reopening a saved draft on another device must preserve the chosen election schedule. A suggested date, the browser clock and a page refresh confer no permission to open voting.

**Exercise.** In America/New_York, 8 March 2026 at 02:30 does not exist. On 1 November 2026 at 01:30 the administrator must distinguish UTC−04:00 (05:30 UTC) from UTC−05:00 (06:30 UTC). The two choices are an hour apart. See [FT-31](TESTS.md#ft-31).

**Still open.** Decide whether manual opening is supported, which clock and event establish timely acceptance, how to handle submissions in progress at closing and who may authorize a change after opening. Preserve [FR-01.4](FSD.md#fr-01-4) for revisions after freeze and before voting.

<a id="scheduled-status"></a>
### Does finalizing an election start voting?

**No.** Finalizing freezes the setup. **Scheduled** tells voters when voting is due to start. **Open** means voting has actually begun.

**Proposed dashboard walkthrough.** Follow one rehearsal on 1 November 2026 in New York using the two-hour window from [FT-31](TESTS.md#ft-31). The clock moves back during voting. Keep **Test** visible throughout.

| Event | Dashboard label | What the voter sees |
|---|---|---|
| The organizer has yet to confirm which 01:30 to use. | Draft · Incomplete | Voting is unavailable. The organizer sees the missing choice. |
| The organizer confirms the window, freezes the setup and publishes it. Review is pending. | Finalized · Awaiting review | The proposed start time is visible. Voting is unavailable. |
| All required checks pass and the opening is authorized in advance. | Scheduled · Ready to run | Voting starts at 01:30 EDT (05:30 UTC). An early visit shows the opening time. |
| The authorized opening takes effect at 05:30 UTC. | Open · Running | Voting is available until 02:30 EST (07:30 UTC). |
| The clock shows 01:30 again at 06:30 UTC. | Open · Running | One hour remains. No second opening or duplicate opening notice occurs. |
| Voting closes at 07:30 UTC. | Closed · Results pending | New submissions stop. Results follow a separate release decision. |

**Try a failure.** Remove the opening approval before 05:30 UTC. When the start time arrives, show **Opening delayed** with the reason for administrators. Keep voting unavailable and withhold the “Voting is open” notice. Make the approval check and the change to Open one atomic step, serialized with approval revocation, so that a revocation arriving while the scheduler opens the election still keeps it closed. Record actual opening and closing times separately from the schedule. A delay grants no automatic extension.

**When should invitations go out?** Offer an advance notice at a chosen time, a notice when voting actually opens, or delivery on request where permitted. An advance message says “Voting is scheduled to start…” and includes the time zone. A message or link never opens voting. For a revised frozen schedule before voting, follow [FR-01.4](FSD.md#fr-01-4), cancel pending notices for the old ID and correct earlier announcements.

**Should 100% participation close voting early?** Keep the agreed closing time in this example. Two eligible co-owners might share one email address. Reaching every address cannot establish that every voting entitlement has been used. Any early-close rule would need separate review, including outstanding submissions and challenges.

These labels are a proposal for the [dashboard](#dashboard-filters). Keep [funding](#support-options) separate. The [practice ballot](https://masiarek.github.io/star-secure-spec/practice.html) can be reset at any time, and [open-link polls](#quick-polls) remain outside both election profiles.

<a id="copy-invitations"></a>
### I copied the election. Why did nobody receive an invitation?

Copying a draft and sending invitations are separate actions. Check whether the new election has an approved voter list, then check whether anyone scheduled and sent its notices.

**Proposed copy confirmation**

> Copy reviewed contest settings into a new draft? The voter list will be empty. No email addresses or invitations will carry over. An authorized roster manager can review current membership separately.

Follow the [rehearsal isolation check](ROADMAP.md#rehearsal). Give the draft a fresh ID and leave the source unchanged. Copy only approved template fields. Exclude private notes, contact fields, uploaded lists, recipient groups and links to the source roster. Check reusable text for embedded contact details before sharing a template.

<a id="copy-email-privacy"></a>
#### Can another administrator use the same membership list without seeing the addresses?

**Proposed default.** Permission to copy a template grants no access to its voters, even within the same organization. An administrator who can manage the new election may still lack permission to view, export or contact the previous electorate.

**Optional workflow for recurring elections.** Allow the organizer to request invitations for a specific draft. A roster manager authorized to use the current organization list for that election checks eligibility and approves the recipients, message, reply address and timing. The delivery service resolves addresses privately and sends individual notices. The organizer sees only the approved batch status. Restrict address corrections, bounce details and recipient exports to separately authorized staff. If private delivery cannot be enforced, leave reuse unavailable.

**What did the reviewer approve?** Bind approval to the destination organization and election, current [roster revision](GLOSSARY.md#roster-revision) (the version of the membership list), exact recipients, message, reply address and delivery window. Any change invalidates approval. Recheck eligibility and review all fields again, even if a roster change leaves the count unchanged.

**When can a send still be stopped?** Require a mail service that accepts each notice in the same indivisible operation that checks current permissions, eligibility, roster revision, approval, timing and whether the election still permits that notice. Opening notices require an open election. Cancellation or closure invalidates pending invitation approvals and stops all further invitations, including retries. Order that acceptance against revocations and roster changes. A revocation that takes effect before acceptance blocks the notice even if an earlier queue check passed. Stop every remaining notice on revocation. Report notices already accepted separately because they cannot be recalled. If the service cannot enforce this boundary, disable private delivery.

**What if two requests arrive together?** Reserve the request reference and its batch in one indivisible step before any work starts. A repeated reference returns the same status to an authorized requester. Reject changed inputs under that reference. Also match the election, notice purpose and scheduled event across requests. Replaying an opening or approved invitation under a fresh reference returns the existing batch. Keep each recipient’s history across approval changes.

**What if the connection drops?** Reserve one attempt per event and recipient before sending. Concurrent workers must obtain the same persistent reference for that attempt. The mail service accepts each reference at most once. After a timeout, reconcile with the service. Hold unknown outcomes for review, skip accepted notices and retry confirmed unaccepted attempts with the same reference while approval remains valid. Only an independently authorized recovery may create a new attempt after acceptance. Reserve it once against the failed attempt, even if two people authorize the retry together.

Apply [OWASP’s authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) on the server. Check permission for the source, destination and requested action on every request and again before dispatch. Deny cross-organization roster reuse. Withhold unauthorized addresses and membership details from browser responses, previews, exports, errors and logs. Masking a field on screen alone leaves the underlying data exposed.

**Try it with two administrators.** Alex manages the roster. Blair can copy the template only. Blair should see an empty draft with no source contacts, counts or list comparisons. A direct export request should fail without revealing membership. Give Blair permission to request delivery and have Alex approve a practice batch. Revoke that approval after the queue check but before the first mail-service acceptance. Expect zero messages in the test outbox. With fresh approval, check that the outbox receives the intended notices and Blair still cannot retrieve addresses. Repeat with a different organization and expect denial.

Who may approve reuse and which delivery summaries may be shared remain open. Keep the detailed exercise below for a reviewer authorized to compare both rosters and inspect delivery records.

**Trainer exercise.** Use five invented members and a local test outbox with external delivery disabled. One member leaves and another joins. Ask the trainee to identify the two changes even though the total stays at five.

| What the administrator sees | What to check next |
|---|---|
| Copied draft · 0 contacts | Have the authorized roster manager verify eligibility, confirm four returning members and one newcomer, exclude the departing member and add the five reviewed synthetic contacts to the draft. Approve the notice for opening and finalize the practice setup. |
| Finalized · 5 recipients · 0 queued | Check the selected notice and its trigger. With delivery set to **When voting opens**, zero is expected until the [authorized opening](#scheduled-status). |
| Open · 5 due · 0 queued | Flag all five as missing from the queue. Check the invitation setting, election ID and scheduling history before retrying. |
| 5 queued · 0 attempts | Check whether the delivery service has processed the queue. Avoid creating a second batch. |
| 5 attempts · 4 accepted by the test mail service · 1 bounced | Inspect the bounce for that recipient only. Service acceptance leaves inbox receipt unknown. |

**Bounce exercise.** For a confirmed temporary bounce, authorize one new attempt for that recipient after the delay. Expect six attempts for five intended recipients. For a permanent bounce, stop sending to the failed address. Independently verify a corrected destination through [verified recovery](#missing-invitation), update the roster and review the revised list. Obtain fresh approval for the corrected recipient and every other still-eligible pending recipient, including any newly eligible members. Exclude departed members and previously successful deliveries. Reconcile unknown outcomes before resuming. Keep the original voting entitlement. Never send a usable credential to a shared inbox.

**Interrupt the exercise.** Lose the first request acknowledgement and submit it again. Expect one batch. Lose the delivery acknowledgement after two notices are accepted. Confirm those two acceptances and three non-acceptances with the test service before resuming. Expect five acceptances in total. Repeat with a revocation after the first two acceptances and expect only those two. Repeating the opening event should add zero notices. Keep delivery records separate from voting activity. A “Has voted” column cannot tell an administrator whether anyone received an invitation.

<a id="q-38"></a>
## Q-38 · Does a private invitation make an election secure?

**Recommendation for remote research.** Describe the entry route under “How voters reach the ballot”. Avoid a High, Medium or Low integrity switch. Every route must meet the same [eligibility and secrecy requirements](FSD.md#sec-001). The credential protocol remains open.

**Setup exercise.** Replace the historical High, Medium and Low labels with three questions. Which link do voters open? Who creates, knows and can replace each credential? How many votes can count for one entitlement? A system-generated personal link can be forwarded. A shared page can still require individual authentication. A limit of ten submissions on an unrestricted link could mean one visitor tried ten times. See [who can see results](#results-viewing) for the separate disclosure decision.

**Example.** Everyone in the HOA can visit `/m/oak-hill/board-2027`. The organization and election identifiers together locate the sign-in page. They are public and identical for everyone. An individual access key is separate. If it is a membership number, treat it as an identifier. Never use an address, membership number or existing school username as a secret.

| Proposed route | Review decision |
|---|---|
| Shared page with individual authentication | Study this first. Verify eligibility for this election separately from the public address. |
| Individual invitation link | Study delivery and recovery. A forwarded invitation can reach another person. Keep secrets out of logs, analytics and receipts. |
| Administrator knows every access key and password | Reject. An administrator could submit the only counted ballot for an absent member. A duplicate check would still pass. |
| Open link with unrestricted submissions | [Rejected for election use](#quick-polls). Keep synthetic exercises separate. |

<a id="shared-contacts"></a>
### How many votes does one email address represent?

**Start with the governing rule.** A voting entitlement is permission to have one vote counted in a specified contest. The eligibility record ID distinguishes entitlements on the private roster. A contact address delivers notices. A label helps recipients recognize a notice. None of these fields alone authorizes casting. Never copy the roster ID onto a ballot, receipt or public election record.

| Synthetic HOA rule | Roster and notices | Expected result |
|---|---|---|
| One entitlement per member | Two members share one inbox. Keep two distinct eligibility records. | Both may vote independently. Shared inbox access alone cannot authorize either member. |
| One entitlement per unit | Two authorized contacts receive notices for one unit. | Keep one entitlement. Concurrent submissions must produce at most one accepted cast. Never issue a spare vote to spoil later. |
| One member requests email and text | Two delivery channels refer to the same eligibility record. | Resending or adding a channel creates zero additional entitlements. |

**Before opening**, reject duplicate entitlement IDs in the same contest. Resolve who may act for joint owners and how conflicting claims are handled under the governing rules. Never silently decide ownership by who clicks first. Keep these eligibility checks separate from voter registration. See [AT-22](TESTS.md#at-22).

**Credential custody.** Study system-generated credentials hidden from administrators. Hiding a field on screen is insufficient if one operator can export secrets, change recipients or reset access unchecked. Review issuance, delivery, support tools and recovery together. Independent voter authentication and dispute handling remain open questions.

<a id="blank-roster-lines"></a>
### Why did four pasted addresses produce five voter rows?

An extra line break may look like an extra contact. Try this proposed check with an empty practice roster.

1. Paste `voter01@example.invalid` through `voter04@example.invalid`, one per line. Repeat with a final Enter, then with blank lines and spaces between entries. Try both Unix and Windows line endings.
2. Expect **4 contacts to review** each time. Trim surrounding whitespace and skip empty lines before assigning any IDs. Blank input alone should show zero contacts and disable **Add**. Previewing sends nothing and leaves the roster unchanged.
3. Replace the third address with `voter03`. Preserve the original line numbers, flag the malformed entry and let the organizer correct it before adding the batch. After correction and confirmation, expect four contacts and no blank record.

**What if a row already has a voter ID?** A spreadsheet row containing `member03` and a blank email has information. Preserve that row. Flag the missing address if email is required, or check the selected alternative delivery channel. Never shift the next address up to fill the gap. Reconcile [voting entitlements](#shared-contacts) separately before issuing invitations.

<a id="missing-invitation"></a>
**A voter missed the invitation. Should support show the access key?**

**Reject “Show Access Key” for a secret that lets someone vote.** Suppose support reveals just one member’s key and then locks the email address. If that key alone opens the ballot, the operator can still cast the member’s only vote. A record of who viewed the key helps investigate the incident after the fact.

**Proposed recovery exercise.** Resend the notice to the previously verified destination without showing the secret to support. If the voter has lost access to that destination, require independent verification before changing it. A destination that others can read, such as a shared family or office inbox, does not identify one voter. Never deliver a usable credential there: use a member-specific delivery or recovery method instead ([shared contacts](#shared-contacts)). Test that a replacement invalidates the old credential and preserves the original voting entitlement. Check that neither the support screen nor its activity log contains the secret.

**Assistance is a separate question.** A voter without a computer may need an accessible voting channel. A request for help gives support no authority to choose or cast on the voter’s behalf.

**When does the right to vote end?** Opening an invitation or viewing a ballot leaves the entitlement available. A challenge permits a fresh attempt. A confirmed CAST ends voting under [FR-03.5](FSD.md#fr-03-5). No editing after cast. If the response is lost, [resolve the pending attempt](#q-35) before authorizing another. A replacement credential must never create a second entitlement.

**What can each check establish?**

- HTTPS with TLS protects the connection. A compromised endpoint can still mishandle a selection. See [NIST authentication threats](https://pages.nist.gov/800-63-4/sp800-63b/security/).
- Homomorphic encryption supports combining encrypted scores. It cannot determine whether an eligible voter supplied a score.
- A [signed receipt](FSD.md#sec-002) lets the voter check a record fingerprint. Verify CAST status and the [complete tally](FSD.md#sec-003) separately. A private results URL alone proves none of these.
- Limit participation records to an authorized purpose. Keep voter identities, invitation data and credentials out of ballot records. Review timing, exports, logs and receipt lookups together for links to voters. An administrator dashboard needs separate disclosure rules.

**Open review.** Who independently checks enrollment and credential reissue? What evidence detects an administrator redirecting an invitation to themselves? How can reviewers reconcile eligible participation without reconstructing who cast which ballot? See [AT-20](TESTS.md#at-20) and [AT-21](TESTS.md#at-21).

## Ideas worth trying

- **A reference counter and verifier in [STAR Toy](https://masiarek.github.io/star-toy/)** that runs every case in [the data](data/README.md) and every mutated report, so a reviewer can watch each check pass or fail.
- **A JSON Schema** for [expected results](data/expected.json) and, later, for the election record, checked automatically on every change.
- **Extend the [traceability check](traceability/RTM.md)** to record independent review evidence when available.
- **Mutation testing for verifiers.** Change one field of the honest record at a time; a verifier must reject every change. This generalizes AT-03c.
- **A transparency log for SEC-008**: an append-only Merkle log, as in Certificate Transparency, whose checkpoints independent witnesses cosign.
- **A "what this proves" card** on every receipt-check and verifier screen, saying in one line what was checked and what was not ([NFR-05](FSD.md#nfr)).

<a id="design-sources"></a>
## Acknowledgments and design examples

Thank you to the [Condorcet.Vote](https://condorcet.vote/en) team for ideas about [organizer sign-in](#organizer-sign-in). The [STAR Secure provider setup guide](help/provider-setup.md#acknowledgments) credits the specific examples. Their [terms dated 7 December 2026](https://condorcet.vote/en/terms-of-use) also prompted the [exercise on changes during voting](#terms-of-use).

Thank you to the BetterVoting contributors who documented the following cases. The links record earlier proposals and reports. The answers above describe STAR Secure’s own design questions.

| STAR Secure topic | What prompted the exercise |
|---|---|
| [Release and audit](#disclosure-review) | [Time for review before publication](https://github.com/Equal-Vote/bettervoting/issues/500) and [contacting voters about ballots](https://github.com/Equal-Vote/bettervoting/issues/499) |
| [Hybrid voting](#hybrid-voting) | [Two ways to vote](https://github.com/Equal-Vote/bettervoting/issues/515) and [ballot imports](https://github.com/Equal-Vote/bettervoting/issues/723) |
| [Organizations](#q-36) | [One or several organizations per account](https://github.com/Equal-Vote/bettervoting/issues/493) |
| [First visit](#administrator-registration) | [Try before registering](https://github.com/Equal-Vote/bettervoting/issues/496), [a demo election](https://github.com/Equal-Vote/bettervoting/issues/872) and [a shareable registration link](https://github.com/Equal-Vote/bettervoting/issues/525) |
| [Getting help](#voter-contact) | [A contact for voters](https://github.com/Equal-Vote/bettervoting/issues/498) and [support for unusual elections](https://github.com/Equal-Vote/bettervoting/issues/529) |
| [Administrator dashboard](#managed-elections) | [Temporary polls](https://github.com/Equal-Vote/bettervoting/issues/482), [recognizing the active account](https://github.com/Equal-Vote/bettervoting/issues/526) and [sorting titles](https://github.com/Equal-Vote/bettervoting/issues/502) |
| [Editing a profile](#edit-profile) | [An unexpected redirect to Keycloak and a stalled page](https://github.com/Equal-Vote/bettervoting/issues/617), closed in February 2025 |
| [Counting responses](#response-limit) | [Repeat submissions under a shared link](https://github.com/Equal-Vote/bettervoting/issues/501) |
| [Scheduling](#q-37) | [Different date suggestions in Chrome and Safari](https://github.com/Equal-Vote/bettervoting/issues/324), closed after reviewers could no longer reproduce the issue, and [scheduled versus open](https://github.com/Equal-Vote/bettervoting/issues/497) |
| [Copying an election](#copy-invitations) | [Copying voter addresses](https://github.com/Equal-Vote/bettervoting/issues/630) and [five missing invitations](https://github.com/Equal-Vote/bettervoting/issues/631), addressed in [pull request 633](https://github.com/Equal-Vote/bettervoting/pull/633) |
| [Voter access](#q-38) | [An extra blank row](https://github.com/Equal-Vote/bettervoting/issues/625) and [a discussion of ballot security](https://github.com/Equal-Vote/bettervoting/issues/93#issuecomment-1972481957) |
