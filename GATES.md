# Phase gates · What must be frozen before coding

**Proposal for the owner's review.** Implementation stays on hold ([readiness](PROCESS.md)) until the owner approves a gate.
A gate is a checkpoint where one phase's scope, rules, data formats, tests and expected results are complete and frozen.
Frozen means tagged in git and changed only through [change control](governance/WORKFLOW.md#change-control-and-definition-of-done).
Each gate below is written as the questions a programmer or an AI coding agent would ask before writing code, with what this library answers today and what is still missing.

[Project map](PROJECT_MAP.md) · [Roadmap](ROADMAP.md) · [Requirements](FSD.md) · [Tests](TESTS.md) · [Traceability matrix](traceability/RTM.md) · [Open questions](QUESTIONS.md)

## Phases at a glance

STAR means Score Then Automatic Runoff ([glossary](GLOSSARY.md)).
Each voter scores every candidate from 0 to 5.
The two candidates with the highest total scores become finalists, and the finalist that more voters scored higher wins ([how the runoff works](RUNOFF.md)).
Phases 1 to 5 together deliver the roadmap's current "Must" milestone: one electronic single-winner STAR contest ([ROADMAP](ROADMAP.md)).
Profile E is remote electronic voting and profile P is supervised voting with paper ([scope](FSD.md#scope)).

| Phase | What it builds | Gate status today |
|---|---|---|
| [1 · Plaintext reference](#gate-1) | A STAR counter and an independent verifier over synthetic election records. No encryption and no voting screens. | Closest. Rule decisions, the file formats and the test fixtures are missing. |
| [2 · Encrypted scoring round](#gate-2) | Key setup, encrypted scores, [homomorphic](HE.md) addition and threshold decryption, with verifier checks | Blocked by the suite, trustee, format and disclosure decisions |
| [3 · Encrypted runoff and ties](#gate-3) | The second round under encryption and any tie-break openings | Blocked by [Q-21](QUESTIONS.md#q-21), [Q-08](QUESTIONS.md#q-08) and [Q-03](QUESTIONS.md#q-03) |
| [4 · Remote voting flow](#gate-4) | Voter sign-in, commit, cast or challenge, receipts and disputes in profile E | Blocked by missing requirements for remote eligibility and credentials |
| [5 · Administration and operations](#gate-5) | Organizations, roles, scheduling, invitations and practice elections | Mostly exercises without requirement IDs |
| [6 · Extensions](#gate-6) | Profile P with paper and audits, then Bloc STAR | Deferred by the roadmap |

<a id="gate-1"></a>
## Gate 1 · Plaintext reference counter and verifier

**Proposed scope.**
Read a frozen election setup and a set of ballot records with their dispositions (cast, challenged or abandoned).
Count both rounds under [FR-04](FSD.md#fr-04) and produce the result report that [FR-04.11](FSD.md#fr-04-11) describes.
Have a separately built verifier recompute the count and return VERIFIED, INCOMPLETE or REJECTED with reasons ([FR-05.3](FSD.md#fr-05-3), [FR-05.4](FSD.md#fr-05-4)).
Leave out encryption, proofs, voter screens, accounts, paper audits and Bloc STAR.

**Proposed requirements.** FR-02.2 (explicit scores), FR-03.1 and FR-03.6 (dispositions as input), FR-04.2 to FR-04.11, FR-05.1 (an independent verifier), FR-05.2 (checking dispositions against outside evidence, without paper), FR-05.3, FR-05.4, the arithmetic part of [SEC-003](FSD.md#sec-003), [SEC-018](FSD.md#sec-018) for evidence supplied as an input file, and the plaintext subset of [SEC-016](FSD.md#sec-016).

**Proposed tests.** [FT-09](TESTS.md#ft-09), [FT-11](TESTS.md#ft-11), [FT-12](TESTS.md#ft-12), [FT-21](TESTS.md#ft-21), [FT-30](TESTS.md#ft-30), [AT-03](TESTS.md#at-03) and [AT-03b](TESTS.md#at-03b).
The plaintext parts of [AT-03a](TESTS.md#at-03a) and [AT-03c](TESTS.md#at-03c): substituted, omitted and duplicated ballots and altered finalists, ties or winners, but not the hash, commitment and proof checks, which wait for Phase 2.
[FT-14](TESTS.md#ft-14) and [AT-18](TESTS.md#at-18) with the outside evidence supplied as an input file in place of witnesses and paper.

| What a coder asks | What the library has now | What to close and freeze |
|---|---|---|
| What exactly am I building? | The roadmap's milestone and the proposed scope above. AGENTS.md and PROCESS.md hold implementation. | The owner approves the Phase 1 scope and lifts the hold for that scope only. |
| Which requirements are in, and how important is each? | 71 requirement IDs. Priority exists only per roadmap milestone. | Phase, priority (Must, Should or Could) and status (proposed or approved) on every requirement, shown in the RTM. |
| How are ties broken? | The draft stops on a tie ([FR-04.6](FSD.md#fr-04-6), [FR-04.9](FSD.md#fr-04-9)). STAR's published rule breaks it ([Q-03](QUESTIONS.md#q-03)). | Decide, or implement both as a setting frozen in the election setup. Expected results change with the choice, for example in `scored_runoff_tie`. |
| Is a blank score a zero or an error? | [FR-02.2](FSD.md#fr-02-2) requires explicit zeros, under review in [Q-04](QUESTIONS.md#q-04). FT-30 tests both. | Decide. For Phase 1 accept only explicit integers 0 to 5 and reject anything else with a stated error. |
| What do the input and output files look like? | Teaching files in [data](data/README.md), which say they are not a production format. | A JSON Schema, a machine-checkable description of a file format, for the election setup, the ballot records, the result report and the verifier report. |
| What does the verifier report when something fails? | Three verdicts and their precedence ([status values](FSD.md#status-values)). | Reason codes, the report layout and which reason wins when several apply. |
| What happens to abandoned attempts? | [FR-03.6](FSD.md#fr-03-6) never counts them. The replacement rule is open ([Q-07](QUESTIONS.md#q-07)). | For Phase 1, exclude them from the count and report how many there were. Defer Q-07's replacement rule to Phase 4 and record the deferral. |
| Which tests can run automatically? | 22 of 70 tests name a data case. The rest describe the scenario in prose. | A fixture for each Phase 1 test: an input file with its expected output. |
| Do the examples cover the edges? | 13 cases, all with three candidates. The checker assumes A, B and C. | The Phase 1 range of candidates and ballots ([Q-17](QUESTIONS.md#q-17)), and the outcome below the minimum: [FR-04.4](FSD.md#fr-04-4) needs two finalists, and a one-candidate contest is undefined. Then cases at the minimum and maximum of that range, all zeros, one ballot and invalid inputs such as a score of 6, a missing score and a duplicate ID, each with its expected error. |
| Which language and repository, and what makes the verifier independent? | Rust is a candidate only ([ADR-04](architecture/DESIGN.md#decisions)). Verifier independence is open ([Q-15](QUESTIONS.md#q-15)). | Choose the language and repository. Decide whether the counter and verifier must share no counting code. |
| When is Phase 1 done? | No definition. | Every Phase 1 fixture passes in CI, both programs match every expected field, and the owner records acceptance. If the owner requires independence, an inspection confirms that the verifier shares no counting code with the counter. |
| Who signs off, and what is frozen? | 26 open questions, none decided. Six design decisions, all proposals with roles but no named people. | Named approvers, a decision record for each blocking question, and a `gate-1` git tag. |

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

## What every gate needs

- **Goals with a measure.** [G-1 to G-5](FSD.md#goals) are statements. Say how each phase shows progress toward them, for example how many independent verifiers must agree.
- **Phase, priority and status on every requirement in scope**, with the RTM showing them next to the goal, story and blocking question.
- **Acceptance criteria for every Must requirement.** Ten [stories](requirements/STORIES.md) cover 71 requirements today.
- **Thresholds for the non-functional requirements in scope.** NFR-02 to NFR-04 have none.
- **Final expected results.** No expected result in scope may wait on an open decision or on vectors not yet written. Today 12 do: [FT-12](TESTS.md#ft-12) (Q-03), [FT-30](TESTS.md#ft-30) (Q-04), [FT-02](TESTS.md#ft-02) and [FT-18](TESTS.md#ft-18) (Q-12, Q-13), [FT-19](TESTS.md#ft-19) (ADR-03), [FT-22](TESTS.md#ft-22), [FT-23](TESTS.md#ft-23) and [FT-24](TESTS.md#ft-24) (proof vectors), [NT-02](TESTS.md#nt-02), [NT-03](TESTS.md#nt-03) and [NT-04](TESTS.md#nt-04) (thresholds, budgets, jurisdiction), and [UAT-04](testing/ACCEPTANCE.md#uat-04) (Q-13).
- **A decision record with a named approver for each blocking question.**
- **A git tag** (`gate-1`, `gate-2` and so on) and change control after it.

## Close these first

1. Approve the Phase 1 scope and lift the hold for that scope only.
2. Decide ties ([Q-03](QUESTIONS.md#q-03)), blank scores ([Q-04](QUESTIONS.md#q-04)) and the Phase 1 candidate range ([Q-17](QUESTIONS.md#q-17)). All three change outputs.
3. Write JSON Schemas for the election setup, ballot records, result report and verifier report.
4. Turn the Phase 1 tests into fixtures with expected outputs, including edge cases and invalid inputs.
5. Tag every requirement with phase, priority and status, and add those columns to the RTM.
