# Working in STAR Secure

This repository contains a research specification and its documentation checks. Keep Rust and other election implementations out of this workstream until the owner explicitly starts a scoped implementation phase.

- Read PROCESS.md, governance/WORKFLOW.md and the relevant clauses, questions and data before editing. The companion course is https://masiarek.github.io/requirements-guide/#agents.
- Use synthetic examples only. Never commit participant data, voter records, operational logs or secrets.
- Preserve stable IDs and public links. Use the existing FSD clause and test table conventions. Document changes to outputs and independently recalculate every affected example.
- Record ambiguity in QUESTIONS.md or the design register. Never silently pick a jurisdiction, proof suite, certification rule or usability threshold.
- After changes run `python3 traceability/check.py --write`, review the RTM diff and run `python3 traceability/check.py`. Edit source tables rather than generated RTM.md.
- In change summaries identify affected IDs, assumptions, checks actually performed, missing evidence and required decisions. No agent can grant approval or treat specification checks as executed system tests.
