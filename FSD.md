# Functional specification · Single-winner STAR

Draft 0.3 studies one single-winner STAR contest. Voters score candidates electronically, review their scores and cast or challenge an encrypted ballot. Independent reviewers check both rounds.
This draft covers synthetic exercises only. No binding election is authorized.
All requirements are proposed.
None has passed system validation.
Undecided points link to [open questions](QUESTIONS.md), and terms are defined in the [glossary](GLOSSARY.md).

<a id="goals"></a>
[Project map](PROCESS.md) · [User stories](requirements/STORIES.md) · [Traceability matrix](traceability/RTM.md) · [Learn to write requirements](https://masiarek.github.io/requirements-guide/#write)

## Goals

| ID | Goal | Main requirements |
|---|---|---|
| G-1 | **Software independence.** An undetected change in software cannot cause an undetectable change in the outcome. | FR-02, FR-05, SEC-003 |
| G-2 | **Evidence-based outcome.** The election publishes evidence that lets anyone check the outcome without trusting the election office. | SEC-003, SEC-008, SEC-016 |
| G-3 | **Ballot secrecy.** No one learns how an identifiable voter voted, and no voter can prove to someone else how they voted. | SEC-001, SEC-004, SEC-010, SEC-014 |
| G-4 | **Review.** The voter can review and correct each score before the ballot is committed. In profile P the paper record shows every score in human-readable form. Each receipt check says in plain language what it proves. Narrowed from "vote, review and check independently" when NFR-01 was [retired](#retired). | FR-02.3, FR-02.4, NFR-05 |
| G-5 | **Continuity.** No eligible voter is turned away because a device or a cryptographic service fails. | FR-08, SEC-012 |

## Scope

[Election, contest, race or seat? See the HOA glossary example.](GLOSSARY.md#contests)

**Primary profile E · Electronic voting.** A voter can participate remotely on a personal computer, tablet or phone. No supervised polling place, vendor machine, printer, scanner or paper record is required. Verifiers need independent evidence of which ballots were cast and how both rounds were counted.

**Secondary profile P · Supervised voting with paper.** Voters check a human-readable paper record. Officials preserve it for reconciliation and a [risk-limiting audit](QUESTIONS.md#q-09), a random hand check that can expand to a full count. [Phone-assisted counting](ROADMAP.md#phone-count) remains a separate mock-ballot experiment.

**Limits.** Choose one profile before opening. Both require the same encrypted tally checks. Electronic verification alone cannot establish voter intent on a compromised device, privacy at home or freedom from pressure. Software independence, secrecy and continuity remain research goals. See the [nine security questions](SECURITY-ASSURANCE.md) and [remote evidence gaps](QUESTIONS.md#q-35).

[Bloc STAR is planned as a future extension](ROADMAP.md#bloc). It does not change this single-winner baseline.

**Rejected for Secure STAR elections.** [Account-free quick polls with an unverified organizer and open voting](QUESTIONS.md#quick-polls). An IP address cannot establish voter eligibility or a unique voting entitlement.

**Out of scope.** Mixed profiles within one election, mail voting, multi-winner STAR, write-in candidates, ballots with several contests, and voter registration.
Several of these are legal requirements in real elections ([Q-11](QUESTIONS.md#q-11)).

**Undecided.** Who marks the paper ([Q-02](QUESTIONS.md#q-02)), provisional and emergency ballots ([Q-13](QUESTIONS.md#q-13)) and the target jurisdiction ([Q-19](QUESTIONS.md#q-19)).

## Roles

**Who runs the election?** Identify the responsible body separately from the people it authorizes. See [Q-36 on organizations and delegated authority](QUESTIONS.md#q-36) for a proposed handover exercise. Multi-organization administration remains deferred.

| Role | Does | Must never |
|---|---|---|
| Voter | Scores, reviews, casts or challenges, and may check the receipt | — |
| Poll worker (P) | Checks voters in, activates a device for one attempt, keeps ballot accounting | See choices or link a voter to an attempt |
| Election administrator | Configures and freezes the election context, opens and closes the polls | Decrypt anything or approve their own critical transition |
| Trustee | Holds one key share and joins authorized openings | Join an opening outside the disclosure policy |
| Witness | Cosigns checkpoints of the election record and compares views | — |
| Verifier | Anyone who runs verifier software on the public record | — |
| Auditor | Reviews independent evidence and runs the paper audit in P | — |
| Certifying authority | Decides certification from the reported verdicts | Certify automatically |

<a id="status-values"></a>
## Status values

The count and the review answer different questions, so they report separate values.

| Field | Value | Meaning |
|---|---|---|
| Outcome | DECIDED | The count names one winner. |
| Outcome | UNRESOLVED_TIE | The tie protocol cannot name a winner, so no winner is named. |
| Outcome | NO_BALLOTS | The cast set is empty, so no winner is named. |
| Verdict | VERIFIED | Every required check passed on complete evidence. |
| Verdict | INCOMPLETE | Some required evidence is missing. |
| Verdict | REJECTED | Some evidence contradicts the report or other evidence. |

REJECTED takes precedence over INCOMPLETE.
Only VERIFIED permits certification, and even VERIFIED never certifies automatically.

## Election lifecycle

<a id="fr-01"></a>
### FR-01 · Configure

- <a id="fr-01-1"></a>**FR-01.1** Before voting, freeze and authenticate the election context including the profile, required evidence, election ID, contest, ordered candidate IDs, tie protocol, capacity, trustee roster and threshold, verification keys, proof suite, disclosure policy ([Q-08](QUESTIONS.md#q-08)) and audit procedure ([Q-09](QUESTIONS.md#q-09)).
- <a id="fr-01-2"></a>**FR-01.2** Reject an incomplete context. For scheduled voting, require explicit confirmation of the opening and closing instants and the named election time zone. Freeze and publish them with the context. Reject ambiguous or nonexistent times until resolved and require closing after opening. Browser defaults never authorize opening. See [Q-37](QUESTIONS.md#q-37).
- <a id="fr-01-3"></a>**FR-01.3** Publish the frozen context before the polls open, so that verifiers and observers can check it in advance.
- <a id="fr-01-4"></a>**FR-01.4** Any change before voting requires a new context with a new election ID.
- <a id="fr-01-5"></a>**FR-01.5** Predeclare what happens if a candidate withdraws after the freeze ([Q-12](QUESTIONS.md#q-12)).
- <a id="fr-01-6"></a>**FR-01.6** State the capacity as the maximum number of cast ballots M and of candidates N ([Q-17](QUESTIONS.md#q-17)).
  Reject a context whose encoding cannot represent a total of 5M ([HE step 4](HE.md#verifier-steps)).

<a id="fr-02"></a>
### FR-02 · Vote

- <a id="fr-02-1"></a>**FR-02.1** Accept one integer score from 0 through 5 for each candidate.
  The range is fixed by the STAR method, not configured.
- <a id="fr-02-2"></a>**FR-02.2** Require an explicit score for every candidate, including zero.
  This draft rule is under review ([Q-04](QUESTIONS.md#q-04)).
- <a id="fr-02-3"></a>**FR-02.3** Before commitment, show every score in an accessible review that lets the voter correct any of them.
- <a id="fr-02-4"></a>**FR-02.4** In P, provide a paper record that shows every score in human-readable form ([Q-02](QUESTIONS.md#q-02)).
- <a id="fr-02-5"></a>**FR-02.5** Encrypt and fingerprint the ballot, which commits it, before the voter chooses cast or challenge.
- <a id="fr-02-6"></a>**FR-02.6** Give the device no signal of the voter's choice between cast and challenge before it commits.

<a id="fr-03"></a>
### FR-03 · Decide

- <a id="fr-03-1"></a>**FR-03.1** Give each commitment exactly one disposition: CAST, CHALLENGED or ABANDONED.
- <a id="fr-03-2"></a>**FR-03.2** Record CAST only with evidence created outside the voting device, such as an independently authenticated acceptance record ([SEC-018](#sec-018)).
- <a id="fr-03-3"></a>**FR-03.3** A challenge reveals that attempt's selections and the encryption evidence needed to check its commitment, and nothing about any other attempt ([Q-06](QUESTIONS.md#q-06)).
  In P, mark its paper record as spoiled and keep it out of the ballot box.
- <a id="fr-03-4"></a>**FR-03.4** After a challenge, the voter may start a new attempt, which needs a fresh commitment with fresh randomness.
- <a id="fr-03-5"></a>**FR-03.5** After a cast, the voter cannot start another attempt in this election.
- <a id="fr-03-6"></a>**FR-03.6** Never count an abandoned attempt.
  Handle it under the predeclared rule ([Q-07](QUESTIONS.md#q-07)) and report abandoned attempts separately.
- <a id="fr-03-7"></a>**FR-03.7** Block closing while any attempt has no disposition or conflicting dispositions.

<a id="fr-04"></a>
### FR-04 · Count

[STAR Voting Education and Test-Case Library](https://masiarek.github.io/star-voting-library/) · [BetterVoting case mapping](testing/BPML.md#bettervoting-test-catalogue)

[How does the encrypted second round work?](RUNOFF.md) · [Discuss Q-21](QUESTIONS.md#q-21)

- <a id="fr-04-1"></a>**FR-04.1** At close, freeze one election record and have independent witnesses sign it.
- <a id="fr-04-2"></a>**FR-04.2** Count only the cast set.
- <a id="fr-04-3"></a>**FR-04.3** Add up each candidate's scores over the cast set.
- <a id="fr-04-4"></a>**FR-04.4** The two candidates with the highest totals become finalists.
- <a id="fr-04-5"></a>**FR-04.5** If exactly two candidates share the highest total, both become finalists.
- <a id="fr-04-6"></a>**FR-04.6** If the second finalist place cannot be filled without a tie, stop with UNRESOLVED_TIE before any runoff count is opened.
  This happens when three or more candidates share the highest total, or two or more share the second highest.
- <a id="fr-04-7"></a>**FR-04.7** Each cast ballot prefers the finalist it scored higher, or neither finalist if it scored them equally.
- <a id="fr-04-8"></a>**FR-04.8** The finalist preferred on more ballots wins.
- <a id="fr-04-9"></a>**FR-04.9** If both finalists are preferred on equally many ballots, stop with UNRESOLVED_TIE.
- <a id="fr-04-10"></a>**FR-04.10** An empty cast set yields NO_BALLOTS.
- <a id="fr-04-11"></a>**FR-04.11** Publish every candidate's score total. Publish the finalists' preference counts, including neither, only when a runoff occurs. Otherwise report no runoff and leave preferences null. If percentages are displayed, label the denominator and show an undefined percentage as unavailable when its denominator is zero. See [US-11](requirements/STORIES.md#from-a-library-example-to-a-requirement).

FR-04.6 and FR-04.9 are this draft's conservative tie policy.
STAR's published tie-breaker settles both cases from the ballots ([Q-03](QUESTIONS.md#q-03)).

<a id="fr-05"></a>
### FR-05 · Review

- <a id="fr-05-1"></a>**FR-05.1** Run independent verifiers on the frozen record ([SEC-016](#sec-016)).
- <a id="fr-05-2"></a>**FR-05.2** Check the cast set against independent disposition evidence. In P also reconcile the record with the voter-verifiable paper under the predeclared audit procedure ([Q-01](QUESTIONS.md#q-01), [Q-09](QUESTIONS.md#q-09)).
- <a id="fr-05-3"></a>**FR-05.3** For E label the paper check NOT_APPLICABLE. Never use this label for missing P evidence or as an overall verdict. Report arithmetic, evidence completeness and paper reconciliation separately, then combine them into one verdict under the [status rules](#status-values).
- <a id="fr-05-4"></a>**FR-05.4** Missing evidence yields INCOMPLETE, and contradictory evidence yields REJECTED.
  Both block certification.
- <a id="fr-05-5"></a>**FR-05.5** Preserve every discrepancy for adjudication.
- <a id="fr-05-6"></a>**FR-05.6** Never certify automatically.

<a id="fr-06"></a>
### FR-06 · Account

- <a id="fr-06-1"></a>**FR-06.1** Reconcile anonymous authorization counts, attempts and dispositions without linking identities to votes. In P also reconcile check-ins, activations and paper by site.
- <a id="fr-06-2"></a>**FR-06.2** The number of cast attempts must equal the independently evidenced cast count and, in P, the cast paper count.
- <a id="fr-06-3"></a>**FR-06.3** Report every difference and block certification until each one is explained.

<a id="fr-07"></a>
### FR-07 · Test

- <a id="fr-07-1"></a>**FR-07.1** Before the polls open, test every supported reference configuration with the synthetic cases, including every boundary case, and publish the results.
- <a id="fr-07-2"></a>**FR-07.2** In P during voting, take managed devices at random out of service and run scripted ballots on them that the devices cannot tell apart from real voting.
  Challenge every scripted attempt.
- <a id="fr-07-3"></a>**FR-07.3** No test attempt may ever enter the cast set of a real election. A [rehearsal](ROADMAP.md#rehearsal) may supply template fields only. Create a new draft with a fresh election ID and no inherited voting records, secrets or approvals.

<a id="fr-08"></a>
### FR-08 · Continue

- <a id="fr-08-1"></a>**FR-08.1** During an outage in E, show unresolved submissions as pending until independent evidence settles them. Prevent duplicate casts and silent switches to paper. In P, continue on emergency paper ballots.
- <a id="fr-08-2"></a>**FR-08.2** In P, emergency and provisional ballots enter the record by a predeclared route as separately reported batches ([Q-13](QUESTIONS.md#q-13)).
- <a id="fr-08-3"></a>**FR-08.3** If fewer trustees than the threshold can take part, report any P paper determination separately and leave cryptographic verification INCOMPLETE unless contradictory evidence requires REJECTED. Certification remains blocked pending [ADR-03](architecture/DESIGN.md#decisions) ([Q-10](QUESTIONS.md#q-10)).

<a id="fr-09"></a>
### FR-09 · Dispute

- <a id="fr-09-1"></a>**FR-09.1** Let a voter report a missing fingerprint, a wrong status or a failed challenge check without revealing the choices on a cast ballot.
- <a id="fr-09-2"></a>**FR-09.2** Log each report and resolve it from evidence.
  The signed receipt ([SEC-002](#sec-002)) lets a third party tell a true report from a false one.
- <a id="fr-09-3"></a>**FR-09.3** Publish the number of reports and how each was resolved.

## Security requirements

[Cross-reference to ElectionGuard 2.1.0](ELECTIONGUARD.md) maps these requirements to numbered verification checks and acceptance tests. The comparison is informative. It does not mandate a protocol or implementation language.

<a id="sec-001"></a>
### SEC-001 · Voter identity and ballot unlinkability

Both profiles require a [secret ballot](SECURITY-ASSURANCE.md#secret-ballot). No administrator setting may disclose individual cast choices. Withhold candidate and runoff totals until voting closes. Label withheld participation status accurately.
The system shall verify eligibility and prevent duplicate counted votes while preserving ballot unlinkability under a documented threat model.
The design shall address shared identifiers, timing, logging, receipt lookups and replacement ballots.
An election administrator acting alone shall be unable to obtain or issue sufficient credentials to cast on a voter’s behalf, including through recovery.
Public organization and election identifiers shall grant no voting authority.
Determine entitlements from the approved eligibility roster. Sharing a contact address shall not merge entitlements, and multiple notices shall never create extra entitlements. See [voter access and invitation delivery](QUESTIONS.md#q-38).
In supervised profile P, single-use device activation with ballot accounting may meet this without cryptographic credentials ([Q-05](QUESTIONS.md#q-05)).

<a id="sec-002"></a>
### SEC-002 · Ballot integrity

The voter shall receive independently retainable evidence that binds the receipt to the encrypted record.
The receipt shall carry a signature of the system, so that the voter can prove it was issued ([FR-09](#fr-09)).
Never expose individual cast scores in exports or return them through a receipt lookup. See [receipt and export examples](ROADMAP.md#receipt-exports).
The verification interface shall distinguish a fingerprint match from confirmation of cast status and from verification of the final tally.

<a id="sec-003"></a>
### SEC-003 · Independent tally verification

The system shall publish sufficient evidence for an independent verifier to check the cast set, the exclusion of challenged ballots, the inclusion of each cast ballot exactly once, the challenged openings, the encrypted totals, the decryption proofs, the finalists, the tie resolution and the winner, without opening individual cast ballots.
The verifier shall accept a complete, honest record.

**Design reference.** Microsoft Research, [ElectionGuard Design Specification v2.1.0 (PDF)](https://github.com/microsoft/electionguard/releases/download/v2.1/EG_Spec_2_1.pdf), Verification 9, equations (9.A) and (9.B), covers aggregation over recorded cast ballots.
[Compare the four expected verdicts](ELECTIONGUARD.md#one-ballot-two-different-questions) to see why STAR also requires independent disposition evidence.

**Acceptance test.** First verify the honest base record, which must pass.
Then substitute challenged B17 for cast K92 in the report while leaving the published records untouched.
The verifier must reject the tally even though the total count and all individual hashes match.
Repeat the substitution in the runoff alone to check that both rounds are verified.
Finally, swap the dispositions in the published record itself ([AT-18](TESTS.md#security-tests)).
The arithmetic then verifies, so only evidence of the dispositions ([SEC-018](#sec-018)), voter checks and in P the paper can catch it.

<a id="sec"></a>
### Additional mandatory controls

| ID | The system shall | Test |
|---|---|---|
| <a id="sec-004"></a>SEC-004 | Prohibit opening any individual cast ballot, and decrypt only the aggregates that the frozen disclosure policy allows ([Q-08](QUESTIONS.md#q-08)). | AT-04 |
| <a id="sec-005"></a>SEC-005 | Verify proofs that every score is in range and that every encrypted preference is consistent with those scores. | AT-05 |
| <a id="sec-006"></a>SEC-006 | Require distinct authorized trustees meeting the approved threshold, and verify each contribution ([Q-10](QUESTIONS.md#q-10)). | AT-06 |
| <a id="sec-007"></a>SEC-007 | Separate authorization, publication, decryption and audit roles, and require independent approval of critical transitions. | AT-07 |
| <a id="sec-008"></a>SEC-008 | Bind the final record to independently witnessed checkpoints and detect conflicting views. | AT-08 |
| <a id="sec-009"></a>SEC-009 | Bind each authorization to one election and enforce atomic single-use casting without publishing voter identities. | AT-09 |
| <a id="sec-010"></a>SEC-010 | Exclude vote choices and transferable opening evidence from cast receipts, and document the remaining coercion risks, including pattern voting through audits and published challenges. | AT-10 |
| <a id="sec-011"></a>SEC-011 | Document and independently witness key generation, custody, recovery, retirement and destruction. | AT-11 |
| <a id="sec-012"></a>SEC-012 | Recover only to an authenticated consistent state, and reconcile all accepted casts before resuming. | AT-12 |
| <a id="sec-013"></a>SEC-013 | Verify signed release provenance and independently reproduced builds before use. | AT-13 |
| <a id="sec-014"></a>SEC-014 | Minimize metadata and test for linkage across logs, publication batches, backups and support systems. | AT-14 |
| <a id="sec-015"></a>SEC-015 | Assess the exposure of retained ciphertexts to future cryptanalysis before publication, and require an approved retention and disclosure policy ([Q-14](QUESTIONS.md#q-14)). | AT-15 |
| <a id="sec-016"></a>SEC-016 | Publish a record format and verifier specification complete enough for independently built verifiers to reach the same verdict on every record ([Q-15](QUESTIONS.md#q-15)). | AT-16 |
| <a id="sec-017"></a>SEC-017 | Prevent a voting device from hiding choices in encryption randomness, proofs or fingerprints. | AT-17 |
| <a id="sec-018"></a>SEC-018 | Back each CAST, CHALLENGED and ABANDONED disposition with evidence created outside the voting device, so that a swapped or suppressed disposition in the published record is detectable. In profile E, where no paper can expose a suppressed ballot, reconcile the complete set of independently authenticated acceptance records ([FR-03.2](#fr-03-2)) with the published commitments and dispositions in both directions: every acceptance appears as exactly one CAST, and no ABANDONED or CHALLENGED commitment has an acceptance. | AT-18 |
| <a id="sec-019"></a>SEC-019 | If the tie protocol ends in a random draw, use a predeclared procedure whose result anyone can recompute and no party can choose ([Q-03](QUESTIONS.md#q-03)). | AT-19 |

<a id="nfr"></a>
## Non-functional requirements

| ID | Requirement |
|---|---|
| <a id="nfr-02"></a>NFR-02 | **Usability evidence.** Before any deployment proposal, measure with representative voters how often they notice a wrong score on the review screen and, in P, on the paper, and how long voting takes for 3, 6 and 10 candidates. |
| <a id="nfr-03"></a>NFR-03 | **Capacity.** At the configured maximum M and N, encryption, proofs and verification finish within stated times on stated hardware ([Q-17](QUESTIONS.md#q-17)). |
| <a id="nfr-04"></a>NFR-04 | **Timeliness.** Verification, reconciliation, audit and dispute handling finish before the legal certification deadline. |
| <a id="nfr-05"></a>NFR-05 | **Plain language.** Every receipt check and verifier result says in plain language what was checked and what was not. |

<a id="retired"></a>
## Retired requirements

Retired IDs are never reused. Their former text is in the git history.

- <a id="nfr-01"></a>NFR-01 · Accessibility. Retired on 2026-12-14 at the owner's request, with its test NT-01. [G-4](#goals) was narrowed to match.

[Threat model](THREAT-MODEL.md) · [Proof obligations](HE.md) · [Test matrix](TESTS.md) · [Open questions](QUESTIONS.md) · [Glossary](GLOSSARY.md)
