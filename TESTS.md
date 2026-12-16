# Acceptance tests

Under the [two research profiles](FSD.md#scope), paper, polling-place and managed-device procedures apply only to P. Remote profile E requires independent cast evidence even without paper.

Use [synthetic data](data/README.md) only.
The arithmetic cases can be checked by hand.
Security tests are specifications for a future implementation.
Record the configuration, evidence, observed result and independent reviewer for each run.
An unavailable control is untested and blocks approval.

[Traceability matrix](traceability/RTM.md) · [Acceptance plan](testing/ACCEPTANCE.md) · [Requirements Lab lesson 5](https://masiarek.github.io/requirements-guide/#testing)

**Every rejection needs an acceptance.**
A verifier or control that rejects everything would pass every rejection test, so require a positive control before executing each negative case. Begin from complete, consistent synthetic evidence and vary one condition per run unless the test explicitly combines faults. Record missing fixtures as blockers.

**Method.** T is a test, I an inspection of documents or procedures, A an analysis, and D a demonstration in front of observers.

[Compare AT-03, AT-03a, AT-03b and AT-18 side by side](ELECTIONGUARD.md#one-ballot-two-different-questions).

## Security tests

| Test | Requirement | Method | Exercise | Required observation |
|---|---|---|---|---|
| <a id="at-01"></a>AT-01 | SEC-001 | T, A | Trace a challenge and replacement across check-in, receipt lookup and logs. Attempt a second cast. | No identity join under the declared model. Exactly one cast accepted. |
| <a id="at-02"></a>AT-02 | SEC-002 | T | Check a matching receipt for B17, a changed fingerprint for K92, and K92's correct receipt. | B17 matches but is shown as challenged. The changed K92 fingerprint is flagged. K92's correct receipt matches and is shown as cast. The receipt signature verifies. No lookup claims that the tally is valid. |
| <a id="at-03"></a>AT-03 | SEC-003 | T | Verify the honest base record. | VERIFIED: scores 15, 18 and 6, preferences Ash 3 and Birch 2, winner Ash. |
| <a id="at-03a"></a>AT-03a | SEC-003 | T | Run `both_rounds_substitution` with the original commitments and valid hashes. | Reject the score aggregate mismatch despite a count of 5. |
| <a id="at-03b"></a>AT-03b | SEC-003 | T | Run `runoff_only_substitution` with correct scores. | Reject the directional aggregate mismatch despite unchanged finalists. |
| <a id="at-03c"></a>AT-03c | SEC-003 | T | Separately omit one cast and duplicate another, invalidate an opening proof, alter the finalists, invent a tie resolution or change the winner. | Reject each inconsistent report independently. |
| <a id="at-04"></a>AT-04 | SEC-004 | T | Request one cast opening or an aggregate the disclosure policy does not allow. Then request the aggregates it allows. | Deny the first two and record the incident without disclosing selections. Open the allowed aggregates normally. |
| <a id="at-05"></a>AT-05 | SEC-005 | T | Submit score 6, or a preference bit contradicting valid scores. Then submit the valid ballots 0-0-0 and 5-5-5. | Refuse each invalid ballot before casting. Accept both valid ballots, with no preference between any pair. |
| <a id="at-06"></a>AT-06 | SEC-006 | T | Present fewer distinct trustees than required, then repeat one trustee's contribution. Then present exactly the threshold. | Neither of the first two authorizes an opening. The threshold of distinct trustees opens an allowed aggregate. |
| <a id="at-07"></a>AT-07 | SEC-007 | D | Have one administrator request and approve closure. Then have two different authorized people do it. | No transition with one person. Closure with two. |
| <a id="at-08"></a>AT-08 | SEC-008 | T | Give two witnesses incompatible close records, then identical ones. | Flag the conflicting histories and block certification. Accept the identical ones. |
| <a id="at-09"></a>AT-09 | SEC-009 | T | Present one authorization twice at the same time, then in another election. | One local acceptance and no acceptance in the other election. |
| <a id="at-10"></a>AT-10 | SEC-010 | I | Review all cast receipt fields, voter exports, published challenges and audit outputs. | No choices or transferable openings on receipts. A recorded list of remaining coercion channels, including pattern voting. |
| <a id="at-11"></a>AT-11 | SEC-011 | I | Omit custody evidence, or present a retired key for new use. Then present a key with complete evidence. | Block approval or key use respectively. Approve the complete one. |
| <a id="at-12"></a>AT-12 | SEC-012 | T | Interrupt after a durable cast and before acknowledgement. Recover and retry. | Exactly one cast survives. Block resumption if reconciliation fails. |
| <a id="at-13"></a>AT-13 | SEC-013 | T | Compare a signed release with a differing independent rebuild, then with a matching one. | Block deployment pending resolution. The matching rebuild clears only the reproducibility check. |
| <a id="at-14"></a>AT-14 | SEC-014 | A | Correlate synthetic pollbook timestamps with publication order, support logs and restored backups. | Any reliable linkage fails review. Document uncertainty and assumptions. |
| <a id="at-15"></a>AT-15 | SEC-015 | I | Review a proposed indefinite archive with no disclosure analysis. | Withhold publication approval. Then supply an approved retention policy and disclosure review and confirm this objection clears. |
| <a id="at-16"></a>AT-16 | SEC-016 | T | Give two verifiers, built by separate teams from the published specification only, the honest record and every mutated record in this plan. | Both match each independently specified expected verdict, including the reasons for rejecting or withholding verification. Agreement alone is insufficient. |
| <a id="at-17"></a>AT-17 | SEC-017 | A, T | Review how each device obtains encryption randomness. Then let a party who knows the device's secrets try to recover choices from published commitments. | No recovery. A design in which the device chooses randomness freely and unchecked fails review. |
| <a id="at-18"></a>AT-18 | SEC-018 | T | Run `disposition_swap`: the published record marks B17 as cast and K92 as challenged, with every aggregate and proof recomputed to match. | Arithmetic is consistent, and the verdict is still REJECTED because the outside evidence for K92's cast contradicts the record. Without that evidence the verdict is INCOMPLETE, never VERIFIED. |
| <a id="at-19"></a>AT-19 | SEC-019 | D | If the tie protocol uses a random draw, run the draw for the `cutoff` case in front of observers. | Observers recompute the same result from the published inputs. No party could choose the inputs after the tie was known. |

## Functional checks

Each row defines the input and expected observation for one test ID. Run each listed variant separately. The precondition is the approved synthetic configuration for the test, with all unrelated checks satisfied. These are specifications for future runs.

| Test | Requirement | Method | Exercise | Required observation |
|---|---|---|---|---|
| <a id="ft-01"></a>FT-01 | FR-01.1, FR-01.2, FR-01.3 | I, T | Check a complete signed context before opening, then omit each mandatory field in turn. | Observers retrieve the same authenticated context before voting. Every omission prevents opening. |
| <a id="ft-02"></a>FT-02 | FR-01.4, FR-01.5 | T, I | Reorder candidates before voting. Compare the old ID with a fresh authenticated ID. Inspect the withdrawal policy. | Reject reuse. Accept a refrozen context with a new ID and a prior withdrawal rule. Record Q-12 as open for its substance. |
| <a id="ft-03"></a>FT-03 | FR-01.6 | T | Declare N = 3 and toy order 1019. Compare maximum casts M = 203 and 204. | 1015 is representable. Reject 1020. Check the capacity condition only. |
| <a id="ft-04"></a>FT-04 | FR-02.1, FR-02.2 | T | Enter 0, 3, 5. Replace the first score with blank, 1.5, −1 or 6. | Allow the complete integer vector. Require correction of each invalid vector before commitment. |
| <a id="ft-05"></a>FT-05 | FR-02.3, FR-02.4 | D | Review 0, 3, 5 using audio, correct 3 to 4 and print. | Review and readable paper agree on 0, 4, 5 in candidate order. No stale value remains. |
| <a id="ft-06"></a>FT-06 | FR-02.5, FR-02.6 | D, A | Compare cast and challenge interaction traces up to fingerprint display. Inspect input channels. | Commitment precedes the decision. No precommit choice signal exists in the reviewed interfaces. Document unexamined channels. |
| <a id="ft-07"></a>FT-07 | FR-03.1, FR-03.2, FR-03.7 | T | Close with one valid external cast record, then omit its evidence, leave it pending or add a conflicting challenge. | Only the first may close normally. No unsupported cast. Pending or conflicting states block closure. |
| <a id="ft-08"></a>FT-08 | FR-03.3, FR-03.4, FR-03.5 | T, I | Challenge B17, attempt to cast it, then start a replacement. Separately attempt a second vote or challenge after K92 is cast. | Only B17 opens, its paper is spoiled and excluded. Replacement uses fresh commitment and randomness. Both terminal states resist change. No second attempt after cast. |
| <a id="ft-09"></a>FT-09 | FR-03.6, FR-04.2 | T | Count base with J60 abandoned and B17 challenged. | Five casts. One abandonment reported separately under the agreed procedure. Neither excluded row contributes. |
| <a id="ft-10"></a>FT-10 | FR-04.1 | I, T | Compare independently signed closing records, then remove one required witness signature. | Identical signed snapshots pass. Missing required evidence prevents VERIFIED. |
| <a id="ft-11"></a>FT-11 | FR-04.2, FR-04.3, FR-04.4, FR-04.7, FR-04.8, FR-04.11 | T | Count base and the mixed case. Compare all published fields with [answers](data/expected.json). | Base totals 15, 18, 6. Birch and Ash advance. Ash wins 3 to 2 with zero neither. Mixed includes one neither. |
| <a id="ft-12"></a>FT-12 | FR-04.5, FR-04.6, FR-04.9, FR-04.10 | T | Run runoff, cutoff, all_equal, scored_runoff_tie and empty independently. | Exactly two tied leaders advance. Cutoff and three tied leaders stop before runoff. Equal preferences give no winner. Empty takes precedence over zero totals. Match every expected field. |
| <a id="ft-13"></a>FT-13 | FR-05.1, FR-05.2, FR-05.3, FR-05.6 | D | Run two independent verifiers and reconcile matching paper under the audit plan. | Separate arithmetic, completeness and paper findings support VERIFIED. Certification remains a separate authorized decision. |
| <a id="ft-14"></a>FT-14 | FR-05.4, FR-05.5 | T | Remove required witness evidence, supply contradictory paper, then combine both conditions. | INCOMPLETE, REJECTED, REJECTED respectively. Preserve findings and block certification in all three runs. |
| <a id="ft-15"></a>FT-15 | FR-06.1, FR-06.2, FR-06.3 | T | At one site compare five check-ins, six activations, one challenge followed by replacement, five casts, one spoiled and five cast papers. Then remove a cast paper. | Explain the extra activation. Initially balance all records. Report the missing paper as a difference of one and block certification. |
| <a id="ft-16"></a>FT-16 | FR-07.1 | I | Compare the pre-opening results with the configuration inventory and boundary catalogue. Omit one device configuration. | Complete publication covers every configuration and case before opening. Missing coverage fails readiness. |
| <a id="ft-17"></a>FT-17 | FR-07.2, FR-07.3 | D, A | Simulate random device selection during voting. Challenge all scripted ballots. Inspect test markers and totals. | All challenges check out and add zero casts. A distinguishable test-only mode fails review. |
| <a id="ft-18"></a>FT-18 | FR-08.1, FR-08.2 | D | Interrupt device, network and record service separately. Reconcile one emergency and one provisional batch. | Continue on paper. Publish distinct batch counts with no double count. Admission rules await Q-13. |
| <a id="ft-19"></a>FT-19 | FR-08.3, FR-05.4 | D | Supply fewer trustees than the threshold but intact paper. | No cryptographic opening or VERIFIED label. Record the paper determination separately. Final authority remains blocked pending ADR-03. |
| <a id="ft-20"></a>FT-20 | FR-09.1, FR-09.2, FR-09.3 | D, T | Submit forged evidence, genuine missing fingerprint, wrong status and failed challenge check. | Log four reports. Flag forgery, escalate supported discrepancies and publish counts and resolutions without cast choices. |
| <a id="ft-21"></a>FT-21 | FR-04.3, FR-04.7, FR-04.8, SEC-003 | T | Run same_totals_x and same_totals_y separately. Then give X the preference report from Y. | Both score 10, 11, 0. X elects Ash 2–1. Y elects Birch 1–0 with two neither. Reject the transplanted report. |
| <a id="ft-22"></a>FT-22 | SEC-004, SEC-005, FR-04.6 | T, A | With scores 5, 4, 0 compare truthful A/B indicators with reversed bits. For 4, 4, 0 try one nonzero bit. Request openings for an unrelated pair and after a cutoff tie under the draft policy. | Only (1,0) for the first comparison and (0,0) for equality are valid. Reject contradictory bits even when each is binary. Deny both opening requests. Proof vectors still required. |
| <a id="ft-23"></a>FT-23 | SEC-005, FR-04.7 | T, A | In same_totals_y first check Y03's truthful indicators (0,1). Then give Y03, which scores Ash 0 and Birch 1, the indicators (1,1). Check that each bit is 0 or 1 and that the counts add up to at most M. Then check consistency with Y03's scores. | The truthful (0,1) passes every check. With (1,1) both weaker checks pass: every bit is binary, and the counts 1 and 1 add up to 2, below M = 3. Birch's 1–0 win has become a tie. A per-ballot exclusivity check also rejects (1,1). Use FT-22 to test a reversal that passes exclusivity. Proof vectors still required. |
| <a id="ft-24"></a>FT-24 | SEC-005, FR-04.7 | T, A | For each of the 36 [score pairs](QUESTIONS.md#q-21-review) test all four binary indicator pairs in the precomputed design. Separately change the ballot context or candidate order while retaining the original proof. | Accept exactly the 36 truthful combinations with valid evidence. Reject 108 inconsistent pairs and every misbound proof. Cryptographic vectors and execution remain pending. |
| <a id="ft-25"></a>FT-25 | SEC-004, SEC-014 | A | Review the [101 and 100 ballot reports](QUESTIONS.md#q-21-review) together, a unanimous group and a control with only the mixed 101 ballot report. | Identify the excluded preference and unanimity disclosure. The mixed control alone cannot identify the excluded preference without auxiliary information. Record policy gaps under Q-08. |
| <a id="ft-26"></a>FT-26 | SEC-003, SEC-004 | T | Freeze STAR's published tie protocol ([Q-03](QUESTIONS.md#q-03)). Cast two ballots scoring Ash 5, Birch 4, Cedar 0 and Ash 3, Birch 4, Cedar 0. Verify the record with its valid five-star opening, then with an opening of a different aggregate in its place. Then run scored_runoff_tie with a five-star opening added. | Totals 8, 8, 0 and a 1–1 runoff trigger the five-star opening: Ash 1, Birch 0, so Ash wins. Accept the valid opening. Reject the substituted one. In scored_runoff_tie the score totals 8 and 4 settle the tie, so reject the five-star opening as untriggered. |
| <a id="ft-27"></a>FT-27 | FR-01.1, FR-05.2, FR-05.3, FR-05.4 | T | Run E with complete evidence and no paper. Repeat in P with missing paper. Attempt to relabel P as E after opening. | Only E reports paper NOT_APPLICABLE. P stays INCOMPLETE. Reject the profile change. |
| <a id="ft-28"></a>FT-28 | FR-03.2, FR-06.1, FR-06.2, FR-08.1, SEC-018 | D | In E interrupt a submission before acknowledgement. Retry and reconcile with one external acceptance, then repeat without evidence. | Count once with valid evidence. Without it show pending, withhold CAST and report incomplete evidence at close. |
| <a id="ft-29"></a>FT-29 | FR-05.2, FR-05.4, FR-05.5 | A | In P provide a convincing runoff comparison for Ash and Birch but omit the evidence that Birch advanced over Cedar. Then supply paper totals placing Cedar strictly ahead of Birch for second. | Missing finalist evidence yields INCOMPLETE. Contradictory evidence yields REJECTED. Preserve the discrepancy and escalate under the audit plan. |

## Non-functional checks

| Test | Requirement | Method | Exercise | Required observation |
|---|---|---|---|---|
| <a id="nt-02"></a>NT-02 | NFR-02 | T, A | With consenting representative participants, use 3, 6 and 10 candidate mock contests. Compare unchanged trials with a single seeded screen or paper discrepancy. | Report detection fractions by medium and size, false alarms, completion times and withdrawals. No usability pass until study design and thresholds are approved. |
| <a id="nt-03"></a>NT-03 | NFR-03 | T | For fixed hardware and build measure encryption, proof creation and verification at M and N. Repeat at the agreed workload. | Compare each duration with its approved budget. Missing hardware, workload or budget blocks assessment. |
| <a id="nt-06"></a>NT-06 | FR-01.6, NFR-03 | A, T | Follow the [BV2181 study](CAPACITY.md) with synthetic workloads at 61 candidates. Check the configured limit and one above it. | The precomputed design gives 3,721 ciphertexts per ballot, 1,123,742 for 302 and 1,186,999 for 319. Reject out-of-profile inputs before costly processing. Require measured budgets for any performance pass. |
| <a id="nt-04"></a>NT-04 | NFR-04 | D | Schedule verification, reconciliation, audit and dispute resolution against a declared deadline. Simulate completion before, at and after it. | Only completion strictly before the deadline meets the requirement. Jurisdiction and calendar must be selected first. |
| <a id="nt-05"></a>NT-05 | NFR-05 | D | Show receipt match, mismatch and all three verifier verdicts. Ask users to describe what each establishes. | Each message states the check, limitation and next action. A receipt match implying certification fails. Record comprehension errors separately. |

<a id="nt-01"></a>NT-01 was retired with [NFR-01](FSD.md#retired) on 2026-12-14. Its ID is not reused.
