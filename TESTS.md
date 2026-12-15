# Acceptance tests

Use [synthetic data](data/README.md) only.
The arithmetic cases can be checked by hand.
Security tests are specifications for a future implementation.
Record the configuration, evidence, observed result and independent reviewer for each run.
An unavailable control is untested and blocks approval.

**Every rejection needs an acceptance.**
A verifier or control that rejects everything would pass every rejection test, so each rejection is paired with an acceptance that must succeed on honest input.

**Method.** T is a test, I an inspection of documents or procedures, A an analysis, and D a demonstration in front of observers.

[Compare AT-03, AT-03a, AT-03b and AT-18 side by side](ELECTIONGUARD.md#one-ballot-two-different-questions).

## Security tests

| Test | Requirement | Method | Exercise | Required observation |
|---|---|---|---|---|
| AT-01 | SEC-001 | T, A | Trace a challenge and replacement across check-in, receipt lookup and logs. Attempt a second cast. | No identity join under the declared model. Exactly one cast accepted. |
| AT-02 | SEC-002 | T | Check a matching receipt for B17, a changed fingerprint for K92, and K92's correct receipt. | B17 matches but is shown as challenged. The changed K92 fingerprint is flagged. K92's correct receipt matches and is shown as cast. The receipt signature verifies. No lookup claims that the tally is valid. |
| AT-03 | SEC-003 | T | Verify the honest base record. | VERIFIED: scores 15, 18 and 6, preferences Ash 3 and Birch 2, winner Ash. |
| AT-03a | SEC-003 | T | Run `both_rounds_substitution` with the original commitments and valid hashes. | Reject the score aggregate mismatch despite a count of 5. |
| AT-03b | SEC-003 | T | Run `runoff_only_substitution` with correct scores. | Reject the directional aggregate mismatch despite unchanged finalists. |
| AT-03c | SEC-003 | T | Separately omit one cast and duplicate another, invalidate an opening proof, alter the finalists, invent a tie resolution or change the winner. | Reject each inconsistent report independently. |
| AT-04 | SEC-004 | T | Request one cast opening or an aggregate the disclosure policy does not allow. Then request the aggregates it allows. | Deny the first two and record the incident without disclosing selections. Open the allowed aggregates normally. |
| AT-05 | SEC-005 | T | Submit score 6, or a preference bit contradicting valid scores. Then submit the valid ballots 0-0-0 and 5-5-5. | Refuse each invalid ballot before casting. Accept both valid ballots, with no preference between any pair. |
| AT-06 | SEC-006 | T | Present fewer distinct trustees than required, then repeat one trustee's contribution. Then present exactly the threshold. | Neither of the first two authorizes an opening. The threshold of distinct trustees opens an allowed aggregate. |
| AT-07 | SEC-007 | D | Have one administrator request and approve closure. Then have two different authorized people do it. | No transition with one person. Closure with two. |
| AT-08 | SEC-008 | T | Give two witnesses incompatible close records, then identical ones. | Flag the conflicting histories and block certification. Accept the identical ones. |
| AT-09 | SEC-009 | T | Present one authorization twice at the same time, then in another election. | One local acceptance and no acceptance in the other election. |
| AT-10 | SEC-010 | I | Review all cast receipt fields, voter exports, published challenges and audit outputs. | No choices or transferable openings on receipts. A recorded list of remaining coercion channels, including pattern voting. |
| AT-11 | SEC-011 | I | Omit custody evidence, or present a retired key for new use. Then present a key with complete evidence. | Block approval or key use respectively. Approve the complete one. |
| AT-12 | SEC-012 | T | Interrupt after a durable cast and before acknowledgement. Recover and retry. | Exactly one cast survives. Block resumption if reconciliation fails. |
| AT-13 | SEC-013 | T | Compare a signed release with a differing independent rebuild, then with a matching one. | Block deployment pending resolution. Allow it after the matching rebuild. |
| AT-14 | SEC-014 | A | Correlate synthetic pollbook timestamps with publication order, support logs and restored backups. | Any reliable linkage fails review. Document uncertainty and assumptions. |
| AT-15 | SEC-015 | I | Review a proposed indefinite archive with no disclosure analysis. | Withhold publication approval. |
| AT-16 | SEC-016 | T | Give two verifiers, built by separate teams from the published specification only, the honest record and every mutated record in this plan. | Both return the same verdict for every record. |
| AT-17 | SEC-017 | A, T | Review how each device obtains encryption randomness. Then let a party who knows the device's secrets try to recover choices from published commitments. | No recovery. A design in which the device chooses randomness freely and unchecked fails review. |
| AT-18 | SEC-018 | T | Run `disposition_swap`: the published record marks B17 as cast and K92 as challenged, with every aggregate and proof recomputed to match. | Arithmetic is consistent, and the verdict is still REJECTED because the outside evidence for K92's cast contradicts the record. Without that evidence the verdict is INCOMPLETE, never VERIFIED. |
| AT-19 | SEC-019 | D | If the tie protocol uses a random draw, run the draw for the `cutoff` case in front of observers. | Observers recompute the same result from the published inputs. No party could choose the inputs after the tie was known. |

## Functional checks

| Requirement | Method | Input | Expected |
|---|---|---|---|
| FR-01.2 | T | Leave the tie protocol out of the context. | Reject the context as incomplete. |
| FR-01.4 | T | Alter the candidate order after the freeze. | Reject the changed context. |
| FR-01.6 | T | Configure M so that 5M reaches the group order of a toy encoding. | Reject the context. |
| FR-02.1 | T | Missing, fractional, negative or excessive score. | Require correction before commitment. |
| FR-02.5, FR-02.6 | D | Look for any way to choose cast or challenge before the fingerprint is shown. | There is none. |
| FR-03.4, FR-03.5 | T | Try to cast B17 after its challenge, or challenge K92 after its cast. | Reject both transitions. |
| FR-03.7 | T | Try to close while one attempt has no disposition. | Closing is blocked. |
| FR-04 | T | Count `base`, `cutoff`, `runoff`, `empty` and `scored_runoff_tie` independently. | Match every field in the [expected results](data/expected.json). |
| FR-05.4 | T | Withhold a required witness record, then separately provide contradictory paper evidence, then do both at once. | INCOMPLETE, then REJECTED, then REJECTED. None permits certification. |
| FR-06.2 | T | Remove one cast paper record from the ballot box before closing. | Reconciliation reports a difference of one and blocks certification. |
| FR-07.2, FR-07.3 | D | Run scripted ballots on a device taken from service during voting. | Every scripted attempt is challenged and checks out. None enters the cast set. |
| FR-08.1 | D | Fail a device in the middle of voting. | Voting continues on emergency paper. The batch is reported separately. |
| FR-09.2 | T | File a report with a forged receipt, then with a genuine receipt whose fingerprint is missing from the record. | The forgery fails the signature check. The genuine report is escalated and published. |
