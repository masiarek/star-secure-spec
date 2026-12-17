# Readiness for implementation

Under the [two research profiles](FSD.md#scope), paper, polling-place and managed-device procedures apply only to P. Remote profile E requires independent cast evidence even without paper.

**[Nine security questions](SECURITY-ASSURANCE.md)** · What can an independent observer actually establish?

**Readiness decision — start [Phase 1](GATES.md#gate-1) with synthetic records only.** The owner authorized this bounded experiment. Gate 1 acceptance and later implementation remain pending. The checks below review documents and invented arithmetic. No system, cryptographic implementation, participant study or independent assurance review has passed.

**[Phase gates](GATES.md)** · What a programmer would ask before each phase, and what must be frozen to answer it.

[Learn the automatic runoff](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff.html) · [Election in five steps](testing/BPML.md#election-steps) · [Runoff process and test cases](testing/BPML.md#suggested-bpml-entries)

**Start with the difficult question.** [How can we count a second round under encryption?](RUNOFF.md) Compare two elections with identical totals, then review [Q-21](QUESTIONS.md#q-21) before selecting a design.

[See the roadmap and the two-seat Bloc STAR exercise](ROADMAP.md).

## Learn the process by applying it

| Area | STAR Secure work product | Requirements Lab |
|---|---|---|
| Requirements | [Functional specification](FSD.md) · [Stories and criteria](requirements/STORIES.md) · [Glossary](GLOSSARY.md) | [01 · Writing](https://masiarek.github.io/requirements-guide/#write) |
| Data | [Scenarios](SCENARIOS.md) · [Master data and answers](data/README.md) | [02 · Derivation](https://masiarek.github.io/requirements-guide/#example) |
| Traceability | [Forward and reverse matrix](traceability/RTM.md) | [03 · Interactive RTM](https://masiarek.github.io/requirements-guide/#matrix) |
| Architecture | [Boundaries and decision records](architecture/DESIGN.md) · [Encrypted tally](HE.md) | [04 · Lifecycle](https://masiarek.github.io/requirements-guide/#lifecycle) |
| Security | [Threat model](THREAT-MODEL.md) · [ElectionGuard comparison](ELECTIONGUARD.md) · [Questions](QUESTIONS.md) | [05 · Test design](https://masiarek.github.io/requirements-guide/#testing) |
| Testing | [Security, functional and quality tests](TESTS.md) · [User acceptance](testing/ACCEPTANCE.md) | [06 · Acceptance](https://masiarek.github.io/requirements-guide/#acceptance) |
| Governance | [Work packages, ownership and change control](governance/WORKFLOW.md) · [Agent instructions](https://github.com/masiarek/star-secure-spec/blob/main/AGENTS.md) | [07 · AI collaboration](https://masiarek.github.io/requirements-guide/#agents) |

## Review checklist

| Decision | Current evidence | Still needed before the affected work |
|---|---|---|
| Counting rules | Synthetic examples and conservative tie policy | Rules owner selects tie, blank-score and withdrawal rules. Review Q-03, Q-04 and Q-12. |
| Second round | FT-21 to FT-23 distinguish counting from proof obligations. Q-21 proposes six checks and a disclosure rule. | Reviewers confirm or change the Q-21 proposals, disclosure limits and proof design. Obtain independent technical review. |
| Eligibility and dispositions | Separate terminal states and external evidence requirement | Resolve authorization, replacement, abandonment and chain of custody. Specify signed records and privacy assumptions. |
| Verification and audit | Review verdicts and contradiction precedence | Define canonical format, paper authority, emergency route, audit escalation and trustee loss. |
| Human factors | Five planned user tasks and quality checks | Select study method, representative users, accessible equipment, thresholds and applicable standards. |
| Performance and time | [BV2181 capacity calculator and measurement plan](CAPACITY.md) | Set workload, equipment, legal deadlines and performance budgets. |
| Authorization | Draft roles and review process | Assign accountable people. Record owner acceptance before freezing Phase 1 or expanding scope. |

## Your first review exercise

1. Read [US-04](requirements/STORIES.md) and predict both [X and Y](RUNOFF.md) without consulting the answers.
2. Find SEC-003 in the [matrix](traceability/RTM.md). Open FT-21 and AT-03b. Explain why one checks the rule and the other checks which ballots contributed.
3. Consider a report whose labels and arithmetic agree but whose independent evidence is missing. Compare AT-18 with FR-05.4. Record any disagreement under the relevant question.
4. Try [another domain](https://masiarek.github.io/requirements-guide/#practice) and reuse the [workbook](https://github.com/masiarek/requirements-guide/blob/main/templates.md).

## Maintaining this baseline

The [documentation checker](https://github.com/masiarek/star-secure-spec/blob/main/traceability/check.py) validates the links between recognized IDs and recomputes synthetic arithmetic. Run `python3 traceability/check.py --write` to regenerate the [answer key](data/RESULTS.md) and traceability matrix. GitHub runs the checker on pushes and pull requests. It never produces election verification evidence. For the broader method see [Requirements Lab on GitHub](https://github.com/masiarek/requirements-guide).
