---
title: How an election works
---
<a id="automatic-runoff--business-process-master-list"></a>
<a id="star-secure--business-process-master-list"></a>
# How an election works

Follow a club vote from the first draft to the final count. Each step links to a practice activity or worked example. You can try them without an account. No real votes are collected.

<a id="election-steps"></a>
## An election in five steps

Imagine a club choosing one ice cream flavor. In **[STAR Voting](../RUNOFF.md)**, short for Score Then Automatic Runoff, members give each choice 0 to 5 stars. The two highest totals advance. Each ballot backs the finalist it scored higher. Both scores count toward the star totals. Matching scores show equal support in the runoff.

**Organizing the vote?** [Start with the organizer’s first visit](#first-visit). Anyone can preview a practice ballot. Only someone the club has authorized should set up its election.

1. **[Describe the election](../QUESTIONS.md#try-setup).** Name the club and ask “Which flavor should we serve?” List Vanilla, Chocolate and Mint. Preview the ballot as a voter would see it.
2. **[Confirm the rules](../architecture/DESIGN.md#options).** Choose a rehearsal or a live election. Set the schedule, time zone, tie procedure and checks. Test with invented ballots. Lock the approved settings and publish them **before** voting opens.
3. **[Prepare voter access](../QUESTIONS.md#missing-invitation).** Check who may vote and who can help if an invitation goes missing. Keep the voter list private. A replacement invitation must never give someone a second vote.
4. **[Open voting](../phase1/play.html?scenario=surprise).** Try scoring the flavors in the practice lab. In the proposed election, members review their scores before the system locks each ballot. They can cast it or [challenge it](../GLOSSARY.md#challenge) to check the recording and start again. Only the practice lab shows results while people vote.
5. **[Close, count and publish](../data/RESULTS.md#base).** Account for every attempt, lock the closing record and use the same cast ballots in both rounds. Publish the permitted results and supporting evidence. Report the independent checks separately. An authorized person still decides whether to certify the result.

**Can you find the five ballots that counted?** Chocolate leads Vanilla 18 stars to 15. Vanilla wins the runoff 3–2. Of seven attempts, one was challenged and one was abandoned. Try [swapping a cast ballot with a challenged one](../data/RESULTS.md#disposition_swap). Would checking the totals alone catch the switch? [Check your reasoning against test AT-18](../TESTS.md#at-18).

[See who checks each step](#election-checks) · [Check the automatic runoff](#runoff-checks) · [Read the user stories](../requirements/STORIES.md)

**What can I verify today?** [Compare the voting booth, ballot box and public count](../ABOUT.md#polling-place) with the checks in STAR Secure. [Phase 1](../GATES.md#gate-1) lets you recount invented ballots and check a report against sample records. Invitations, opening and closing are design exercises. A live vote would start fresh, with all practice votes left out.

Thank you to the [Condorcet.Vote team](https://condorcet.vote/en/how-it-works#creer) for the five steps in their organizer guide. Here the club uses STAR scores and an automatic runoff to choose one winner.

<a id="first-visit"></a>
## The organizer’s first visit

**Design exercise.** Imagine Oak Club is planning a vote. No forms here collect personal details. Pick a starting point.

| First visit | Expected next step | What to check |
|---|---|---|
| [Try a practice ballot](../practice.html) | Explore the count in your browser without an account. You can also [visit BetterVoting](https://bettervoting.com/) to see a separate election service. | Returning to setup should start with no practice votes. |
| [Create an organizer account](../QUESTIONS.md#administrator-registration) | Register a personal account and ask to act for Oak Club. | Two people enter the same club name. Neither controls the club just because they registered first. |
| [Sign in](../QUESTIONS.md#organizer-sign-in) | Return through an approved sign-in route. Check the account’s current permissions. | A former officer can still sign in. Their old session also exists. Neither route lets them manage the club after their role is revoked. |
| [I have a voter invitation](../QUESTIONS.md#q-38) | Follow the election’s voter instructions. | Keep voting access separate from organizer registration and keep account details out of ballots. |

**Who may proceed?** Authentication confirms which account signed in. Authorization determines which actions its owner may take. After a grant is approved, show only [elections this person manages](../QUESTIONS.md#managed-elections). Have one officer sign in twice. Can they supply both approvals to close the election? [AT-07](../TESTS.md#at-07) requires two distinct authorized people.

**Open decision for [Q-36](../QUESTIONS.md#q-36).** What evidence establishes the first officer’s authority and who checks it? Until that is settled, keep the request pending in this exercise. Voter access and organizer accounts belong to [Phase 4](../GATES.md#gate-4) and [Phase 5](../GATES.md#gate-5), respectively.

<a id="passkey"></a>
### What happens when an officer uses a passkey?

Imagine an Oak Club officer using the club’s usual sign-in. A **passkey** lets the officer prove control of an account by unlocking a device. The club’s [identity provider](../GLOSSARY.md#oidc) is the service that confirms which account signed in. This exercise assumes a future STAR Secure server and [a provider already approved for the club](../help/provider-setup.md).

| Step | Who communicates | What crosses the boundary |
|---|---|---|
| 1 · Start | Browser → STAR Secure | The officer chooses the club’s sign-in option. STAR Secure starts a sign-in request and sends the browser to the approved provider. |
| 2 · Sign in | Browser ↔ Provider | The officer uses a passkey. The provider checks it and any group restrictions. The private key stays out of STAR Secure. |
| 3 · Return | Provider → Browser → STAR Secure | The browser brings a short-lived, single-use code back to the registered return address. |
| 4 · Verify | STAR Secure server ↔ Provider | The server exchanges the code directly, checks that the response belongs to this sign-in and validates the provider’s signed identity statement. |
| 5 · Check authority | STAR Secure → Browser | The club’s current permissions determine which elections and actions the officer may access. Signing in alone grants no right to close a vote. |

**Try two failures.** The browser reaches the provider but the STAR Secure server cannot. The exchange cannot finish, so the officer stays signed out. Now let the exchange succeed after the club has revoked the officer’s role. The account is recognized, but the club’s controls stay unavailable.

**Still open.** Who can restore access after a lost passkey? How would the club approve a replacement provider? See [the STAR Secure provider setup guide](../help/provider-setup.md#setup) and [the open questions for organizers](../QUESTIONS.md#organizer-sign-in). This exercise issues no voting credentials.

**Further reading.** [Pocket ID](https://pocket-id.org/docs/introduction) illustrates passkey sign-in. For the technical details, see [the OpenID Connect code flow](https://openid.net/specs/openid-connect-core-1_0.html#CodeFlowSteps) and [how to bind the code to the request](https://www.rfc-editor.org/rfc/rfc9700.html#section-2.1.1).

<a id="election-checks"></a>
## What to check at each step

Use this checklist to see who is responsible, what they should see and when to pause for review. The last column links to draft requirements and proposed tests.

| Step and owner | What to inspect | When to stop or seek review | Trace |
|---|---|---|---|
| 1 · Organizer | The question, ordered choices and [ballot preview](../QUESTIONS.md#try-setup) match the intended contest. | Resolve [ambiguous labels](../RELATED.md#candidate-labels). Changing the order after freeze and before voting requires a new election ID. | [FR-01](../FSD.md#fr-01) · [FT-02](../TESTS.md#ft-02) |
| 2 · Election officers | The published setup includes the confirmed times, tie and disclosure rules. Rehearsal data stays separate. | Stop for incomplete settings or an ambiguous clock time. This draft requires explicit scores. [Blank handling](../QUESTIONS.md#q-04) remains open. | [FT-01](../TESTS.md#ft-01) · [FT-31](../TESTS.md#ft-31) · [FT-32](../TESTS.md#ft-32) |
| 3 · Roster manager | The approved list determines who can vote. Check [invitation recovery](../QUESTIONS.md#missing-invitation) for remote voting. In supervised voting check admission and paper accounting. | A shared inbox cannot merge two voting rights. No officer acting alone can issue a vote to themselves on someone else’s behalf. | [SEC-001](../FSD.md#sec-001) · [AT-20](../TESTS.md#at-20) · [AT-22](../TESTS.md#at-22) |
| 4 · Voter and polling staff | Review and correct scores before commitment. Record a cast only with acceptance evidence from outside the voting device. | A challenge allows a fresh attempt. A confirmed cast ends voting for that voter. A lost response stays pending until reconciled. | [FR-02](../FSD.md#fr-02) · [AT-21](../TESTS.md#at-21) · [FT-28](../TESTS.md#ft-28) |
| 5 · Officers, witnesses and verifiers | Require independent approval to close. Witnesses sign the same closing record. Follow [SR-01 through SR-07](#runoff-checks) below and reconcile paper where required. | Block closure if an attempt has no final status or conflicting statuses. Missing evidence means INCOMPLETE. Contradictions mean REJECTED and take precedence. Both block certification. VERIFIED never certifies automatically. | [AT-07](../TESTS.md#at-07) · [FT-07](../TESTS.md#ft-07) · [FT-10](../TESTS.md#ft-10) · [FR-05](../FSD.md#fr-05) |

**Still to decide.** Who can authorize a change of officers, which clock determines an on-time submission, and how should a voter recover access? See [Q-36](../QUESTIONS.md#q-36), [Q-37](../QUESTIONS.md#q-37) and [Q-38](../QUESTIONS.md#q-38).

## Inside step 5 · The automatic runoff

[Learn the count](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff.html) · [Encrypted example](../RUNOFF.md) · [Open design question Q-21](../QUESTIONS.md#q-21)

### Count one example before reading about encryption

The [automatic runoff examples document](https://docs.google.com/document/d/1Htd-g_SX-KneqcsSdqaowlTosR57VljpLEFA34sHO24/edit?tab=t.0) gives two ballots of 5, 4, 0 and one of 0, 5, 0. The totals are A = 10, B = 13, C = 0. The first two ballots favor A by one point each. The last favors B by five points but contributes only one preference. A wins 2 to 1. Compare this with X in the encrypted example, where the last ballot is 0, 3, 0 instead.

<a id="suggested-bpml-entries"></a>
<a id="runoff-checks"></a>
## Seven checks for the automatic runoff

Follow the ballots from selection through verification. These seven proposed checks belong to STAR Secure. See the [counting requirements](../FSD.md#fr-04) and [test cases](../TESTS.md#functional-checks).

| Runoff check | Requirement or reference | Test case | Expected result |
|---|---|---|---|
| SR-01 · Establish eligible inputs | FR-04.1–2, SEC-018 | FT-09, AT-18 | Freeze the same authenticated cast set for both rounds. Exclude challenged and abandoned attempts. |
| SR-02 · Select finalists | FR-04.3–6 | FT-11, FT-12 | Advance two highest scorers. Two tied leaders advance. Stop when the draft cannot select two. Resolve Q-03 before adopting another rule. |
| SR-03 · Compare each ballot | FR-04.7, BV705 | FT-21, FT-22 | Higher score gives one preference regardless of gap. Prove consistency for encrypted comparisons. |
| SR-04 · Account for equal scores | FR-04.7, FR-04.11 | FT-11, FT-21 | Neither gets a preference on that ballot. Retain it in the cast count. A preferences + B preferences + neither equals cast count. |
| SR-05 · Determine winner | FR-04.8–10, BV90 | FT-11, FT-12, FT-21 | Higher preference count wins. X reverses the lead. Empty and unresolved contests have no winner. |
| SR-06 · Publish and explain | FR-04.11, NFR-05 | FT-11, NT-05 | Show totals and both preference counts plus neither for a completed runoff. Explain any denominator used. No invented counts for an unheld runoff. |
| SR-07 · Independently verify | SEC-003, SEC-004, SEC-018 | AT-03, AT-03b, AT-18 | Rebuild both rounds, check evidence and authorized openings. An altered runoff alone must fail even when score totals match. |

**For spreadsheet editors.** The [BetterVoting Business Process Master List (BPML)](https://docs.google.com/spreadsheets/d/1liOfuP3iE4Y5saNRTwB-j5JF42yO7sp9-1owNN4CCtg/edit?gid=0#gid=0) lists **BV90** for a score leader losing the runoff, **BV705** for the preference matrix and a separate tie procedure. For the proposed rows, use **Voting Methods** at Level 1 and **Voting Methods-Single Winner** at Level 2. The first column above supplies Level 3.

## How to read percentages

In Y, Pie has one preference, Cake has zero and two ballots favor neither. Pie has **1 of 1 expressed preferences** and **1 of 3 cast ballots**. Both descriptions are true. Reporting only “100%” hides the denominator. If nobody expresses a preference, the expressed-preference percentage is undefined. A tie in this draft remains unresolved.

[Two denominators, one winner](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/runoff_percentages.html) · [Example with nine candidates](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/cases/cases_pages/06b_c9_runoff-overturns-leader.html) · [Slide outline](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/STAR_Automatic_Runoff_slides.html)

## BetterVoting test catalogue

[Compare election and contest terminology in BetterVoting](../RELATED.md#terms).

Use the [test catalogue](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit?gid=0#gid=0) to find specific cases and the [STAR Voting Education and Test-Case Library](https://masiarek.github.io/star-voting-library/) for explanations and examples. The [functional specification](../FSD.md) defines STAR Secure behavior.

These are thematic matches. Search by BV ID if the sheet is reordered. The links point to the rows at review time. No BetterVoting pass or failure is a STAR Secure result.

| Catalogue case | Process | Requirement → local test | Reuse decision |
|---|---|---|---|
| [BV10](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A6:V6) · Equal preference | SR-04 | FR-04.7 → FT-11 | Adapt the two-candidate example to our three-candidate synthetic profile. |
| [BV90](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A29:V29) and [BV155](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A55:V55) · Score leader loses | SR-05 | FR-04.8 → FT-21 | Use X as an independently calculated reversal. Confirm source ballots before calling it an exact reproduction. |
| [BV200](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A65:V65) · Ties and equal preferences | SR-04, SR-05 | FR-04.7, FR-04.9 → FT-12 | Distinguish equal scores on one ballot from a tied contest. |
| [BV210](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A67:V67) · Reporting equal preferences | SR-06 | FR-04.11, NFR-05 → UAT-06 | Review denominator labels and raw counts. Keep the [historical display issue](https://github.com/Equal-Vote/star-server/issues/802) separate from local findings. |
| [BV705](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A183:V183) · Preference matrix | SR-03 | SEC-005 → FT-22 | Reuse the logic. The public example cannot authorize extra encrypted openings. |
| [BV1680](#bv1680) · One-star pattern | SR-02, SR-06 | [FR-04.6](../FSD.md#fr-04-6) → [FT-12](../TESTS.md#ft-12) | Additional worked example of a cutoff tie. |
| [BV2120](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit#gid=0&range=A470:V470) · Multi-level tie | SR-05 | FR-04.9 → FT-12 | Compare policies under Q-03 before adopting any winner. |

For an exact import, record a versioned source, candidate order, ballot multiplicities, blanks, tie and rounding policies, then derive totals, finalists, preferences and verdict separately. Review any difference. Never infer cryptographic validity from a matching winner.

<a id="bv1680"></a>
## BV1680 · Can three identical ballots leave the result unresolved?

**Classification.** A synthetic scenario for testing finalist selection and explaining a [voting style](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/voting_styles/protest_vote.html). “Protest” describes one possible intention. The count can establish only the recorded scores.

| Copies | Andre | Blake | Carmen | David | Ella |
|---|---|---|---|---|---|
| 3 | 0 | 1 | 0 | 0 | 0 |
| Total points | 0 | 3 | 0 | 0 | 0 |

**Expected observation under the Secure STAR draft.** Blake leads. Four candidates tie for the second finalist position. [FR-04.6](../FSD.md#fr-04-6) requires UNRESOLVED_TIE. Stop before opening any runoff. Blake would beat any one of the four 3–0 in a hypothetical comparison. Reporting an actual runoff or declaring Blake elected would bypass this draft’s stopping rule. Other tie protocols can differ.

**Range of scores.** Calculate maximum minus minimum within each ballot. Each has range 1 − 0 = 1. All 3 of 3 ballots (100%) fall in that bucket. The range of candidate totals is 3, a different statistic. As a control, add one all-zero ballot. The range-1 bucket becomes 3 of 4 (75%) and the range-0 bucket becomes 1 of 4 (25%). Candidate totals stay unchanged. State the denominator and include flat ballots in this exercise.

**Scope.** Use plaintext teaching data. Aggregate candidate totals alone cannot recover this distribution. For example, (0, 3, 0, 0, 0) plus two all-zero ballots has the same totals as the original three ballots and ranges 3, 0, 0. Any encrypted range report needs separate evidence and disclosure review.

**Historical context.** For [the BetterVoting election](https://bettervoting.com/tg284w/), [issue 1188](https://github.com/Equal-Vote/bettervoting/issues/1188) records the browser and beta setting behind the missing chart. [Issue 1187](https://github.com/Equal-Vote/bettervoting/issues/1187) concerned the administration screen. See also [the denominator discussion](https://github.com/Equal-Vote/bettervoting/issues/1487).

<a id="span"></a>
## Does a wider span express more preferences?

**Teaching exercise only.** Imagine the finalists are A and B. The ballot (5, 5, 5, 0, 0) gives neither finalist a preference. The narrower ballot (4, 3, 3, 3, 3) gives A one full runoff preference. If the finalists are A and E, the first ballot also gives A one preference. Span alone cannot measure influence.

For five candidates there are ten possible pairs. Count how many pairs have unequal scores to see how many possible runoffs the ballot distinguishes. Only the actual finalists matter for the single-winner runoff.

| Scores in A–E order | Span | Distinct scores | Population variance | Pairs with a preference |
|---|---:|---:|---:|---:|
| 5, 5, 5, 0, 0 | 5 | 2 | 6 | 6 of 10 |
| 5, 4, 3, 2, 0 | 5 | 5 | 2.96 | 10 of 10 |
| 4, 4, 3, 3, 2 | 2 | 3 | 0.56 | 8 of 10 |
| 5, 5, 5, 5, 5 | 0 | 1 | 0 | 0 of 10 |

**Why six?** Each of three candidates scored 5 beats each of two candidates scored 0. That gives 3 × 2 = 6 strict comparisons. The other four pairs tie. Separately, the mean score is 3 and the average squared deviation is (3 × 4 + 2 × 9) / 5 = 6. The two sixes are a coincidence. The second row shows how the measures diverge.

**Keep the denominator visible.** Under [STAR’s blank rule](https://www.starvoting.org/blank_vs_zero), three fives and two blanks give a span of 5. Looking only at the three marked fives gives a span and variance of zero. An explicit zero is a mark. A positive-only calculation discards it too. With no positive scores that calculation is undefined. Preserve raw blanks in synthetic exercises before converting them to zero. [Secure STAR currently requires explicit scores](../FSD.md#fr-02-2).

### Three different checks

- **Find a record.** [Tim Peters’ voter walkthrough](https://discuss.python.org/t/analyzing-the-2025-sc-election/105303/12) compares a receipt identifier with an exported row. This is read-only. For secret elections, use [encrypted evidence](../ROADMAP.md#receipt-exports) because a plaintext lookup can disclose choices to anyone holding the code.
- **Reproduce the outcome.** [His original count](https://discuss.python.org/t/analyzing-the-2025-sc-election/105303) runs Bloc STAR. Reproducing a result from a file still leaves the completeness and authenticity of the input to verify.
- **Explore voting patterns.** Histograms and repeated searches for a candidate who defeats every remaining opponent answer different questions. A tied pair can prevent a strict Condorcet winner even when Bloc STAR fills every seat. See [BetterVoting’s report proposal](https://github.com/Equal-Vote/bettervoting/issues/1196).

Use invented ballots for these statistics. They establish neither voter intent nor correct inclusion. Adding them to encrypted election reports would require separate evidence and disclosure review.
