# Design boundaries and decisions

Under the [two research profiles](../FSD.md#scope), paper, polling-place and managed-device procedures apply only to P. Remote profile E requires independent cast evidence even without paper.

[Project map](../PROCESS.md) · [Encrypted tally obligations](../HE.md) · [Threat model](../THREAT-MODEL.md) · [Open questions](../QUESTIONS.md)

<a id="options"></a>
## Election options

**Draft preview for discussion.** Start with the club election. Open another example to see which settings change and what questions remain. Exploring these examples changes no election.

<div class="options" markdown="0">
<details name="draft-options" open>
<summary>Club · One seat</summary>
<p>Who will lead the club? In STAR Voting, members give each candidate 0 to 5 stars. The top two by total stars advance. Each ballot backs the finalist scored higher.</p>
<dl>
<dt>Method and seats</dt><dd>Single-winner STAR · 1 seat</dd>
<dt>Ballot</dt><dd>Secret · Explicit scores in this draft</dd>
<dt>Voting rights</dt><dd>One equal vote per eligible member</dd>
<dt>Voting credentials</dt><dd>Issuance and recovery still open</dd>
<dt>Close</dt><dd>Confirm the deadline and time zone. Require independent approval to close.</dd>
</dl>
<p><strong>Design example.</strong> The practice counter uses visible, invented scores. It cannot provide these protections.</p>
</details>
<details name="draft-options">
<summary>Condominium · Ownership shares</summary>
<p><strong>Deferred.</strong> The board wants a budget vote by ownership share. Keep this separate from its election of officers.</p>
<dl>
<dt>Method and seats</dt><dd>Budget resolution · No officer seat</dd>
<dt>Ballot</dt><dd>Keep choices secret. A named roll call falls outside this design.</dd>
<dt>Voting rights</dt><dd><strong>Change requested</strong> · Ownership shares. Check joint owners and duplicate claims.</dd>
<dt>Voting credentials</dt><dd>Who can exercise each share remains open.</dd>
<dt>Close</dt><dd>Confirm the schedule and independent approval for each contest.</dd>
</dl>
<p>Stop until the governing rules, independent verification and privacy review cover <a href="../ROADMAP.md#copies-vs-weight">unequal voting rights</a>. Never create extra ballots for a member by copying a row.</p>
</details>
<details name="draft-options">
<summary>Rankings · Ranked Robin</summary>
<p><strong>Teaching comparison.</strong> Compare candidates two at a time. The candidate who beats every rival wins if one exists.</p>
<dl>
<dt>Method and seats</dt><dd><strong>Change requested</strong> · Ranked Robin, 1 seat</dd>
<dt>Ballot</dt><dd>Secret rankings. Specify how to treat omitted or equal ranks and tied leaders.</dd>
<dt>Voting rights</dt><dd>One equal vote per member</dd>
<dt>Voting credentials</dt><dd>Still open</dd>
<dt>Close</dt><dd>Same review as the club example</dd>
</dl>
<p>Try the <a href="https://masiarek.github.io/star-voting-library/05_Ranked_Robin/02_Examples/voting_lab/play.html">Ranked Robin Lab</a>. A ranking cannot recover the original star scores. A secure ranked count would need its own specification.</p>
</details>
<details name="draft-options">
<summary>Board · Three seats</summary>
<p><strong>Deferred.</strong> In the proposed Bloc STAR exercise, count one seat at a time. Remove the winner and repeat on the same cast ballots.</p>
<dl>
<dt>Method and seats</dt><dd><strong>Change requested</strong> · Bloc STAR, 3 seats</dd>
<dt>Ballot</dt><dd>Secret scores · 0 to 5 per candidate</dd>
<dt>Voting rights</dt><dd>Each member’s ballot keeps equal weight in every round.</dd>
<dt>Voting credentials</dt><dd>Still open</dd>
<dt>Close</dt><dd>Freeze one cast set before counting any seat.</dd>
</dl>
<p>Simply taking the top three scores can change who wins. Review the <a href="../QUESTIONS.md#q-34">seat-by-seat rule</a> and stop at an unresolved tie.</p>
</details>
<details name="draft-options">
<summary>Contested vote · Key custody</summary>
<p><strong>Open research.</strong> A club wants voters to generate their own voting keys. Test loss of a device between issuance and casting.</p>
<dl>
<dt>Method and seats</dt><dd>Single-winner STAR · 1 seat</dd>
<dt>Ballot</dt><dd>Secret in every scenario</dd>
<dt>Voting rights</dt><dd>One equal vote per member, including after recovery</dd>
<dt>Voting credentials</dt><dd><strong>Change requested</strong> · Voter-held keys. No custody model approved.</dd>
<dt>Close</dt><dd>Keep the scheduled cutoff and independent approval. Reconcile disputed attempts first.</dd>
</dl>
<p>A sign-in passkey and a voting credential serve different purposes. Before adopting any scheme, show how <a href="../QUESTIONS.md#remote-authorization">replacement preserves one voting right</a> and keeps votes private.</p>
</details>
</div>

**Where settings come from.** Show the value and source of each field. Mandatory rules take priority. An example can suggest editable fields for a new draft. Preserve explicit choices, flag conflicts and let the organizer cancel without changing the draft. [Personal defaults](../QUESTIONS.md#admin-preferences) cannot change secrecy, eligibility, weights or review roles.

**Try switching.** Start a three-seat board draft and switch to the club example. Show the seat change, discard incompatible settings only after confirmation and require a fresh review. Trying a new example after the setup is frozen leaves the original intact. [FR-01.1 through FR-01.4](../FSD.md#fr-01-1) require a complete published setup and a new ID for a change before voting. [FT-01](../TESTS.md#ft-01) checks missing settings. [AT-07](../TESTS.md#at-07) checks independent approval.

We’re grateful to the [Condorcet.Vote](https://condorcet.vote/en) team for the idea of [comparing election settings through examples](https://condorcet.vote/en/advanced-options). The five drafts above show how that idea could work in STAR Secure.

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
