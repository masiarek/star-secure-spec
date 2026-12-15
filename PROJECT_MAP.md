# STAR Secure project map

**Research draft. Implementation remains on hold.** Start with the question you need to answer. For review decisions see [readiness](PROCESS.md).

| Task | First stop | Follow up |
|---|---|---|
| Define the problem | [Problem statement](requirements/PROBLEM.md) | [Goals](FSD.md#goals) |
| Understand user intent | [Stories](requirements/STORIES.md) | [Glossary](GLOSSARY.md) |
| Find a rule | [Requirements register](traceability/RTM.md#requirements) | [Authoritative wording](FSD.md) |
| Find an expected observation | [Test case register](traceability/RTM.md#tests) | [Technical checks](TESTS.md) or [user acceptance](testing/ACCEPTANCE.md) |
| Recalculate a result | [Synthetic inputs](data/README.md) | [Expected results](data/expected.json) |
| Review a decision | [Open questions](QUESTIONS.md) | [Design register](architecture/DESIGN.md) |
| Change a document | [Writing and review standards](governance/WORKFLOW.md) | [Bidirectional matrix](traceability/RTM.md) |

## Read one item at a time

From the specification checkout, use an exact active ID. The first command shows a rule and its planned checks. The second shows one check and all its linked clauses.

```sh
python3 -B traceability/lookup.py FR-04.7
python3 -B traceability/lookup.py FT-21
```

## First review · Can equal totals produce different winners?

1. Read [FR-04.7](FSD.md#fr-04-7) and [FR-04.8](FSD.md#fr-04-8). Identify how each ballot contributes to the runoff and how the winner is selected.
2. In the [ballots](data/ballots.csv), find same_totals_x and same_totals_y. Sum each column. Mark each row for Ash, Birch or neither before opening the [answer key](data/expected.json).
3. Compare your work with [FT-21](TESTS.md#ft-21). Both elections score 10, 11, 0. In X, Ash wins 2–1. In Y, two ballots rate the finalists equally and Birch wins 1–0.
4. Give X the runoff report from Y. The expected verdict is rejection. Explain why checking the score totals alone misses this error. See [SEC-003](FSD.md#sec-003) and the [worked explanation](RUNOFF.md).

Record disagreements under [Q-21](QUESTIONS.md#q-21). Expected observations describe proposed checks. They provide no evidence of execution.

## Repository boundaries

Keep STAR Secure requirements, scenarios and expected observations together here. The two registers are views of the same generated matrix. Edit the underlying clauses and test rows, then regenerate the matrix using the [maintenance instructions](PROCESS.md).

Use the [STAR Voting Library](https://github.com/masiarek/star-voting-library) for teaching, runnable reference elections and cross-method comparisons. Its [case index](https://github.com/masiarek/star-voting-library/tree/master/07_Concepts/YAML_test_case_index) helps locate a single dataset. Record the repository, revision and case ID when citing an external example. A library FR number has meaning only within its own document.

The [BetterVoting application](https://github.com/masiarek/star-server) has its own code and tests. Keep its results separate from STAR Secure review evidence. Assign implementation ownership when a scoped implementation phase begins.
