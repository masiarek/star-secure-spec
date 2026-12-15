# Nine questions before we call an election secure

**Research draft. All nine questions remain open.** Linked tests describe evidence we want to obtain. No system has been validated. The [current FSD](FSD.md#scope) assumes supervised voting with voter-verifiable paper. Remote voting on personal devices is a separate research question. Removing paper or supervision changes the arguments below.

> State each guarantee, identify who must be trusted and explain what a reviewer can still conclude if that trust fails.

## Could every calculation pass and the outcome still be wrong?

Imagine a voter selects Ash 5 and Birch 4. A faulty device records Ash 4 and Birch 5. If it calculates the preference from the recorded scores, the comparison is internally consistent. A verifier can reproduce a vote for Birch. **What independent evidence would reveal that the voter preferred Ash?** Try this question before reading SQ-01 and SQ-02.

## Review checklist

| ID | Question | Who checks what? | Limit and response |
|---|---|---|---|
| SQ-01 | What if the voting computer is compromised? | A device reviewer examines commitment timing and the voter checks an independent record. [FR-02](FSD.md#fr-02) · [FT-06](TESTS.md#ft-06) | A compromised device may expose selections or misrecord them. A second screen on the same computer is weak evidence. Investigate discrepancies and withhold unsupported secrecy claims. |
| SQ-02 | Can the voter confirm intent? | In a mock contest the voter corrects a score and checks the paper. An observer records whether discrepancies are noticed. [FT-05](TESTS.md#ft-05) · [Q-02](QUESTIONS.md#q-02) | Correct arithmetic cannot recover intent. If both displays agree on a wrong score and nobody notices, the error can survive. Assess independent review before claiming intent was verified. |
| SQ-03 | Can an administrator link a voter to a ballot? | Privacy reviewers compare synthetic check-in, publication, receipt and backup records across roles. [SEC-001](FSD.md#sec-001) · [AT-14](TESTS.md#at-14) | Timing and combinations of records may reveal identity. Document the assumed collusion limits and block the privacy claim if linkage remains possible under those assumptions. |
| SQ-04 | Can someone pressure a remote voter? | A reviewer identifies which privacy assumptions require a private booth and which remain credible at home. [Threat model](THREAT-MODEL.md) · [SEC-010](FSD.md#sec-010) | A tally cannot show who was in the room. Remote coercion resistance is unestablished. Keep that claim out of the current scope. |
| SQ-05 | Can a voter prove their choices to someone else? | Reviewers inspect receipts, exports and published challenges for transferable evidence. [AT-10](TESTS.md#at-10) · [Q-06](QUESTIONS.md#q-06) | A choice-free receipt alone cannot rule out a revealing score pattern or a recording. Stop publication of unsafe artifacts and document remaining channels. |
| SQ-06 | What evidence survives an outage? | Operators reconcile durable cast evidence and paper inventory after interruption and retry. [AT-12](TESTS.md#at-12) · [FR-08](FSD.md#fr-08) | Restoring a service does not establish completeness. Block resumption of the affected system until records reconcile. Account for emergency voting separately. |
| SQ-07 | Can we settle a dispute without paper? | An auditor compares signed receipts, witnessed records and independently produced disposition evidence. [AT-18](TESTS.md#at-18) · [FR-09](FSD.md#fr-09) | These can expose some contradictions. They may leave intent unresolved. Missing required evidence blocks certification under the current profile. A paperless dispute procedure remains open. |
| SQ-08 | What if nobody checks? | A study lead measures actual participation and detection of seeded errors. Compare a zero-check scenario with an observed mock election. [Q-16](QUESTIONS.md#q-16) · [NT-02](TESTS.md#nt-02) | No complaints is compatible with no checking. Separate independently verified arithmetic from claims that depend on participation. No minimum participation level has been justified. |
| SQ-09 | What if trustees collude? | A cryptographic reviewer assesses custody, independence and threshold assumptions. [AT-06](TESTS.md#at-06) · [Q-10](QUESTIONS.md#q-10) | A quorum might privately decrypt without leaving public evidence. A valid public transcript cannot exclude this. Escalate compromised custody and reassess secrecy independently of tally correctness. |

## Record the conclusion

For each question, record the profile and version, exact claim, assumptions, required evidence, independent reviewer, counterexample, residual risk and action on failure. Identify missing tests explicitly. Check whether evidence from the same device or administrator is being counted twice.

Keep the [election verdict](FSD.md#status-values) separate from the assurance review. A privacy concern can remain even if every published sum checks out. A missing required record yields INCOMPLETE and a contradiction yields REJECTED, with contradictions taking precedence. No automated check grants certification.

[Project map](PROCESS.md) · [Threat model](THREAT-MODEL.md) · [Traceability matrix](traceability/RTM.md) · [Review workflow](governance/WORKFLOW.md)
