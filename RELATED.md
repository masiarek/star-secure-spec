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

<a id="review-or-receipt"></a>
### What does a 1 mean on the review screen?

[BetterVoting issue 518](https://github.com/Equal-Vote/bettervoting/issues/518) shows a voter deciding whether to submit. At this point the voter can still correct mistakes. Put the method in parentheses after each contest title and show what the voter selected in words. Only the STAR example is in the current single-contest draft.

| Before submission | Example review text |
|---|---|
| Club president (STAR Voting) | Alex Lee (North Chapter) — 2 stars · Alex Lee (South Chapter) — 5 stars · Sam Ortiz — 3 stars |
| Budget (Choose one · Plurality) | You selected “Yes — approve.” |
| Party venue (Approval Voting) | You approved Garden Hall and River Room. Library Hall was unselected. |

For STAR, keep every score, including zero. For a choose-one question, show “No” or “Abstain” only when the voter chose that answer. A blank contest can say “No selection.” For approval, an unchecked venue tells us only that it received no approval. The voter’s reason is unknown.

**Try a correction.** Use [the two Alex Lees](#candidate-labels). Change South Chapter’s score from 5 to 4. Check that the screen and audio each report 4 for South and 2 for North. Offer **Edit scores** and **Continue to cast or challenge** under the [review procedure](FSD.md#fr-02-3).

**After casting**, provide the [signed receipt](FSD.md#sec-002). Explain separately whether the encrypted record matches, whether it was cast and whether the tally was verified. Keep selections out of the receipt, email and lookup page. See [receipt examples](ROADMAP.md#receipt-exports).

<a id="candidate-labels"></a>
### What if two candidates have the same name?

[BetterVoting issue 504](https://github.com/Equal-Vote/bettervoting/issues/504) shows three rows labeled “aaa” with scores of 2, 5 and 3. Even if the software records every score correctly, how could the voter tell who received the five?

**Proposed setup check.** Allow people to share a name. Before freezing a contest, flag indistinguishable ballot labels in every setup path, including imports. Highlight all affected rows and preserve the organizer’s entries.

> Rows 1 and 2 both say “Alex Lee.” Add a distinguishing detail voters will recognize, or remove the extra row if you entered the same candidate twice.

**Worked example.** Suppose the club approves chapter names for this purpose. Keep one stable ID per candidate within the contest. Show the full label wherever voters need to distinguish candidates.

| Candidate ID | Ballot and review label | Example score |
|---|---|---|
| A | Alex Lee (North Chapter) | 2 |
| B | Alex Lee (South Chapter) | 5 |
| C | Sam Ortiz | 3 |

Repeat the example in [display order](#candidate-order) C, A, B. Enter 3, 2, 5. The review screen, audio readout and paper where applicable should still give South Chapter’s Alex Lee five stars. Check that the published totals identify both Alex Lees separately. Keep individual scores off the voter’s receipt.

**Review questions.** Would capitalization, extra spaces or equivalent Unicode spellings hide a duplicate? Can both labels still be distinguished on a narrow screen and when read aloud? Flag possible collisions for review without merging records. The same label in a different contest is a separate case.

[FR-01.1](FSD.md#fr-01-1) covers ordered IDs. Decide which distinguishing details are permitted and how to authenticate the mapping from each ID to its displayed and spoken labels. As a check, swap just the two chapter labels while keeping the IDs fixed. A review of the IDs alone would miss the error.

<a id="candidate-order"></a>
### Can the ballot change order without changing a vote?

[BetterVoting issue 335](https://github.com/Equal-Vote/bettervoting/issues/335) discussed fixed and randomized displays. This historical example raises a test question for Secure STAR. It adds no administrator setting or default to the FSD.

[BetterVoting issue 621](https://github.com/Equal-Vote/bettervoting/issues/621) describes an organizer surprised to see names shuffled after entering them in the order drawn by lot. **Proposed practice default — Keep order as entered.** Show this choice beside the candidates, with **Shuffle for this exercise** off. Preview the order before confirming. Alphabetical sorting would also change a drawn sequence.

**Trainer check.** Draw C, A, B and enter that order. Ask a second administrator to reopen the draft. Both previews should show C, A, B even if their [dashboard preferences](QUESTIONS.md#admin-preferences) differ. Select shuffle explicitly for a separate rehearsal and explain why the next preview could still show C, A, B. A testing switch such as `FORCE_DISABLE_RANDOM_CANDIDATES` should never silently override the reviewed contest policy. Leave any binding election default open.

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

<a id="condorcet-vote"></a>
## Condorcet.Vote · What can we recalculate?

The [technical guide](https://condorcet.vote/en/technical-documentation) separates the setup, the records used in a count and an independent calculation. See the [project repositories](https://github.com/CondorcetVote), the [tally library](https://github.com/julien-boudry/Condorcet) and [CryptoVote](https://github.com/CondorcetVote/cryptoVote). No cryptographic suite or service is selected here.

**Try a translation.** A voter gives Vanilla 5 and Chocolate 4. Another gives Vanilla 5 and Chocolate 0. Both rank Vanilla first in a two-choice contest. The [Condorcet Election Format](https://github.com/CondorcetVote/CondorcetElectionFormat) captures that ranking but loses four stars if used alone. Rankings can inform a Ranked Robin exercise. For STAR keep the [original marks and score rules](data/star-ballot/index.md).

**Separate two questions.** The [STAR Voting Room checker](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/room.html#check) can recompute a practice outcome from a saved totals file. With optional ballot rows it can add up individual scores too. Neither file proves that the correct ballots were included. See [SEC-018](FSD.md#sec-018) and [SEC-003](FSD.md#sec-003) for the research questions about accepted ballots and verification.

For the organizer experience, try [two sign-ins by one officer](QUESTIONS.md#organizer-sign-in) and [a change of terms during voting](QUESTIONS.md#terms-of-use). For ranked ballots, compare the [two Copeland scoring scales](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/index.html#compare-the-count-with-condorcet-php) and [reserved characters in each file format](data/star-ballot/index.md#condorcet).

<a id="cryptovote"></a>
### What would we change for STAR Secure?

[CryptoVote at revision b435f12](https://github.com/CondorcetVote/cryptoVote/tree/b435f12034972502dcc7687648da400533f80b60) describes a **ring signature**. A verifier can check that a member of a list of keys signed a message without learning which one. An election-specific tag lets a service recognize repeat use of that key. The service still has to prevent two acceptances, and enrollment has to prevent two keys granting the same person two votes.

**Keep the testing idea.** Give the command-line and browser programs the same invented records and an answer checked by hand. Change one fact and check the reason for the verdict. A reviewer should be able to identify the source revision, [locked dependencies](https://github.com/masiarek/star-secure-spec/blob/main/phase1/Cargo.lock), [build steps and examples](phase1/README.md#reproduce-the-checks). Publishing code alone cannot establish which build a voter received. Two builds of the same verifier still need [independent review](QUESTIONS.md#q-15).

**Change the evidence.** CryptoVote describes readable ballots and an optional proof of who controls a voting key. Its authors report no independent audit at this revision. For [secret STAR ballots](FSD.md#sec-001), keep individual cast scores private and exclude transferable evidence of a vote from [receipts](FSD.md#sec-010). A valid signature alone cannot establish that the [encrypted runoff agrees with the scores](QUESTIONS.md#q-21) or that [all accepted ballots were counted](FSD.md#sec-018). Test [challenges and replacement keys](QUESTIONS.md#remote-authorization) before considering a credential design.

<a id="open-source"></a>
### Which components are worth studying?

[Condorcet.Vote’s component list](https://condorcet.vote/en/open-source) separates several jobs. These are comparisons for review. Phase 1 uses its own plaintext counter and verifier.

| Component | What we could learn or try | Limit |
|---|---|---|
| [Condorcet PHP](https://github.com/julien-boudry/Condorcet) | Compare the same head-to-head results under several ranked methods. | STAR still needs the original stars to pick finalists. |
| [curve25519-dalek](https://github.com/dalek-cryptography/curve25519-dalek) | Study the arithmetic behind CryptoVote if a reviewed protocol requires it. | The [choice of protocol](QUESTIONS.md#q-20) remains open. |
| [ElephStamp](https://github.com/CondorcetVote/Elephstamp) | A completed [OpenTimestamps proof](https://condorcet.vote/en/technical-documentation/timestamping) gives outside evidence that a particular file existed by a certain time. | Confirmation may take hours. It cannot decide whether a particular ballot arrived before closing. |
| [Caddy](https://caddyserver.com/docs/quick-starts/static-files) | A future rehearsal could serve public demonstration files on a machine we control with [HTTPS](https://caddyserver.com/docs/automatic-https), which protects the connection. | Hosting, election operations and evidence of ballot acceptance are separate decisions. Keep private files outside the published directory. |

**Try two histories.** Two observers save different closing records for the same election. Both files could have valid timestamps. [AT-08](TESTS.md#at-08) requires comparing the copies and blocking certification on disagreement. Retain independent copies first. Evaluate timestamps only as additional evidence for a public checkpoint. Leave ballot data and voter identifiers out of the timestamping service.

<a id="star-voting-alpha"></a>
## STAR Voting Platform · Can two tied leaders have a clear winner?

**Yes.** When exactly two candidates share first place, [both advance](FSD.md#fr-04-5). We still need to compare their scores on each ballot. Try [two groups with identical score distributions](RUNOFF.md#same-distributions). One elects B and the other elects A.

The [counting code in James Masland’s Rust prototype](https://github.com/jaymasl/star-voting-v0.1/blob/5fb95cb694485dd9fb6408bf016abe86215c434e/shared/src/star_logic.rs#L179-L201) stops when the two leaders have identical score distributions. Alpha v0.1, last changed in December 2024, returned `FirstPlaceTie` for both groups before comparing the finalists on each ballot.

Thanks to James Masland for the [score distribution display](https://github.com/jaymasl/star-voting-v0.1/blob/5fb95cb694485dd9fb6408bf016abe86215c434e/frontend/src/render_results.rs#L198-L236) that prompted this check. Our [Phase 1 test](phase1/README.md#trace-from-a-module-to-a-requirement) also checks that the verifier rejects a report copied from one group to the other.

## Helios · What can a voter check?

Read the [Helios voter FAQ](https://vote.heliosvoting.org/faq) for its ballot tracker, public verification and trustee explanations. Ask a voter what finding a tracker establishes. Then ask what additional evidence an independent observer would need to confirm the winner.

Apply those questions to [SEC-002](FSD.md#sec-002) and [SEC-003](FSD.md#sec-003). In STAR Secure, a matching fingerprint, a CAST disposition and verification of both rounds are separate observations. Try the challenged B17 receipt in [AT-02](TESTS.md#at-02). A match alone cannot settle the other two questions.

Helios is a comparison for explaining verification. The [encrypted STAR runoff](RUNOFF.md) still needs its own score-to-preference consistency argument. For proof obligations and aggregation, see the [ElectionGuard comparison](ELECTIONGUARD.md).

## When should an example become a requirement?

Identify the user and failure first. Reproduce the issue with invented inputs. Record a proposed rule and an observable acceptance criterion, then add a positive control and a counterexample. If the example only explains a different project's vocabulary, keep it here.

[Project map](PROCESS.md) · [Traceability matrix](traceability/RTM.md) · [Requirements Lab](https://masiarek.github.io/requirements-guide/)
