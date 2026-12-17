# How we manage the specification

[Project map](../PROJECT_MAP.md) · [Lifecycle lesson](https://masiarek.github.io/requirements-guide/#lifecycle) · [AI collaboration](https://masiarek.github.io/requirements-guide/#agents) · [Reusable workbook](https://github.com/masiarek/requirements-guide/blob/main/templates.md)

<a id="intake"></a>
## How we handle new ideas

1. Translate the suggestion into a user question and search the [topic index](../PROJECT_MAP.md#topics), glossary and existing IDs. Reuse the closest item. A synonym or screenshot rarely needs its own requirement.
2. Identify the smallest useful change. A historical issue may give us an example or a test. Check the governing rule before treating external behavior as expected.
3. Keep each decision in one place. Definitions belong in the glossary, unresolved decisions and rejection reasons in Questions, future work in the roadmap, comparisons in Related. Link to that location from the index when readers need a new search term.
4. Promote an idea into the FSD only when it serves the current scope and has an observable outcome. Link a positive and negative check, review privacy implications and regenerate the RTM. Record outstanding decisions explicitly.
5. In the PR state what changed, what stayed out and what was actually checked. Update the index when the decision changes. Leave duplicates without new files or IDs.

**Credit design ideas.** Answer the reader’s question in STAR Secure terms first. Link to our guide or worked example for the next step. Thank the original authors at the end of the topic or page and link to the specific idea. Keep sources for standards, data and quotations beside the claims they support. Use [Related projects](../RELATED.md) for side-by-side comparisons.

**Example.** “Email a receipt”, “confirmation code” and “download my vote” all lead to [SEC-002](../FSD.md#sec-002). A new screenshot adds work only if it exposes a missing behavior, harmful disclosure or test gap.

## Writing standard

One stable ID per obligation. Group related clauses under a parent. State the actor, condition, action and observable outcome. Define inputs, units, limits, exceptions and state changes. Use **shall** or an imperative for required behavior, **may** for options and **should** for recommendations. Retire IDs with a history entry. Never reuse them.

**Example.** “Verify securely” cannot be tested. Under SEC-003, given valid cast evidence and correct score totals, the verifier shall reject a runoff aggregate that differs from the one recomputed from the authenticated cast set. See AT-03b. Pair it with AT-03 to catch a verifier that always rejects.

## Work packages and accountability

These proposed assignments identify reviewer roles. No individual acceptance or authorization is implied. All controls remain required. Treat unknown risk as unresolved.

| Package | Origin and scope | Responsible reviewer | Critical failure and dependencies |
|---|---|---|---|
| WP-1 · Rules | G-1, G-2 · FR-01, FR-04, SEC-019 | Election rules lead | Wrong outcome. Depends on Q-03, Q-04, Q-11, Q-12, Q-19. |
| WP-2 · Voting | G-3, G-4 · FR-02, FR-03, FR-09, SEC-001, SEC-002, SEC-009, SEC-010, SEC-014, SEC-017, NFR-02, NFR-05 | Accessibility and privacy leads | Exclusion, linkage or incorrect intent. Resolve Q-02, Q-05, Q-06, Q-07, Q-16. |
| WP-3 · Evidence | G-1, G-2, G-3 · FR-05, SEC-003–006, SEC-008, SEC-011, SEC-015, SEC-016, SEC-018 | Independent verifier and audit leads | False acceptance or unauthorized disclosure. Depends on WP-1, WP-2 and ADR-03 through ADR-05. |
| WP-4 · Operations | G-1, G-5 · FR-06–08, SEC-007, SEC-012, SEC-013, NFR-03, NFR-04 | Operations lead | Lost votes, failed recovery or late verification. Depends on audit, batch, capacity and deadline decisions. |

## Development and testing lifecycle

| Development stage | Parallel testing work | Exit evidence |
|---|---|---|
| Discover | Identify affected users and failure impact | Agreed scope, goal and story |
| Specify | Write acceptance criteria and map each clause | Reviewed FSD change, RTM and remaining questions |
| Design | Derive independent examples and invalid inputs | Decision record, model and checked answers |
| Implement after approval | Functional unit testing (FUT) and component checks | Reviewed module, revision and test evidence |
| Integrate | System integration testing (SIT) across tally, records and review boundaries | Versioned interface and disagreement reports |
| Validate | System, security, regression and user acceptance testing (UAT) | Findings, independent reviews and retests |
| Decide and maintain | Monitor changes and reopen affected cases | Signed scope, remaining risks and withdrawal conditions |

## Change control and definition of done

1. Open a change record with reason, origin, owner, criticality, priority, baseline and affected IDs. Link the issue or pull request.
2. Trace both ways. Identify dependent clauses, scenarios, technical decisions, code modules if any, configuration items and approvals affected. Keep teaching assumptions separate from legal rules.
3. Update the authoritative source. Explain expected-result changes with an independent hand calculation. Never copy a new answer from the system being evaluated.
4. Rebuild the RTM, review differences and run documentation checks. Archive superseded evidence with its original configuration. Record unresolved risks and disagreement.
5. Ask a different reviewer to challenge the change. Record review outcome, date and revision. Publish drafts as drafts. Approval requires an accountable human decision.

A documentation change is ready for review when terms, sources, cases, links and consequences are clear. Approval of a requirement, implementation, passing tests, independent verification and operational acceptance are separate states.

## Record ownership

The FSD owns requirement wording and IDs. Stories own user intent. Test tables own links and required observations. The data catalogue owns arithmetic examples. The decision register owns alternatives. Git history and pull requests retain modifications and comments. Future run records own actual results, build identifiers, configurations, evidence and defects. No implementation or result is inferred from a populated test table.
