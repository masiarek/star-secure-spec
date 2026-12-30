# Nine questions before we call an election secure

[What does “secure” mean in voting?](requirements/SECURE.md) Start with the questions a voter might ask, then compare two different winners that both pass a practice check.

**Research draft. All nine questions remain open.** Linked tests describe evidence we want to obtain. No system has been validated. The [current FSD](FSD.md#scope) prioritizes remote voting on personal devices. Only profile P assumes supervision and paper.

> State each guarantee, identify who must be trusted and explain what a reviewer can still conclude if that trust fails.

## Could every calculation pass and the outcome still be wrong?

Imagine a voter selects Vanilla 5 and Chocolate 4. A faulty device records Vanilla 4 and Chocolate 5. If it calculates the preference from the recorded scores, the comparison is internally consistent. A verifier can reproduce a vote for Chocolate. **What independent evidence would reveal that the voter preferred Vanilla?** Try this question before reading SQ-01 and SQ-02.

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

<a id="secret-ballot"></a>
## Who can see what in a secret election?

**Proposed rule for both profiles.** Keep ballot secrecy mandatory. An organizer may choose an invitation route subject to review. No setting can switch a secret election into a poll that discloses individual choices to administrators or a show of hands that discloses them to other voters. Public roll calls serve a different purpose.

**Why it matters.** Imagine a buyer demands proof of a particular set of scores. A public list pairing receipt codes with scores supplies that proof. A useful receipt lets a voter check the encrypted record while withholding the selections. Even that leaves a remote voter vulnerable to someone watching their screen. See [receipts and exports](ROADMAP.md#receipt-exports).

### Four questions for reviewers

| Question | Check |
|---|---|
| Who may vote? | Reconcile [entitlements](QUESTIONS.md#shared-contacts) and challenge discrepancies without exposing credentials. |
| Who has participated? | Restrict access to participation records. Report withheld information as withheld. Never tell an administrator a voter has yet to vote merely because the system delays reporting. |
| What did a voter choose? | Keep private review accessible. Test screen readers, shared devices, support tools, exports and retained logs for unintended disclosures. A deleted sign-in token leaves other possible links. |
| Who can check the result? | Publish independently verifiable evidence under the frozen disclosure policy. Withhold candidate totals and runoff preferences during voting, including from administrators. |

**Why hiding the last three names is insufficient.** Suppose successive score reports show (12, 9, 6) and (17, 9, 8). If one known voter cast the only additional ballot, subtraction reveals (5, 0, 2). Delaying a few names leaves this inference possible. After close, review overlapping reports, small groups and unanimous results together under [Q-08](QUESTIONS.md#q-08). Suppress an unsafe release and document the effect on verification.

### What can observers verify?

1. **Before voting**, inspect the frozen rules and mock results. Allow authorized eligibility challenges under controlled access. Observe issuance and replacement procedures without seeing each recipient’s secret.
2. **While voting**, compare authenticated checkpoints and follow disputes without seeing choices, access keys or an identity-to-ballot mapping.
3. **After close**, reconcile dispositions and independently verify both STAR rounds. In the supervised paper profile, observe custody and the audit under the declared privacy rules.

**Limits.** Encryption alone cannot ensure privacy in the room, prevent coercion or neutralize trustee collusion. The draft requires a threat model and independent evaluation before making assurances. It provides no production authorization.

### Reading and scope

- [Congressional Research Service, The Secret Ballot, IN12389, July 5, 2024](https://www.everycrsreport.com/reports/IN12389.html) explains how voting procedures affect secrecy and how recognizable ballots can enable pressure.
- [U.S. Labor Department guidance for remote union elections](https://www.dol.gov/agencies/olms/compliance-assistance/tips/remote-electronic-voting-systems) informs the observer exercise. Its union-election context does not establish HOA requirements.
- [Federal assessment of electronic ballot return](https://www.cisa.gov/sites/default/files/2024-02/Final_%20Risk_Management_for_Electronic-Ballot_05082020_508c.pdf) warns of high residual risk even with controls. Remote voting here remains a research question.
- [BetterVoting issue 500](https://github.com/Equal-Vote/bettervoting/issues/500) illustrates a results-access design discussion. See [AT-24](TESTS.md#at-24) for our proposed check.
