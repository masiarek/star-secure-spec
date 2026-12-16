# Related voting projects

Use this directory to find examples when a requirement is unclear. The [STAR Secure FSD](FSD.md) defines our draft behavior. These comparisons imply no partnership, dependency or security endorsement.

## BetterVoting · How should a voter experience STAR?

| Start here | Question to take back to the specification |
|---|---|
| [BetterVoting](https://bettervoting.com/) | Can a reader tell why the score leader lost the automatic runoff? |
| [Documentation](https://docs.bettervoting.com/) | Which terms do election organizers and voters see? Can they distinguish equal scores from a tied contest? |
| [Contribution guide](https://docs.bettervoting.com/contributions/0_contribution_guide.html) | How would a contributor describe a reproducible example for the upstream team? Keep upstream findings separate from our own test evidence. |
| [BetterVoting issue 493](https://github.com/Equal-Vote/bettervoting/issues/493) | If the administrator leaves, who can run the next election? See [Q-36](QUESTIONS.md#q-36) for our proposed checks. |
| [Equal-Vote/bettervoting source](https://github.com/Equal-Vote/bettervoting/) | Which object owns the candidate list, voting method and number of winners? |
| [STAR Voting Education and Test-Case Library](https://masiarek.github.io/star-voting-library/) | Which small example would expose a misleading result display? |

<a id="candidate-order"></a>
### Can the ballot change order without changing a vote?

[BetterVoting issue 335](https://github.com/Equal-Vote/bettervoting/issues/335) discussed fixed and randomized displays. This historical example raises a test question for Secure STAR. It adds no administrator setting or default to the FSD.

[Can the same draw also break a tie?](QUESTIONS.md#ballot-order-draw)

**Keep two orders distinct.** The [frozen election context](FSD.md#fr-01-1) lists candidate IDs in a fixed sequence for encryption and verification. A display policy determines which name the voter sees first. [Sandbox exercises](ROADMAP.md#sandbox-copies) use a repeatable order. Any future rotation policy needs separate review for accessibility, fairness and ballot secrecy.

| Synthetic exercise | Screen order | Scores entered by row | Expected scores by ID |
|---|---|---|---|
| Fixed display | A, B, C | 5, 1, 3 | A 5, B 1, C 3 |
| Alternate display | C, A, B | 3, 5, 1 | A 5, B 1, C 3 |

**Expected observation.** Keep each order stable through review and correction. In both attempts the review, accessible readout and challenged opening should agree by ID. A beats C in both comparisons. Saving the second row sequence as A 3, B 5, C 1 would silently change the vote. Compare decoded test values rather than randomized ciphertext bytes. Separately, [FT-24](TESTS.md#ft-24) checks a change to the authenticated context itself.

**Try it.** Follow [BV210 in the process map](testing/BPML.md#bettervoting-test-catalogue) to [US-11](requirements/STORIES.md#from-a-library-example-to-a-requirement). Ask a reader to explain why one of three cast ballots can also be 100% of expressed preferences. [UAT-06](testing/ACCEPTANCE.md#uat-06) records what the reader should understand.

<a id="terms"></a>
## Terminology · Election, contest or race?

Suppose a club selects a chair and a treasurer on the same day. The club holds one election with two contests. A candidate for chair competes only in the chair contest.

| STAR Secure concept | BetterVoting shared model | Boundary |
|---|---|---|
| Election | [Election](https://github.com/Equal-Vote/bettervoting/blob/5775de70d9964e28c175cde0ce129ba826fabca8/packages/shared/src/domain_model/Election.ts#L12-L24) contains a list of races. | STAR Secure currently scopes each election context to one contest. |
| Contest | [Race](https://github.com/Equal-Vote/bettervoting/blob/5775de70d9964e28c175cde0ce129ba826fabca8/packages/shared/src/domain_model/Race.ts#L20-L26) defines candidates, voting method and winner count. | The closest match is a single-winner STAR race. The chair and treasurer would be separate contests. |
| Scoring and runoff | Two counting stages within one STAR contest. | A runoff uses the same cast ballots. It creates no second contest or voter submission. |

The links pin the reviewed TypeScript definitions. Screen labels and database tables may differ. Keep election identity and contest identity distinct in the FSD. Review storage details only when a concrete interoperability requirement calls for it, such as importing results by contest. At that point, document source versions, field meanings, unsupported cases and an independently checked example before mapping fields.

## Helios · What can a voter check?

Read the [Helios voter FAQ](https://vote.heliosvoting.org/faq) for its ballot tracker, public verification and trustee explanations. Ask a voter what finding a tracker establishes. Then ask what additional evidence an independent observer would need to confirm the winner.

Apply those questions to [SEC-002](FSD.md#sec-002) and [SEC-003](FSD.md#sec-003). In STAR Secure, a matching fingerprint, a CAST disposition and verification of both rounds are separate observations. Try the challenged B17 receipt in [AT-02](TESTS.md#at-02). A match alone cannot settle the other two questions.

Helios is a comparison for explaining verification. The [encrypted STAR runoff](RUNOFF.md) still needs its own score-to-preference consistency argument. For proof obligations and aggregation, see the [ElectionGuard comparison](ELECTIONGUARD.md).

## When should an example become a requirement?

Identify the user and failure first. Reproduce the issue with invented inputs. Record a proposed rule and an observable acceptance criterion, then add a positive control and a counterexample. If the example only explains a different project's vocabulary, keep it here.

[Project map](PROCESS.md) · [Traceability matrix](traceability/RTM.md) · [Requirements Lab](https://masiarek.github.io/requirements-guide/)
