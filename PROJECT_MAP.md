# STAR Secure project map

**Research draft. [Phase 1 Rust work](phase1/README.md) is active on invented examples. Later phases remain on hold.** Start with the question you need to answer. For review decisions see [readiness](PROCESS.md).

**New here?** Start with [the five-ballot puzzle](SCENARIOS.md). Then review [how the encrypted runoff works](RUNOFF.md). The current priority is one single-winner contest. See [what still blocks implementation](PROCESS.md) and [what each phase gate must freeze](GATES.md).

<a id="topics"></a>
## Find a topic

Use familiar words such as **email**, **race**, **receipt**, **blank**, **tie** or **HE**. The links take you to the maintained text. For a specific requirement or test ID, use the [full traceability matrix](traceability/RTM.md).

| Topic and related terms | Standing | Read next |
|---|---|---|
| What does secure mean? Voter intent, ballot secrecy, eligibility, evidence, auditability, coercion and recovery | Guide | [What can a voter or reviewer check?](requirements/SECURE.md) · [Two files can agree and the winner can still be wrong](requirements/SECURE.md#two-records) |
| About, transparency, project status, open source, verification, keys | Research | [About STAR Secure](ABOUT.md) |
| Election, contest, race, seat, district, HOA | Definition | [Glossary and example](GLOSSARY.md#contests) |
| Try me, demo election, test drive, home page | Open | [Q-36 · Administrator walkthrough](QUESTIONS.md#try-setup) |
| Administrator registration, sign up, organization ID, URL slug | Open | [First visit](testing/BPML.md#first-visit) · [Q-36 · Getting started](QUESTIONS.md#administrator-registration) · [Direct sign-up link](QUESTIONS.md#direct-signup) |
| Organizer sign-in, single sign-on, OpenID Connect, OIDC, WebFinger, identity provider, email domain, Pocket ID, passkey | Open | [STAR Secure provider setup guide](help/provider-setup.md) · [Sign-in walkthrough](testing/BPML.md#passkey) · [Q-36 · Officer access and approval](QUESTIONS.md#organizer-sign-in) |
| Terms of use, changes during voting, account deletion | Open | [Q-19 · Service terms](QUESTIONS.md#terms-of-use) |
| Election title, case-insensitive sorting, language, Unicode | Open | [Q-36 · Sorting titles](QUESTIONS.md#title-sort) |
| Election options, presets, condominium, ownership shares, several seats, sensitive vote | Example | [Compare five drafts](architecture/DESIGN.md#options) |
| Administrator settings, personal preferences, new draft defaults, notifications | Proposed | [Q-36 · Administrator settings](QUESTIONS.md#admin-preferences) |
| My profile, first name, last name, display name, Keycloak redirect, loading failure | Proposed | [Q-36 · Correct a name](QUESTIONS.md#edit-profile) |
| Active administrator, navigation bar, initials, last login | Open | [Q-36 · Which account is active?](QUESTIONS.md#active-account) |
| Dashboard, organization filter, election number, Test or Live, closed elections | Open | [Q-36 · Dashboard examples](QUESTIONS.md#dashboard-filters) |
| Practice feature flags, simulated approval, payment requested and received | Proposed | [Q-36 · Practice and live workflows](QUESTIONS.md#practice-approval) |
| Large election rehearsal, voter import errors, delivery retries, simulated payments | Proposed | [Q-36 · Practice with 25 voters](QUESTIONS.md#large-election-rehearsal) |
| Support levels, fee waiver, Needs payment, fundraising platforms | Open | [Q-36 · Support and funding review](QUESTIONS.md#support-options) |
| Hosting, email costs, billing, sponsorship, donations | Open | [Q-36 · Keeping the service free](QUESTIONS.md#operating-costs) |
| Organization, roles, administrator, succession | Open | [Q-36 · Who manages elections?](QUESTIONS.md#q-36) |
| Anonymity, audit access, CSV, publication batches, Publish results | Open | [Q-08 · Disclosure review](QUESTIONS.md#disclosure-review) |
| Results viewing, administrator access, live totals, secret ballot, show of hands | Open | [Q-08 · Who sees results and when](QUESTIONS.md#results-viewing) |
| Primary contact for voters, help email, Reply-To, SMS notices | Open | [Q-36 · Who answers voters’ questions?](QUESTIONS.md#voter-contact) |
| Voter sign-in, invitation, access key, password, authentication | Open | [Q-38 · Ballot access](QUESTIONS.md#q-38) · [Missing invitation and key recovery](QUESTIONS.md#missing-invitation) |
| Paste voter list, blank email, trailing newline, missing contact | Proposed | [Q-38 · Four addresses and five rows](QUESTIONS.md#blank-roster-lines) |
| Voter ID, ballot ID, eligibility, family email, co-owners | Draft | [Shared contacts](QUESTIONS.md#shared-contacts) · [AT-22](TESTS.md#at-22) |
| Voter limit, maximum responses, classroom demo, automatic closure | Open | [Q-36 · What does 42 measure?](QUESTIONS.md#response-limit) |
| Anonymous quick poll, IP address | Rejected | [Why open links fail](QUESTIONS.md#quick-polls) |
| Voter email privacy, another administrator, roster reuse, private delivery | Proposed | [Q-37 · Copy permissions](QUESTIONS.md#copy-email-privacy) |
| Copy election, reuse voter emails, missing invitations, delivery queue, bounce | Proposed | [Q-37 · Copy and check invitations](QUESTIONS.md#copy-invitations) |
| Finalized, Scheduled, Ready to run, Running, invitation timing, early close | Open | [Q-37 · Dashboard walkthrough](QUESTIONS.md#scheduled-status) |
| Schedule, opening, closing, time zone | Draft | [Q-37](QUESTIONS.md#q-37) · [FT-31](TESTS.md#ft-31) |
| STAR Voting Lab, practice results, reports, voting method comparisons | Example | [Open the Voting Lab](https://masiarek.github.io/star-secure-spec/phase1/play.html). Edit a practice ballot to update the text report and the bars. Choose **More → Compare voting methods** to keep those voters, or try [nine voters under STAR, Ranked Robin and RCV-IRV](https://masiarek.github.io/star-secure-spec/phase1/play.html#compare-nine). |
| Practice ballot, test or live, production, rehearsal, training | Draft | [Try it](https://masiarek.github.io/star-secure-spec/practice.html) · [Isolation check](ROADMAP.md#rehearsal) · [FT-32](TESTS.md#ft-32) |
| Ranked Robin, Copeland, Schulze, Condorcet winner, voting criteria | Lesson | [Why Cat wins](METHODS.md#pet-schulze) · [When winners differ](phase1/README.md#do-ranked-robin-and-schulze-agree) · [Compare 15 criteria](https://masiarek.github.io/star-voting-library/method_comparisons/robin_star/compare.html) |
| RCV, IRV, RCV-IRV, ranked choice voting, instant runoff | Terminology | [Why the name matters](phase1/README.md#one-group-of-voters-three-counts) · [Library terminology guide](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) |
| Synthetic inputs, synthetic voters, synthetic ballots, synthetic election, sample ballots, test data, fixtures | Definition | [Glossary](GLOSSARY.md#synthetic-inputs) · [Data dictionary](data/README.md) |
| STAR Ballot Format, paper entry, multiple marks, spoiled paper, CSV words or symbols | Proposed | [Eight papers and three CSV views](data/star-ballot/index.md) · [YAML and CSV practice file checks](data/star-ballot/index.md#import-review) · [Open decisions](QUESTIONS.md#paper-decisions) |
| Condorcet Election Format, CEF, .cvotes, reserved characters, Ranked Robin | Deferred | [What a ranking preserves](data/star-ballot/index.md#condorcet) |
| Group practice, STAR Voting Room, saved results | Example | [Run a group exercise and check the outcome](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/room.html) · [What transfers from Condorcet.Vote](RELATED.md#condorcet-vote) |
| Upload election parameters, import practice ballots later, JSON template, batch replay | Deferred | [Two-stage practice import](ROADMAP.md#practice-import) |
| Demo, sandbox, CSV import, YAML, multiplier, weighted voting | Deferred | [Copies and weights](ROADMAP.md#copies-vs-weight) |
| Secret ballot, anonymity, coercion, buying votes, observer | Draft | [Privacy review](SECURITY-ASSURANCE.md#secret-ballot) · [AT-24](TESTS.md#at-24) |
| Hybrid voting, in person and online, duplicate imports | Deferred | [Q-35 · One contest across two channels](QUESTIONS.md#hybrid-voting) |
| Submit ballot, review screen, approval, plurality, 0 or 1 | Example | [Review or receipt?](RELATED.md#review-or-receipt) |
| Email, receipt, confirmation code, hash, CSV export, verification | Draft | [Receipt checks](ROADMAP.md#receipt-exports) · [SEC-002](FSD.md#sec-002) |
| Edit after cast, replacement, challenge, spoiled ballot | Draft | [Attempt rules](FSD.md#fr-03) · [AT-21](TESTS.md#at-21) |
| Blank, explicit zero, same score for all | Draft | [Q-04 · Alternatives](QUESTIONS.md#q-04) · [FT-30](TESTS.md#ft-30) |
| Budget approval, Yes / No / Abstain, majority | Deferred | [Did the budget pass?](ROADMAP.md#budget-vote) |
| Abstain, abstention, no opinion, NOTA, multiple races | Deferred | [Three-contest report](ROADMAP.md#abstention) |
| Quorum, turnout, threshold, participation | Deferred | [Ten-member example](ROADMAP.md#abstention-quorum) |
| Voting styles, backup choices, equal weight, opposite ballots | Lesson | [Compare scores](METHODS.md#styles) · [Balance two ballots](METHODS.md#opposites) · [Ice cream experiment](https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=surprise&report=steps#balance) |
| Protest vote, range of scores, BV1680, span, differentiation, variance | Example | [Compare measures](testing/BPML.md#span) · [One-star ballots](testing/BPML.md#bv1680) |
| Duplicate candidate names, ballot labels, same name | Example | [Distinguish candidates](RELATED.md#candidate-labels) |
| Candidate order, draw lots, keep order as entered, shuffle off by default in practice | Example | [Keep scores with IDs](RELATED.md#candidate-order) |
| STAR runoff, second round, pairwise comparisons, HE, homomorphic encryption | Open | [Worked example](RUNOFF.md) · [Q-21](QUESTIONS.md#q-21) |
| Score distribution, histogram, two tied leaders, jaymasl | Example | [Same scores, different winners](RUNOFF.md#same-distributions) · [Rust counter comparison](RELATED.md#star-voting-alpha) |
| Tie, tiebreaker, tie-breaking, cycle, drawing lots | Draft | [Stopping rule](FSD.md#fr-04-6) · [Alternatives](QUESTIONS.md#q-03) · [Ballot order draw](QUESTIONS.md#ballot-order-draw) · [Practice election settings](phase1/README.md#election-settings) |
| Bloc STAR, Block STAR, multi-winner, seats | Deferred | [Two seats](ROADMAP.md#bloc) · [Four-seat tie](ROADMAP.md#bloc-08) |
| N of M, selection limits, require full vote | Example | [Changing the second winner](ROADMAP.md#selection-limits) |
| Approval, Plurality, Ranked Robin, proportional STAR | Deferred | [Compare methods](METHODS.md) · [Roadmap](ROADMAP.md#future-methods) |
| Paper, audit, RLA, scanner, iPhone | Open | [Audit design](QUESTIONS.md#q-09) · [Deferred phone exercise](ROADMAP.md#phone-count) |
| Remote voting, personal device, outage | Open | [Q-35 · Missing evidence](QUESTIONS.md#q-35) |
| CryptoVote, ring signatures, voting key, repeated use | Open | [Q-35 · One voting right](QUESTIONS.md#remote-authorization) · [CryptoVote comparison](RELATED.md#cryptovote) |
| Open source, Condorcet PHP, ElephStamp, timestamps, curve25519-dalek, Caddy | Example | [What each component can show](RELATED.md#open-source) |
| ElectionGuard, Microsoft, Rust, library | Reference | [Design comparison](ELECTIONGUARD.md) |
| BetterVoting, sister projects, historical issues | Reference | [Related systems](RELATED.md) |
| Polling place, voting booth, ballot box, public recount, verification | Example | [What can I check for myself?](ABOUT.md#polling-place) · [Five-ballot puzzle](SCENARIOS.md) |
| How an election works, election lifecycle, organizer steps, BPML, business process master list | Reference | [Five election steps](testing/BPML.md) · [Who checks each step](testing/BPML.md#election-checks) · [Runoff checks](testing/BPML.md#runoff-checks) |
| Testing, UAT, RTM, test methods | Reference | [Methods](TESTS.md#methods) · [Acceptance](testing/ACCEPTANCE.md) · [Traceability](traceability/RTM.md) |

**Draft** means proposed behavior. **Open** means a decision remains. **Deferred** means outside the current work. **Rejected** records an explicit exclusion. Definitions, examples and references help explain the design. None of these labels indicates passed system tests.

[How we handle new ideas](governance/WORKFLOW.md#intake)

## Find a document by task

| Task | First stop | Follow up |
|---|---|---|
| Define the problem | [Problem statement](requirements/PROBLEM.md) | [Goals](FSD.md#goals) |
| Understand user intent | [Stories](requirements/STORIES.md) | [Glossary](GLOSSARY.md) |
| Find a rule | [Requirements register](traceability/RTM.md#requirements) | [Authoritative wording](FSD.md) |
| Find an expected observation | [Test case register](traceability/RTM.md#tests) | [Technical checks](TESTS.md) or [user acceptance](testing/ACCEPTANCE.md) |
| Recalculate a result | [Synthetic inputs](data/README.md) | [Expected results](data/RESULTS.md) |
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
2. In the [ballots](data/ballots.csv), find same_totals_x and same_totals_y. Sum each column. Mark each row for A, B or neither before opening the [answer key](data/RESULTS.md#same_totals_x).
3. Compare your work with [FT-21](TESTS.md#ft-21). Both elections score 10, 11, 0. In X, Pizza wins 2–1. In Y, two ballots score the finalists equally and Pie wins 1–0.
4. Give X the runoff report from Y. The expected verdict is rejection. Explain why checking the score totals alone misses this error. See [SEC-003](FSD.md#sec-003) and the [worked explanation](RUNOFF.md).

Record disagreements under [Q-21](QUESTIONS.md#q-21). Expected observations describe proposed checks. They provide no evidence of execution.

## Repository boundaries

Keep STAR Secure requirements, scenarios and expected observations together here. The two registers are views of the same generated matrix. Edit the underlying clauses and test rows, then regenerate the matrix using the [maintenance instructions](PROCESS.md).

Use the [STAR Voting Library](https://github.com/masiarek/star-voting-library) for teaching, runnable reference elections and cross-method comparisons. Its [case index](https://github.com/masiarek/star-voting-library/tree/master/07_Concepts/YAML_test_case_index) helps locate a single dataset. Record the repository, revision and case ID when citing an external example. A library FR number has meaning only within its own document.

The [BetterVoting application](https://github.com/masiarek/star-server) has its own code and tests. Keep its results separate from STAR Secure review evidence. See [Gate 1](GATES.md#gate-1) for the current scope and review roles.
