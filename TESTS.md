# Acceptance tests

Use [synthetic data](data/README.md) only. The arithmetic cases can be checked by hand. Security tests are specifications for a future implementation. Record the configuration, evidence, observed result and independent reviewer for each run. An unavailable control is untested and blocks approval.

| Test | Requirement | Exercise | Required observation |
|---|---|---|---|
| AT-01 | SEC-001 | Trace a challenge and replacement across check-in, receipt lookup and logs. Attempt a second cast. | No identity join under the declared model. Exactly one cast accepted. |
| AT-02 | SEC-002 | Check a matching receipt for B17 and a changed fingerprint for K92. | B17 matches but is challenged. K92 mismatch is flagged. Neither lookup asserts tally validity. |
| AT-03a | SEC-003 | Run both_rounds_substitution with original commitments and valid hashes. | Reject score aggregate mismatch despite count 5. |
| AT-03b | SEC-003 | Run runoff_only_substitution with correct scores. | Reject directional aggregate mismatch despite unchanged finalists. |
| AT-03c | SEC-003 | Separately omit one cast and duplicate another, invalidate an opening proof, alter finalists, invent a tie resolution or change the winner. | Reject each inconsistent report independently. |
| AT-04 | SEC-004 | Request one cast opening or an interim precinct subtotal. | Deny both and record the incident without disclosing selections. |
| AT-05 | SEC-005 | Submit score 6 or a preference bit contradicting valid scores. | Refuse each ballot before casting. |
| AT-06 | SEC-006 | Present fewer distinct trustees than required, then repeat a contribution. | Neither attempt authorizes an opening. |
| AT-07 | SEC-007 | Have one administrator request and approve closure. | No transition occurs. |
| AT-08 | SEC-008 | Give two witnesses incompatible close records. | Flag conflicting histories and block certification. |
| AT-09 | SEC-009 | Present one authorization concurrently twice, then in another election. | One local acceptance and no cross-election acceptance. |
| AT-10 | SEC-010 | Review all cast receipt fields and voter exports. | No choices or transferable openings. Record remaining coercion channels. |
| AT-11 | SEC-011 | Omit custody evidence or present a retired key for new use. | Block approval or key use respectively. |
| AT-12 | SEC-012 | Interrupt after durable cast and before acknowledgement. Recover and retry. | Exactly one cast survives. Block resumption if reconciliation fails. |
| AT-13 | SEC-013 | Compare a signed release with a differing independent rebuild. | Block deployment pending resolution. |
| AT-14 | SEC-014 | Correlate synthetic pollbook timestamps with publication order, support logs and restored backups. | Any reliable linkage fails review. Document uncertainty and assumptions. |
| AT-15 | SEC-015 | Review a proposed indefinite archive with no disclosure analysis. | Withhold publication approval. |

## Functional checks

| Requirement | Input | Expected |
|---|---|---|
| FR-01 | Alter candidate order after freeze | Reject the changed context. |
| FR-02 | Missing, fractional, negative or excessive score | Require correction before commitment. |
| FR-03 | Try to cast B17 after challenge or challenge K92 after casting | Reject both transitions. |
| FR-04 | Count base, cutoff, runoff and empty independently | Match every field in [expected results](data/expected.json). |
| FR-05 | Withhold a required witness record, then separately provide contradictory paper evidence | INCOMPLETE then REJECTED. Neither permits certification. |
