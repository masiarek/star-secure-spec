# Threat model and open decisions

Protect voter participation privacy, choices, ballot inclusion, result correctness and availability. Consider dishonest insiders, colluding services, compromised voting devices, coercers, observers correlating metadata and future readers of archived ciphertexts.

| Boundary | Required evidence | Residual trust or failure |
|---|---|---|
| Registration to casting | Anonymous single-use authorization and independent issuance reconciliation | A corrupt roll can authorize ineligible people. Public arithmetic cannot establish real-world eligibility. |
| Voter to device | Accessible independent review of paper, commitment before challenge, dispute procedure | Malware may learn choices. Challenges can miss targeted misrecording. |
| Casting to public record | Witnessed consistency and inclusion evidence, independent receipt checking | Isolated observers may see different histories until witnesses compare. |
| Record to trustees | Validated contributions and quorum policy | A colluding threshold may decrypt private ballots outside the published process. |
| Publication to observers | Review of batch sizes, timing, logs, receipts and repeated releases | Small or unanimous totals may disclose votes even with perfect encryption. |

## Privacy review

Assume observers can combine check-in times, network traces, lookup requests, replacement timing and backups. Require separated stores, independent review of retention, batched publication and offline receipt checking. Treat any recoverable join as a finding. Define which roles may collude before claiming unlinkability. A clean test alone cannot prove it.

## Decisions blocking real use

Define the legal election rules, accessible paper audit and escalation process, trustee threshold and independence assumptions, credential protocol, publication privacy limits, coercion model, incident recovery and long-term secrecy policy. Resolve the tension between public evidence and permanent ciphertext exposure. Require independent cryptographic analysis, usability evaluation and external validation before any deployment proposal.
