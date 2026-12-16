# Acceptance plan and user trials

Under the [two research profiles](../FSD.md#scope), paper, polling-place and managed-device procedures apply only to P. Remote profile E requires independent cast evidence even without paper.

[Project map](../PROCESS.md) · [UAT lesson](https://masiarek.github.io/requirements-guide/#acceptance) · [Test design lesson](https://masiarek.github.io/requirements-guide/#testing)

**Status — planned.** No participants have been recruited, no system tests have run and no approval has been given. Only use synthetic elections. Keep participant information and sensitive observations out of public evidence.

## Nine decisions for acceptance

1. **Strategy.** Exercise representative workflows and both success and refusal paths. Separate mathematical, usability, security and procedural conclusions.
2. **Objectives.** Establish whether people can correct a ballot independently, interpret a receipt, reconcile discrepancies, continue during an outage and withhold certification when required.
3. **Contractual aspects.** No jurisdiction, contract or certification claim has been selected. Resolve Q-19 and obtain a qualified mapping of applicable obligations before setting legal deadlines or claiming compliance.
4. **Plan.** Freeze the reviewed FSD, test revision, synthetic dataset and environment. Agree on participant mix, assistive technologies, consent, study size, stopping conditions, timing and thresholds before observing results. Schedule practice, uncoached tasks, debrief and retest separately.
5. **Criteria.** Compare each observation with its specified outcome. A false verification, privacy failure, inaccessible required task or unexplained discrepancy blocks acceptance. Missing evidence remains unassessed. No aggregate rate can erase a critical failure.
6. **Execution.** Use neutral prompts, record assistance and failures and preserve sanitized evidence with the exact version. Stop if participant privacy is at risk.
7. **Completion.** Resolve blocking findings, rerun affected cases and document residual risks, scope and independent reviews. Record a dated accept, defer or reject decision by the accountable authority.
8. **Monitoring.** Track planned, ready, run, passed, failed and blocked counts separately by risk. Report exclusions, defects awaiting retest and changed requirements still relying on old evidence.
9. **Roles.** A study lead prepares tasks. Representative users attempt them. Observers record results. Independent reviewers challenge conclusions. The authority alone approves acceptance. AI contributors cannot sign off.

## User tasks

Each row is a task specification. Never show the expected answer before the participant finishes.

| Test | Requirement | [Method](../TESTS.md#methods) | Exercise | Required observation |
|---|---|---|---|---|
| <a id="uat-01"></a>[UAT-01](../traceability/RTM.md#map-uat-01) | [FR-02.3](../FSD.md#fr-02-3), [FR-02.4](../FSD.md#fr-02-4), [NFR-02](../FSD.md#nfr-02) | [D](../TESTS.md#method-d) | Ask a voter using their preferred accessibility mode to change Chocolate from 3 to 4 in 0, 3, 5 and check the paper. | Independently confirm 0, 4, 5. In a separate seeded mismatch trial record detection and correction before casting. |
| <a id="uat-02"></a>[UAT-02](../traceability/RTM.md#map-uat-02) | [FR-09.1](../FSD.md#fr-09-1), [SEC-002](../FSD.md#sec-002), [NFR-05](../FSD.md#nfr-05) | [D](../TESTS.md#method-d) | Present B17 and K92 receipt views. Ask what happened, what remains unknown and how to report a discrepancy. | Distinguish a challenged match from a cast match. Neither proves the outcome. Demonstrate dispute without revealing a cast choice. |
| <a id="uat-03"></a>[UAT-03](../traceability/RTM.md#map-uat-03) | [FR-06.2](../FSD.md#fr-06-2), [FR-06.3](../FSD.md#fr-06-3) | [D](../TESTS.md#method-d) | Give a poll worker five cast entries and four cast papers. Repeat with five papers. | Identify a one-paper shortfall and escalate it. The balanced control clears the count difference only. |
| <a id="uat-04"></a>[UAT-04](../traceability/RTM.md#map-uat-04) | [FR-08.1](../FSD.md#fr-08-1), [FR-08.2](../FSD.md#fr-08-2) | [D](../TESTS.md#method-d) | In a mock outage ask a worker to assist the next voter and account for the batch. | Continue privately on paper, keep the batch distinct and avoid repeated counting. Detailed admission awaits Q-13. |
| <a id="uat-05"></a>[UAT-05](../traceability/RTM.md#map-uat-05) | [FR-05.3](../FSD.md#fr-05-3), [FR-05.4](../FSD.md#fr-05-4), [FR-05.6](../FSD.md#fr-05-6) | [D](../TESTS.md#method-d) | Ask an authority to interpret complete, missing, contradictory and combined evidence reports in random order. | Explain all three checks. Only complete consistent evidence can reach VERIFIED. Contradiction dominates absence. No automatic approval. |
| <a id="uat-06"></a>[UAT-06](../traceability/RTM.md#map-uat-06) | [FR-04.11](../FSD.md#fr-04-11), [NFR-05](../FSD.md#nfr-05) | [D](../TESTS.md#method-d) | Ask a reader to interpret same_totals_y and then runoff with zero expressed preferences. | Reader identifies one of three casts versus one of one expressed preferences. If shown, percentages have explicit denominators and an undefined percentage is unavailable. |

## Evidence record

For each attempt record run ID, test revision, requirement IDs, dataset and configuration, build, environment, preconditions, actions, expected answer, observed result, assistance, status, defect reference, evidence location, reviewer and date. Use a fresh run ID on retest. Leave observed results empty until execution.

## Assurance and withdrawal

Independent cryptographic, accessibility, privacy and election reviews are separate obligations. Identify the owner and rationale of every residual risk. Reopen acceptance after a material rule, build, dataset, environment or threat-model change. Preserve previous decisions against their original baselines.
