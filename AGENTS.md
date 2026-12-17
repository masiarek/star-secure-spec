# Working in STAR Secure

Use PROJECT_MAP.md for routing and `python3 -B traceability/lookup.py FR-04.7` for a focused read. Substitute the relevant active ID. Read related sources as the task requires.

This repository contains a research specification and its documentation checks. The owner has authorized Phase 1 Rust prototyping in phase1/ only. Follow GATES.md for the scope, review and freeze decisions. Keep later phases on hold. For Rust changes run the build, format, Clippy, integration and schema checks in phase1/README.md.

- Read PROCESS.md, governance/WORKFLOW.md and the relevant clauses, questions and data before editing. The companion course is https://masiarek.github.io/requirements-guide/#agents.
- Use synthetic examples only. Never commit participant data, voter records, operational logs or secrets.
- Preserve stable IDs and public links. Use the existing FSD clause and test table conventions. Document changes to outputs and independently recalculate every affected example.
- Record ambiguity in QUESTIONS.md or the design register. Never silently pick a jurisdiction, proof suite, certification rule or usability threshold.
- After changes run `python3 traceability/check.py --write`, review the RTM diff and run `python3 traceability/check.py`. Edit source tables rather than generated RTM.md.
- In change summaries identify affected IDs, assumptions, checks actually performed, missing evidence and required decisions. No agent can grant approval or treat specification checks as executed system tests.

## Owner's review preference

For routine, reversible STAR Secure documentation improvements, act on recommendations proactively. Check the work, commit it, publish through the normal GitHub review workflow and verify the live GitHub Pages links. Give the owner a direct link to read and correct the published draft. Avoid repeated confirmation requests for work already authorized.

Distinguish publishing a proposal from approving a security claim, changing election rules or authorizing implementation. Keep open decisions explicit. Do not send material to external reviewers or services on the owner's behalf without explicit authorization.

Follow the [idea intake process](governance/WORKFLOW.md#intake) when reviewing outside examples. Search PROJECT_MAP.md first and reuse existing decisions and test IDs.

## Working independently

Adam authorizes proactive work within the requested scope. Choose sensible defaults, follow through on routine decisions, fix issues, verify changes and report outcomes without asking for repeated approval. Flag consequential assumptions. Pause for significant irreversible risk, unclear authority or a required approval. This preference preserves the research and human review boundaries above.

Commit small verified documentation changes frequently and publish drafts for Adam’s review without waiting for separate confirmation. Share verified GitHub Pages HTML links and use Safari when opening them locally.

Assume readers may be new to STAR Voting. Explain important terms in plain language on first use and link them to a relevant beginner guide, glossary entry or worked example. Keep the page understandable without following links.

Use **RCV-IRV** for instant runoff voting in Lab labels, reports and comparisons. Reserve **RCV** for ranked choice voting more broadly. Link the method name to the [Library’s terminology guide](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) on first use. Describe STAR ballots in stars and scores.
