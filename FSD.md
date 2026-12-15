# Functional specification · Single-winner STAR

Draft 0.1 covers a supervised election with a voter-verifiable paper record and an independently checked encrypted tally. Remote voting and multi-winner contests are outside scope. All requirements are proposed. None has passed system validation.

## Election lifecycle

1. **FR-01 · Configure.** Before voting, freeze and authenticate the election ID, contest, ordered candidate IDs, scoring rules, tie policy, capacity, trustee roster, verification keys, proof suite and audit procedure. Reject an incomplete configuration. Changes require a new election context.
2. **FR-02 · Vote.** Accept one integer from 0 through 5 per candidate. Show all scores for accessible review and correction before commitment. This draft requires explicit scores including zero. Bind the encrypted ballot before the voter chooses cast or challenge.
3. **FR-03 · Decide.** Permit exactly one terminal disposition per commitment. A challenge discloses the synthetic or testable selection and encryption evidence for that attempt only. A replacement after challenge requires a fresh commitment and fresh randomness. No replacement after cast. Account for abandoned attempts separately. Block closure on unresolved attempts or conflicting decisions.
4. **FR-04 · Count.** Freeze one witnessed record at close. Sum scores over accepted casts. Advance exactly two highest scorers. If a tie spans the cutoff, stop with UNRESOLVED_TIE. A tie between the top two alone advances both. Each ballot favors the higher-scored finalist or neither on equality. More preferences wins. Equal preferences yield UNRESOLVED_TIE. Zero casts yield NO_BALLOTS. Neither status names a winner. This conservative tie policy is specific to this draft.
5. **FR-05 · Review.** Require independent verification and reconciliation with the voter-verifiable paper trail under a predeclared audit procedure. Preserve discrepancies for adjudication. Never certify automatically. Missing evidence yields INCOMPLETE, contradictory evidence yields REJECTED. Both block certification.

## Security requirements

<a id="sec-001"></a>
### SEC-001 · Voter identity and ballot unlinkability

The system shall verify eligibility and prevent duplicate counted votes while preserving ballot unlinkability under a documented threat model. The design shall address shared identifiers, timing, logging, receipt lookups and replacement ballots.

<a id="sec-002"></a>
### SEC-002 · Ballot integrity

The voter shall receive independently retainable evidence that binds the receipt to the encrypted record. The verification interface shall distinguish a fingerprint match from confirmation of cast status and verification of the final tally.

<a id="sec-003"></a>
### SEC-003 · Independent tally verification

The system shall publish sufficient evidence for an independent verifier to check the eligible ballot set, exclusion of challenged ballots, inclusion of each eligible cast ballot exactly once, encrypted totals, decryption proofs, finalist selection, tie resolution and the winner without opening individual cast ballots.

**Acceptance test.** Substitute challenged B17 for cast K92 while leaving the published records untouched. The verifier must reject the tally even though the total count and all individual hashes match. Repeat the substitution in the runoff alone to check that both rounds are verified.

### Additional mandatory controls

| ID | The system shall |
|---|---|
| SEC-004 | Prohibit individual cast openings and suppress unauthorized partial tallies. |
| SEC-005 | Verify proofs of score ranges and consistency of every encrypted preference with those scores. |
| SEC-006 | Require distinct authorized trustees meeting the approved threshold and verify each contribution. |
| SEC-007 | Separate authorization, publication, decryption and audit roles. Require independent approval of critical transitions. |
| SEC-008 | Bind the final record to independently witnessed checkpoints and detect conflicting views. |
| SEC-009 | Bind each authorization to one election and enforce atomic single-use casting without publishing voter identities. |
| SEC-010 | Exclude vote choices and transferable opening evidence from cast receipts. Document residual coercion risks. |
| SEC-011 | Document and independently witness key generation, custody, recovery, retirement and destruction. |
| SEC-012 | Recover only to an authenticated consistent state and reconcile all accepted casts before resumption. |
| SEC-013 | Verify signed release provenance and independently reproduced builds before use. |
| SEC-014 | Minimize metadata and test for linkage across logs, publication batches, backups and support systems. |
| SEC-015 | Assess retained ciphertext exposure and future cryptanalysis before publication. Require an approved retention and disclosure policy. |

[Threat assumptions](THREAT-MODEL.md) · [Proof obligations](HE.md) · [Test matrix](TESTS.md)
