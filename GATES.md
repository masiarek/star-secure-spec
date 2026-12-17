# Phase gates · When to start and when to freeze

**Phase 1 is open for synthetic Rust work. Gate 1 is still open for review.** Adam authorized starting if the team could bound the work. The [plaintext prototype](phase1/README.md) uses existing examples with explicit working assumptions. All later implementation phases remain on hold.

## How one owner and two agents can work

| Moment | Who acts | Evidence to keep |
|---|---|---|
| Start a reversible experiment | One agent owns the branch. The other can challenge the examples in a separate review. | Scope, affected IDs, provisional choices and a hand-checked example in the PR. |
| Improve the prototype | The writer can refactor, correct a defect against an existing answer or add tests within scope. | Run the checks, inspect review findings and record remaining concerns in the same PR. A missing second reviewer leaves an open review item. |
| Change an expected outcome or trust assumption | Adam decides before adoption. Keep competing examples separate while the decision is open. | Show the old and new outcome, affected tests and reason. Never rewrite the answer key just to make a test pass. |
| Freeze a baseline or start the next phase | Adam accepts a specific revision and separately authorizes any expansion. | Record unresolved risks and review evidence. Tag the accepted commit only after that decision. Reopen the affected checks when a frozen decision changes. |

Use the pull request as the change record under [the workflow](governance/WORKFLOW.md#change-control-and-definition-of-done). Agent agreement can catch mistakes. Only the owner accepts the research baseline. Independent security assurance remains a separate task.

[Project map](PROJECT_MAP.md) · [Roadmap](ROADMAP.md) · [Requirements](FSD.md) · [Tests](TESTS.md) · [Traceability matrix](traceability/RTM.md) · [Open questions](QUESTIONS.md)

## Phases at a glance

STAR means Score Then Automatic Runoff ([glossary](GLOSSARY.md)).
Each voter scores every candidate from 0 to 5.
The two candidates with the highest total scores become finalists, and the finalist that more voters scored higher wins ([how the runoff works](RUNOFF.md)).
Phases 1 to 5 together deliver the roadmap's current "Must" milestone: one electronic single-winner STAR contest ([ROADMAP](ROADMAP.md)).
Profile E is remote electronic voting and profile P is supervised voting with paper ([scope](FSD.md#scope)).

| Phase | What it builds | Gate status today |
|---|---|---|
| [1 · Plaintext reference](#gate-1) | A STAR counter and an independent verifier over synthetic election records. No encryption and no voting screens. | In progress. Run the [Rust exercise](phase1/README.md). Owner acceptance pending. |
| [2 · Encrypted scoring round](#gate-2) | Key setup, encrypted scores, [homomorphic](HE.md) addition and threshold decryption, with verifier checks | Blocked by the suite, trustee, format and disclosure decisions |
| [3 · Encrypted runoff and ties](#gate-3) | The second round under encryption and any tie-break openings | Blocked by [Q-21](QUESTIONS.md#q-21), [Q-08](QUESTIONS.md#q-08) and [Q-03](QUESTIONS.md#q-03) |
| [4 · Remote voting flow](#gate-4) | Voter sign-in, commit, cast or challenge, receipts and disputes in profile E | Blocked by missing requirements for remote eligibility and credentials |
| [5 · Administration and operations](#gate-5) | Organizations, roles, scheduling, invitations and practice elections | Mostly exercises without requirement IDs |
| [6 · Extensions](#gate-6) | Profile P with paper and audits, then Bloc STAR | Deferred by the roadmap |

<a id="gate-1"></a>
## Gate 1 · Plaintext reference counter and verifier

**Working scope.**
Read a frozen election setup and a set of ballot records with their dispositions (cast, challenged or abandoned).
Count both rounds under [FR-04](FSD.md#fr-04) and produce the result report that [FR-04.11](FSD.md#fr-04-11) describes.
Have a separately built verifier recompute the count and return VERIFIED, INCOMPLETE or REJECTED with reasons ([FR-05.3](FSD.md#fr-05-3), [FR-05.4](FSD.md#fr-05-4)).
Leave out encryption, proofs, voter screens, accounts, paper audits and Bloc STAR.

**Proposed requirements.** FR-02.2 (explicit scores), FR-03.1 and FR-03.6 (dispositions as input), FR-04.2 to FR-04.11, FR-05.1 (an independent verifier), FR-05.2 (checking dispositions against outside evidence, without paper), FR-05.3, FR-05.4, the arithmetic part of [SEC-003](FSD.md#sec-003), [SEC-018](FSD.md#sec-018) for evidence supplied as an input file, and the plaintext subset of [SEC-016](FSD.md#sec-016).

**Proposed tests.** [FT-09](TESTS.md#ft-09), [FT-11](TESTS.md#ft-11), [FT-12](TESTS.md#ft-12), [FT-21](TESTS.md#ft-21), [FT-30](TESTS.md#ft-30), [AT-03](TESTS.md#at-03) and [AT-03b](TESTS.md#at-03b).
The plaintext parts of [AT-03a](TESTS.md#at-03a) and [AT-03c](TESTS.md#at-03c): substituted, omitted and duplicated ballots and altered finalists, ties or winners, but not the hash, commitment and proof checks, which wait for Phase 2.
[FT-14](TESTS.md#ft-14) and [AT-18](TESTS.md#at-18) with the outside evidence supplied as an input file in place of witnesses and paper.

### Gate 1 working decisions

These answers apply to the experiment only. The linked questions remain open for the election specification.

| Question | Working answer and observable check |
|---|---|
| What is essential? | The plaintext portions listed above are Must for this prototype. No encrypted or operational requirement is approved. Priority labels for unrelated phases can wait. |
| Which ties? | The ten published cases retain the [draft stop rule](FSD.md#fr-04-6). Exactly two tied leaders advance. An ambiguous cutoff or equal runoff preferences produce UNRESOLVED_TIE. New synthetic practice elections explicitly select [STAR tiebreaks](phase1/README.md#election-settings) by default. Check a separate recorded draw, the practice column fallback and explicit STOP. [Q-03](QUESTIONS.md#q-03) remains open. |
| Blanks and abandoned records? | [Q-04](QUESTIONS.md#q-04) uses explicit integers 0–5 only. Reject missing scores. Report CHALLENGED and ABANDONED separately and exclude both. Defer [Q-07](QUESTIONS.md#q-07) replacement to Phase 4. |
| How large? | For [Q-17](QUESTIONS.md#q-17) exercise 2–100 candidates and 0–10,000 attempts within 4 MiB per file. One candidate fails. Zero cast ballots gives NO_BALLOTS. These bounds make regression tests repeatable. They establish no service capacity. |
| What files and failures? | [Version 1 contract](phase1/README.md) and [schema](phase1/schema.json). REJECTED outranks INCOMPLETE. Malformed inputs exit separately before a verdict. |
| How independent? | Rust binaries in this repository share types and validation. The counter sorts rows of totals. The verifier sums columns and selects by thresholds. They share no counting routine. Both were written by Codex. [Q-15](QUESTIONS.md#q-15) still needs a different reviewer to assess shared defects and the required level of independence. |
| How do we measure progress? | Match all ten arithmetic examples field by field and reject all three altered examples. Exercise the limits, missing and contradictory evidence, changed finalists and invalid records in CI. See the [test source](https://github.com/masiarek/star-secure-spec/blob/main/phase1/tests/reference.rs). |

### Before tagging gate-1

- [ ] Adam confirms the scope, tie and blank rules, limits and format for this research baseline. Record the accepted revision and any exceptions here or in its PR.
- [ ] A different reviewer checks the two algorithms, fixture coverage and shared parsing risk. Review at least one case where the arithmetic agrees and outside evidence contradicts it.
- [ ] Match the scoped checks above to executable examples and record any remaining gaps. Confirm the accepted revision passes CI and unresolved findings have an explicit disposition.
- [ ] Adam records acceptance. Only then apply the tag. Phase 2 still needs a separate decision.

<a id="gate-2"></a>
## Gate 2 · Encrypted scoring round

| What a coder asks | What the library has now | What to close and freeze |
|---|---|---|
| Which cryptographic suite and parameters? | ElectionGuard 2.x proposed ([Q-20](QUESTIONS.md#q-20), [ADR-04](architecture/DESIGN.md#decisions)) | The suite version, group parameters, and whether to use a library or write the code |
| How many trustees, and what if some are missing? | [Q-10](QUESTIONS.md#q-10), [SEC-006](FSD.md#sec-006) | The number of trustees, the threshold and the rule for missing trustees |
| What is the election record format? | Required by [SEC-016](FSD.md#sec-016). [HE.md](HE.md#evidence-still-needed) lists what is missing. | Canonical bytes, object versions and domain separation for every published object |
| Which proofs must each ballot carry? | Scores 0 to 5 ([SEC-005](FSD.md#sec-005)) | The exact proof statements |
| What may be decrypted? | [Q-08](QUESTIONS.md#q-08) | Which score totals open, at which level and when |
| How large and how fast? | [Q-17](QUESTIONS.md#q-17), [NFR-03](FSD.md#nfr-03), [capacity study](CAPACITY.md) | The maximum candidates and ballots, time budgets and reference hardware for [NT-03](TESTS.md#nt-03) |
| Where are the test vectors? | None. Plaintext examples cannot validate proofs. | Published vectors for the chosen suite plus project vectors, valid and invalid |
| How long must ballots stay secret? | [Q-14](QUESTIONS.md#q-14), [SEC-015](FSD.md#sec-015) | A retention policy, or a recorded deferral while all data is synthetic |

<a id="gate-3"></a>
## Gate 3 · Encrypted runoff and ties

| What a coder asks | What the library has now | What to close and freeze |
|---|---|---|
| Which runoff design? | Two candidates and six checks in [Q-21](QUESTIONS.md#q-21) | The chosen design and its proof statements |
| Where are the runoff vectors? | The 144-combination answer key for [FT-24](TESTS.md#ft-24) | Cryptographic vectors that cover every combination, wrong contexts and swapped pairs |
| What may observers see? | Proposals in Q-21 and [Q-08](QUESTIONS.md#q-08) | Finalist counts, the minimum report size and the rule for related reports |
| Which tie-break openings are allowed? | [Q-03](QUESTIONS.md#q-03), [FT-26](TESTS.md#ft-26) | The frozen tie protocol and its conditional openings |
| What does the verifier check? | The six checks in Q-21 | The six checks adopted as acceptance criteria |

<a id="gate-4"></a>
## Gate 4 · Remote voting flow (profile E)

| What a coder asks | What the library has now | What to close and freeze |
|---|---|---|
| How does a remote voter prove eligibility and vote only once? | [Q-05](QUESTIONS.md#q-05) covers supervised voters. [Q-35](QUESTIONS.md#q-35) is open. Credential delivery appears only in [Q-38](QUESTIONS.md#q-38) exercises. | Requirements for issuing, delivering, recovering and using a single-use credential ([SEC-009](FSD.md#sec-009)) |
| What happens at commit, cast and challenge? | [FR-02](FSD.md#fr-02), [FR-03](FSD.md#fr-03) | Challenge publication ([Q-06](QUESTIONS.md#q-06)), abandonment ([Q-07](QUESTIONS.md#q-07)) and the acceptance record that serves as outside evidence ([FR-03.2](FSD.md#fr-03-2), [SEC-018](FSD.md#sec-018)) |
| Where is the public record kept? | [SEC-008](FSD.md#sec-008) | The log design and who witnesses it |
| What does a receipt show, and how are disputes handled? | [SEC-002](FSD.md#sec-002), [FR-09](FSD.md#fr-09), [Q-16](QUESTIONS.md#q-16) | The receipt format and the dispute workflow |
| Which risks are accepted? | The [scope limits](FSD.md#scope): a compromised device or pressure at home | A signed list of residual risks |
| How usable must it be? | [NFR-02](FSD.md#nfr-02), [NFR-05](FSD.md#nfr-05) | Pass thresholds and a study design for [NT-02](TESTS.md#nt-02) and [NT-05](TESTS.md#nt-05) |

<a id="gate-5"></a>
## Gate 5 · Administration and operations

| What a coder asks | What the library has now | What to close and freeze |
|---|---|---|
| Who manages an election, and how is authority handed over? | Exercises in [Q-36](QUESTIONS.md#q-36) | Requirement IDs for organizations, roles and succession, or a decision that they are out of scope |
| How is voting scheduled? | [FR-01.2](FSD.md#fr-01-2), [Q-37](QUESTIONS.md#q-37), [FT-31](TESTS.md#ft-31) | The remaining Q-37 decisions |
| How are voters invited, and how is practice kept apart from live voting? | [Q-38](QUESTIONS.md#q-38), [FT-32](TESTS.md#ft-32) | Requirement IDs for rosters, invitations and practice isolation |
| What deadlines apply? | [NFR-04](FSD.md#nfr-04) | A jurisdiction ([Q-19](QUESTIONS.md#q-19)) or a stated model deadline |
| What workload must it carry? | [ADR-06](architecture/DESIGN.md#decisions) | A capacity profile by candidates, turnout and hardware |

<a id="gate-6"></a>
## Gate 6 and later · Extensions

- **Profile P.** Paper versus encrypted record ([Q-01](QUESTIONS.md#q-01)), who marks the paper ([Q-02](QUESTIONS.md#q-02)), the audit method ([Q-09](QUESTIONS.md#q-09)) and provisional and emergency ballots ([Q-13](QUESTIONS.md#q-13)).
- **Bloc STAR.** Seat rules and verification ([Q-34](QUESTIONS.md#q-34)) and the [roadmap milestones](ROADMAP.md).

## Planning checklist for later freezes

Apply these items to the affected scope before freezing it. Keep the Phase 1 checklist above as the working exception for the plaintext prototype.

- **Goals with a measure.** [G-1 to G-5](FSD.md#goals) are statements. Say how each phase shows progress toward them, for example how many independent verifiers must agree.
- **Phase, priority and status on every requirement in scope**, with the RTM showing them next to the goal, story and blocking question.
- **Acceptance criteria for every Must requirement.** Ten [stories](requirements/STORIES.md) cover 71 requirements today.
- **Thresholds for the non-functional requirements in scope.** NFR-02 to NFR-04 have none.
- **Final expected results.** No expected result in scope may wait on an open decision or on vectors not yet written. Today 12 do: [FT-12](TESTS.md#ft-12) (Q-03), [FT-30](TESTS.md#ft-30) (Q-04), [FT-02](TESTS.md#ft-02) and [FT-18](TESTS.md#ft-18) (Q-12, Q-13), [FT-19](TESTS.md#ft-19) (ADR-03), [FT-22](TESTS.md#ft-22), [FT-23](TESTS.md#ft-23) and [FT-24](TESTS.md#ft-24) (proof vectors), [NT-02](TESTS.md#nt-02), [NT-03](TESTS.md#nt-03) and [NT-04](TESTS.md#nt-04) (thresholds, budgets, jurisdiction), and [UAT-04](testing/ACCEPTANCE.md#uat-04) (Q-13).
- **A decision record with a named approver for each blocking question.**
- **A git tag** (`gate-1`, `gate-2` and so on) and change control after it.
