# Design boundaries and decisions

Under the [two research profiles](../FSD.md#scope), paper, polling-place and managed-device procedures apply only to P. Remote profile E requires independent cast evidence even without paper.

[Project map](../PROCESS.md) · [Encrypted tally obligations](../HE.md) · [Threat model](../THREAT-MODEL.md) · [Open questions](../QUESTIONS.md)

## Information flow

This is a logical model for review. It defines neither a wire format nor an approved protocol.

| Boundary | Receives and produces | Check before proceeding |
|---|---|---|
| Configuration → witnesses | Election context, ordered candidates, policies and signed snapshot | Freeze one complete version. A changed context needs a new ID. |
| Check-in → voting | Authority for one eligible session | Account for replacements without joining identity to selection records. Credential design is open. |
| Review → commitment | Explicit scores, accessible review, readable paper, encrypted commitment and fingerprint | Commit before the decision. Keep individual cast scores outside public records. |
| Decision → record | Commitment reference, terminal state and independent evidence | Require one terminal state and consistent evidence. Keep spoiled paper separate. |
| Witnesses → verifier | Frozen context, closing snapshot, proofs, dispositions, authorized openings and report | Establish the record and reconstruct the cast set before recomputing either round. |
| Paper custody → auditor | Batch inventory, counts, comparison results and discrepancies | Reconcile independently and preserve adjudication evidence. |
| Reviews → authority | Arithmetic, completeness, paper findings and reasons | Distinguish count outcome from verification verdict and certification decision. |

## State rules

| From | Event | Result or rejection |
|---|---|---|
| Draft | Correct a score | Remain editable until commitment. |
| Committed | Cast with independent evidence | CAST. No new attempt for this voter in this election. |
| Committed | Challenge with independent evidence | CHALLENGED. Verify disclosure, spoil paper and permit a fresh attempt. |
| Committed | Abandon under declared rule | ABANDONED. Account separately. Replacement eligibility awaits Q-07. |
| Any terminal state | Conflicting decision | Preserve original state and report conflict. Never count twice. |
| Pending or conflicting | Close | Block until resolved. |

A repeated acknowledgement after recovery must not create another cast. A transport retry and a second decision need distinct handling in the future interface contract.

## Decisions

All records are proposals. Owners are roles awaiting assignment. Review these before implementing affected behavior.

| ID and reviewer | Choice and alternatives | Consequence and reopening condition |
|---|---|---|
| ADR-01 · Rules lead | Use the draft stop-on-tie policy for fixtures. Compare published STAR tie resolution. | Q-03 blocks rule approval. Changing it requires new outcomes and disclosure review before replacing fixtures. |
| ADR-02 · Privacy lead | Compare explicit zeros with blank-as-zero and accessible confirmation. | Q-04 changes the distinction between omitted and valid input. Revisit after usability trials. |
| ADR-03 · Audit lead | Compare paper authority, mandatory reconciliation and a separate statutory fallback. | Q-01, Q-09, Q-10, Q-13 and Q-19 remain open. Insufficient trustees give no cryptographic success. No authority for a fallback certification has been assumed. |
| ADR-04 · Cryptography lead | Evaluate a published suite and its STAR extensions against alternative reviewed designs. For the runoff compare precomputed indicators with consistency proofs, a comparison by the trustees after the finalists are known, and a winner-only tally-hiding design ([Q-21](../QUESTIONS.md#q-21)). | Q-08, Q-14, Q-20, Q-21 require proof, leakage and retention analysis. No runoff design is chosen. The first adds ciphertexts and proofs to every ballot. The second needs a verifiable shuffle and an interactive trustee step. The third changes FR-04.11 and removes the published margin. ElectionGuard is a reference. Phase 1 uses Rust for plaintext experiments. The cryptographic implementation language remains open. |
| ADR-05 · Independent verifier lead | Compare fully separate implementations with shared parsing or arithmetic dependencies. | Q-15 requires documented independence and shared-failure analysis. Agreement cannot replace independent expected results. |
| ADR-06 · Operations lead | Compare capacity profiles by candidate count, turnout, hardware and deadline. | Q-17 and Q-19 block performance budgets. Reopen on hardware, protocol or jurisdiction change. |

## Technical contracts still required

Before implementing a protocol, specify canonical bytes, object versions, authenticated origins, invalid-input handling, proof statements and domain binding, duplicate handling, evidence retention, access rules and interoperability vectors. The [data dictionary](../data/README.md) covers only invented plaintext examples. It cannot serve as a production record schema.
