# Threat model and open decisions

Under the [two research profiles](FSD.md#scope), paper, polling-place and managed-device procedures apply only to P. Remote profile E requires independent cast evidence even without paper.

**[Nine security questions](SECURITY-ASSURANCE.md)** · What can an independent observer actually establish?

Protect voter participation privacy, choices, ballot inclusion, result correctness and availability.
Consider dishonest insiders, colluding services, compromised voting devices, coercers, observers correlating metadata and future readers of archived ciphertexts.

## Who must be trusted for what

| Property | Holds if | Fails if |
|---|---|---|
| Correct outcome | Independent verifiers are correct, enough voters challenge or check, the paper's chain of custody holds, and the risk-limiting audit runs to completion | Devices cheat without being challenged and the paper is never audited, or the paper itself is swapped |
| Ballot secrecy | The voting device is honest, fewer than the threshold of trustees collude, metadata is controlled, and paper records cannot be linked to voters | Any one of these fails: the device sees every choice in plain text |
| Receipt-freeness | Receipts carry no choices, the booth is private, and individual ballots are never shown in full | Phones in the booth, or pattern voting through audits and published challenges |
| Availability | Enough devices work, enough trustees take part, and emergency paper is ready | Trustees withhold their shares, or the record service is attacked |
| Eligibility | The voter roll and the poll workers are honest | Public arithmetic cannot check this at all |

## Trust boundaries

| Boundary | Required evidence | Residual trust or failure |
|---|---|---|
| Registration to casting | Single-use activation and independent ballot accounting ([Q-05](QUESTIONS.md#q-05)) | A corrupt roll can authorize ineligible people. Public arithmetic cannot establish real-world eligibility. |
| Voter to device | Accessible independent review of the paper, commitment before challenge, dispute procedure | Malware may learn choices. Challenges can miss targeted misrecording. Few voters notice a changed printout ([Q-02](QUESTIONS.md#q-02)). |
| Device to ballot box | Evidence of each cast created outside the device ([SEC-018](FSD.md#sec-018)) | A device or insider can mark a cast ballot as challenged and the reverse. Only outside evidence, voter checks and the paper catch it. |
| Casting to public record | Witnessed consistency and inclusion evidence, independent receipt checking | Isolated observers may see different histories until witnesses compare. |
| Record to trustees | Validated contributions and quorum policy | A colluding threshold may decrypt private ballots outside the published process. |
| Publication to observers | Review of batch sizes, timing, logs, receipts and repeated releases | Small or unanimous totals may disclose votes even with perfect encryption. |
| Paper to auditors | Chain of custody, a predeclared audit, no published ballot images | A displayed STAR ballot can identify its voter by its pattern of scores. |

## Attacks to keep in view

- **Disposition swap.** The record marks a cast ballot as challenged and a challenged one as cast, and recomputes every sum and proof. The arithmetic verifies ([SCENARIOS question 4](SCENARIOS.md)). Countered by SEC-018, voter checks and the paper audit.
- **Covert channel.** A device hides choices in its encryption randomness, and a partner reads them from the public record. Countered by SEC-017.
- **Clash attack.** A device gives two voters with the same choices the same receipt and replaces one of their ballots. Countered by the uniqueness checks in [HE step 2](HE.md#verifier-steps) (Küsters, Truderung and Vogt, IEEE S&P 2012).
- **Pattern voting.** A coercer tells a voter to give an unusual pattern of scores to minor candidates, then looks for it wherever ballots are displayed. Countered by SEC-010 and by never showing full ballots.
- **False fraud claims.** A voter claims a missing receipt that never existed. Countered by signed receipts and the dispute procedure ([FR-09](FSD.md#fr-09)).
- **Trustee boycott.** Enough trustees refuse to take part that no result can be opened. Countered by the threshold choice and the paper fallback ([Q-10](QUESTIONS.md#q-10)).

## Privacy review

Assume observers can combine check-in times, network traces, lookup requests, replacement timing and backups.
Require separated stores, independent review of retention, batched publication and offline receipt checking.
Treat any recoverable join as a finding.
Define which roles may collude before claiming unlinkability.
A clean test alone cannot prove it.

## Decisions blocking real use

Define the legal election rules, accessible paper audit and escalation process, trustee threshold and independence assumptions, authorization method, publication privacy limits, coercion model, incident recovery and long-term secrecy policy.
Resolve the tension between public evidence and permanent ciphertext exposure.
Write-ins and ballots with several contests remain out of scope, and both are blockers for most real elections.
Require independent cryptographic analysis, usability evaluation and external validation before any deployment proposal.
Each open decision has an entry in [the open questions](QUESTIONS.md).
