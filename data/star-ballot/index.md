---
title: STAR Ballot Format v0.1
---
# STAR Ballot Format v0.1

**Draft for practice and review.** A paper ballot has a zero beside Alex, a blank beside Blair and a written abstention beside Casey. In a spreadsheet, enter `0,BLANK,ABSTAIN`. Anyone reading the file can tell what was on the paper, even if a practice rule later gives all three candidates zero stars.

[See eight ballots](#eight) · [Resolve two marks](#review) · [Compare file choices](#profiles) · [Check before loading](#import-review) · [File requirements](#validate) · [Review the open decisions](../../QUESTIONS.md#paper-decisions)

A **cast vote record (CVR)** describes selections in a contest. The draft also preserves papers awaiting review and papers set aside, so a reviewer knows which records reached the count. Only use invented ballots. Individual scores can identify people even without names.

## What gets saved?

1. **The original observation.** Preserve the actual marks. A missing field means the record is incomplete. A recorded blank says someone inspected that space.
2. **The decision.** Record which rule applied and what it changed. Keep the original observation. If the rule is missing or the intent is uncertain, hold the batch for review.
3. **The count and report.** Derive scores from accepted decisions. Report abstentions, spoiled papers and unresolved entries separately. A saved answer key lets a class check a calculation. It cannot choose the winner for the counter.

**JSON is the main record.** It keeps a named setup, the original marks and their status together. CSV is the spreadsheet view for entry or exchange with a matching setup. A user may choose words or symbols when saving CSV. Both describe the same ballot. Keep the original file alongside any conversion. No YAML or TOML file is required.

| File | What to look for |
|---|---|
| [Eight original ballots · JSON](eight.json) | Setup, candidate IDs and marks |
| [Words · CSV](words.csv) · [Paper symbols · CSV](paper.csv) · [Dash symbols · CSV](dash.csv) | Three views of the same batch. Use one. |
| [Worked answer · JSON](expected.json) | Six scored rows, two race abstentions and one equal preference |
| [Two marks · JSON](impact.json) · [Review queue · JSON](review.json) | Original marks, including multiple scores and unused papers |
| [Input schema](schema.json) · [CSV dictionaries](profiles.json) | File structure and exact token meanings |

<a id="import-review"></a>
## Check a practice file before loading it

**Have scores to try?** [Check a file in the Lab](https://masiarek.github.io/star-secure-spec/phase1/play.html#practice-file) to count it locally in one browser tab. [Start a practice room](https://star-voting-room.mobileoleander3.chatgpt.site/#practice-file) to review a batch with a group. Both read simple score tables. The detailed JSON records and CSV views above are separate exercises for reviewing paper marks.

| Step | What to check | If something fails |
|---|---|---|
| 1. Identify the input | Keep the original. Match the contest, method, seats, column order and score scale. In the paper exercise also check the setup revision and the [dictionary](#profiles). | Stop if the source gives only rankings. Knowing that Alex outranks Blair cannot tell you whether the scores were 5 and 4 or 5 and 0. |
| 2. Validate every row | Check for repeated names, missing columns, invalid scores and too many copies. Confirm what blanks and abstentions mean. | Correct the source and check the whole file again. Never silently drop a row or turn a missing value into zero. |
| 3. Preview | Compare the names and ballot count with your source. Check the tie rule. In the Room, review the paper entries before casting the batch. | Cancel if the settings or ballot count differ. Selecting a file alone never submits a vote. |
| 4. Recount | Independently add the stars and compare the finalists on each ballot. Check totals, preferences, equal support and exclusions against the report. | Keep the original expected result. Reproduce any discrepancy with the smallest invented example you can share. |
| 5. Save an example | After review, record the inputs, rules, expected figures and how you derived them. Include a failing file and its expected error when testing a rejection. | Leave the case open if someone else cannot reproduce the result. |

**Can the right winner hide a bad import?** Yes. In the [eight-paper example](#eight), Blair wins 3–2. One scored ballot shows equal support and two people abstain from the race. Replace both abstentions with rows of zeros and Blair still wins 3–2. The star totals also stay the same. But the report now shows eight scored ballots instead of six, three equal comparisons instead of one, and no race abstentions. That conversion fails the check.

For a hands-on example, [download the Room’s eight practice ballots](https://star-voting-room.mobileoleander3.chatgpt.site/abstentions.yaml). Inside the YAML ballot block, `-` marks a blank, `&` marks a candidate abstention and `~,~,~` sits out a three-choice race. Enable both abstention options and choose **Compare as zero** to reproduce the 3–2 result. [Compare the two rules](#room) or [look up the file symbols](https://masiarek.github.io/star-voting-library/YAML_library/index.html#practice-abstentions).

<a id="profiles"></a>
## Who chooses the vocabulary?

**Default to words.** A profile is a named, versioned dictionary for reading a file. The organization can recommend a profile. The organizer fixes the permitted profiles and the counting rules in the setup before the exercise. Each CSV names one permitted profile. A reader can change display labels without changing the meaning of an existing record. A new meaning needs a new profile version. Never guess from punctuation or a local preference.

| Meaning | Words · `words-1` | Paper · `paper-1` | Dash · `dash-1` | Where |
|---|---|---|---|---|
| Marked score | 0 to 5 | 0 to 5 | 0 to 5 | Candidate |
| Inspected and blank | BLANK | `^` | `-` | Candidate |
| Candidate abstention | ABSTAIN | `&` | `&` | Candidate |
| Whole race abstention | RACE_ABSTAIN | `~` | `~` | Repeat in all candidate columns |
| Submitted | SUBMITTED | SUBMITTED | SUBMITTED | Status |
| Decision pending | REVIEW | REVIEW | REVIEW | Status |
| Spoiled original | SPOILED | `?` | `?` | Status |
| Spoiled and reissued | SPOILED_REISSUED | `%` | `%` | Status |

The dash spelling follows the STAR Voting Library’s blank marker. This CSV has a separate status column and needs its own reader. For example, `?` in a score cell is an error. A question about intent calls for REVIEW. The question mark in the status column means a decision to spoil has already been made.

Avoid `-0`, `+0`, `0.0` and signed decimal zeros. A spreadsheet can collapse these into the same value. Use one decimal digit per score. Preserve the distinction before parsing numbers. If a source system already flattened the values, report the original marks as unknown.

<a id="condorcet"></a>
### Can I open this file in a Ranked Robin counter?

Use a separate file for rankings. [Condorcet Election Format (CEF)](https://github.com/CondorcetVote/CondorcetElectionFormat/tree/dfa997e37b7c0c7f23bbaa9ca8aa1675faff7791) uses `.cvotes`. Its reserved characters (`>`, `=`, `;`, `,`, `#`, `/`, `*`, `^`) have jobs in that syntax. They cannot appear inside ordinary CEF values. Comments allow those characters. A null byte is forbidden even in a comment.

| Read this in its own format | Meaning |
|---|---|
| Paper 3 in [paper-1](paper.csv) ends in `2,^,1` | The middle space was blank. [words-1](words.csv) spells the same marks `2,BLANK,1`. |
| A CEF ranking `A > C > B ^2` with weights enabled | One ranking with weight two. |
| A CEF ranking `A > C > B * 2` | Two identical rankings. |

**Keep the original STAR file.** Check the format, version, setup and profile before interpreting marks. Use words for spreadsheet exchange. Reject `^2` in any STAR mark column and a bare `^` outside `paper-1`. Renaming a file or stripping punctuation can change the count. A ranking alone cannot recover the scores, blanks or abstentions.

**Future Ranked Robin check.** [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/index.html) compares each pair of choices. Try the same ranked ballots in both formats. The Library’s `4:Ada>Ben>Cara>Dan` becomes `Ada > Ben > Cara > Dan * 4` in CEF. Compare candidate IDs, the ballot count and each pair’s wins, losses and equal rankings. Repeat with an equal rank (`A = B > C`) and an omitted candidate. Agree first on whether omissions tie for last and how to resolve a tie between leaders. Use stable IDs for labels containing reserved punctuation and retain the label mapping. No converter or common tiebreak has been adopted. See [Q-04](../../QUESTIONS.md#paper-decisions).

<a id="eight"></a>
## Eight papers, six scored ballots

[STAR means Score Then Automatic Runoff](../../RUNOFF.md). The two highest star totals advance. Each scored ballot then gives one vote to the finalist it scored higher. Both scores count toward the star totals. Matching scores show equal support in the runoff.

For this exercise only, `illustrative-zero-1` gives a blank or candidate abstention zero points and uses that zero in comparisons. A whole race abstention stays outside the scored set. These assumptions let us reproduce the example and test other interpretations. Standard STAR [counts a blank as zero](https://www.starvoting.org/blank_vs_zero). A written candidate abstention needs a separate decision.

| Paper | A · Alex | B · Blair | C · Casey | Between A and B |
|---|---|---|---|---|
| 1 | 0 | 0 | 1 | Equal |
| 2 | Race abstention | — | — | Sat out |
| 3 | 2 | Blank | 1 | A |
| 4 | Blank | 4 | 0 | B |
| 5 | Abstain | 3 | 1 | B |
| 6 | 5 | Abstain | 1 | A |
| 7 | Abstain | 1 | 1 | B |
| 8 | Race abstention | — | — | Sat out |
| **Stars** | **7** | **8** | **5** | **B wins 3–2** |

Alex gets 2 + 5. Blair gets 4 + 3 + 1. Casey gets five 1s. Papers 3 and 6 favor Alex. Papers 4, 5 and 7 favor Blair. Paper 1 has a real [equal preference](https://www.starvoting.org/equal_preference). Papers 2 and 8 contain no comparison. Reconcile **2 + 3 + 1 + 2 = 8**.

| Report line | A | B | C |
|---|---:|---:|---:|
| Explicit zero | 1 | 1 | 1 |
| Blank candidate space | 1 | 1 | 0 |
| Candidate abstention alone | 2 | 1 | 0 |
| Candidate abstention including both race abstentions | 4 | 3 | 2 |

The last line overlaps the previous one. Count each whole race abstention once in the contest report. A report that turns both into all-zero ballots would show three equal preferences. It would hide two deliberate abstentions.

**What if a candidate abstention skips that comparison?** The stars still total 7, 8 and 5 under a zero contribution to totals. Papers 5, 6 and 7 would supply no comparison. Now the runoff is 1–1, with one equal, three omitted comparisons and two race abstentions. A tie procedure would be needed. That is a different election rule, never a display preference.

**Four-paper cross-check.** Try `0,0`, a whole race abstention, `0,BLANK` and `1,BLANK`. A leads 1–0. Two scored ballots are equal and one paper abstains. Flattening the abstention yields the familiar three equal votes. A averages 1/3 per scored ballot or 1/4 per submitted paper. Name the denominator. Use sums for advancement.

<a id="room"></a>
## Try two rules in a practice room

[Compare the same eight ballots](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/room.html#abstentions) with two buttons. To try your own, [start a room](https://star-voting-room.mobileoleander3.chatgpt.site/) and open **Practice rules**. Each option starts off. The organizer decides before opening. Both options are for training. [Q-04](../../QUESTIONS.md#paper-decisions) stays open.

* **Whole race** uses one ballot slot. It contributes no scores or comparisons. If everyone abstains, there is no runoff or winner. The room cannot measure quorum.
* **One candidate** adds no stars for that choice. With **Compare as zero**, a 5 beats an abstention. With **Skip the comparison**, the 5 gets no vote against that choice. This applies to every pair, including tiebreaks. Other pairs still count. If both finalists have an abstention on a scored ballot, skip that comparison once under the skip rule.
* **Equal scores** are a comparison. For example, `0,0,0,^,^` means three marked zeros and two blanks. All five choices have the same score. That ballot adds one equal preference whichever two advance.

In the eight-ballot exercise above, comparing as zero gives Blair a 3–2 win. Skipping comparisons gives a 1–1 tie. The Room then uses total stars and Blair wins 8–7 on stars. An instructor can account for all eight submissions in the second exercise by adding 1 vote for each finalist, 1 equal, 3 skipped and 2 whole-race abstentions.

### How to read a Room export

The setup for an opt-in exercise uses `"rules":"practice-abstain-1"` and, for example, `"abstentions":{"race":true,"candidate":"skip"}`. The candidate choice is `off`, `zero` or `skip`. At least one option must be on. Each scored row requires a number somewhere. The separate whole-race action needs confirmation and replaces all draft marks on that submission. In JSON it has `"race":"ABSTAIN"` without a marks object. In CSV it repeats `RACE_ABSTAIN` or `~` in every candidate column.

The group totals file uses `star-room-2` for this exercise. Regular rooms keep `star-room-1`. The original ballot file remains STAR-BALLOTS 0.1. In the new totals file, `count` includes all submissions. Subtract `raceAbstentions` to find the number scored. Each `candidateAbstentions` entry counts only explicit candidate marks. For finalists A and B, also subtract `skipped[A][B]` and the two directional preference counts from the number scored to get equal support. The two symmetric skipped cells describe the same omitted comparisons. Use one cell only.

<a id="review"></a>
## One candidate has both 2 and 4 marked

**Keep the four clear scores.** Adjudication means reviewing the original marks under a rule adopted before voting. The [STAR technical specifications, version 1.3, page 6, sections 5.a–5.d](https://assets.nationbuilder.com/unifiedprimary/pages/501/attachments/original/1734730674/STAR_Voting_Technical_Specifications_V1.3.pdf?1734730674#page=6) address indications of a correction and a continuous sequence from the low end, such as 1, 2, 3, 4. A gap between 2 and 4 requires a decision if there is no other evidence. These marks alone do not establish an intent to spoil the whole paper.

[Try these three synthetic papers](impact.json). Paper 1 gives Andre 5, Blake 1, Carmen both 2 and 4, David 0 and Ella 1. The others give `1,5,2,0,1` and `4,2,5,1,0`. The other four totals are fixed at 10, 8, 1 and 2. Carmen starts with 7 from the two clear papers.

| Hypothetical treatment of Carmen’s row | Added stars | Carmen’s total | Runoff | Result |
|---|---:|---:|---|---|
| Give that choice zero | 0 | 7 | Andre vs Blake | Andre 2–1 |
| Take the lower mark | 2 | 9 | Andre vs Carmen | Carmen 2–1 |
| Average both marks | 3 | 10 | Andre vs Carmen | Carmen 2–1 |
| Take the higher mark | 4 | 11 | Carmen vs Andre | Carmen 2–1 |

Andre beats Blake on papers 1 and 3. Carmen beats Andre on papers 2 and 3. No fallback is selected here. **One interpretation can change the winner.** A mean of 1 and 2 is 1.5, outside this draft’s whole-star range. Never round it silently.

Keep `"C":[2,4]` on the original REVIEW row. In CSV quote the array as `"[2,4]"`. A decision log could say `{"batch":"b3","row":1,"candidate":"C","rule":"lower-demo","score":2}` within the named practice and revision. The log is separate from the input. Resolve every review before replacing a batch with a reviewed revision. Keep prior versions for comparison. The reviewer’s authority and evidence remain open questions.

[Other review examples](review.json) distinguish the pictured paper from the separate written example with Carmen `[1,3]`, David `[1,2]` and Ella `[0,1,2,3]`. All blank means review. All **explicit** zeros form a scored ballot. Record a voided paper as spoiled only after a decision. A spoiled and reissued paper contributes nothing. The replacement needs its own submission. Reissuing a paper before submission and cancelling an accepted vote are different decisions. See [issue 746](https://github.com/Equal-Vote/bettervoting/issues/746) and the [current attempt rule](../../FSD.md#fr-03-5).

<a id="quorum"></a>
## Can the chair declare a quorum?

Quorum is the minimum participation required to conduct business. The eight rows show submissions. They cannot establish the eligible population or whether voter participation is unique. Report **unknown** until those facts and the governing rule are available. For example, if eight distinct eligible members submit and the minimum is seven, including the two abstentions gives eight and excluding them gives six. See the [ten-member example](../../ROADMAP.md#abstention-quorum). Report the ballot inventory, voter participation and winner separately.

<a id="validate"></a>
## Before accepting a file

This is a proposal for synthetic single-winner exercises with two to five choices. The [Lab file check](#import-review) accepts a smaller set of scored examples. The detailed paper format remains a proposal. A profile changes spelling only. The rule in the setup controls what the counter may use.

* Use UTF-8. The JSON record names the version, contest, setup revision, batch and candidate IDs. The setup can travel separately with CSV. Match it before reading scores. The draw lists every candidate ID once and is used only under the stated practice tie procedure.
* Use comma-separated CSV with the exact header in [the sample](words.csv), replacing A, B, C with the setup’s candidate IDs in alphabetical order. The first nine columns identify format, version, profile, practice, revision, contest, batch, unique row number and status. One batch uses one profile. A setup lists the profiles it accepts. Reordering rows never changes their meaning.
* Reject duplicate keys, headings or row numbers, unknown versions, missing or extra choices, mixed profiles, unknown tokens, empty cells, invalid score spellings and a race abstention mixed with scores. Compare the decoded batch to any previous submission with the same identity. Ignore a matching replay. Stop on a conflicting replay. Never add a partial batch.
* Under `review-1`, hold the paper batch for a decision. Under `illustrative-zero-1`, hold unresolved or completely blank papers too. Exclude both types of spoiled paper. For a paper with multiple marks, keep the distinct scores in ascending order. Preserve conflicting marks for review without inventing an answer. A structural error blocks import. A faithful record of ambiguous paper can pass the structure check and still be ineligible to count.
* Under `blank-zero-1`, ordinary practice rooms require at least one marked score. Review names each blank and asks the voter to confirm that it counts as zero. Store BLANK in the optional ballot file, and count blanks separately from marked zeros in reports. Older rooms use `explicit-1` and store only integer scores. Both require SUBMITTED and reject arrays, empty fields and written abstentions. Two finalists tie for a place only when the cutoff requires a choice. Compare head-to-head wins among tied choices, then five-star counts, then the room’s draw order. A tied runoff uses total stars, then five-star counts, then that order. These teaching rules leave [Q-03](../../QUESTIONS.md#q-03) open.
* Under [the optional Room exercise](#room), allow an abstention only at an enabled level. Reject a mixed whole-race record, a scored ballot without any numeric score and a setup missing its comparison rule.
* Treat an unknown method, unsupported seat count, weight or selection limit as an error. A future “exactly N” rule is different from “up to N”. Neither follows from the number of seats. See [selection limits](../../ROADMAP.md#selection-limits).
* The [JSON Schema](schema.json) checks structure. Additional checks compare IDs across records, the setup and the rules. A schema alone cannot detect a duplicate key lost during parsing, recover a normalized zero or establish whether an election followed its rules.

## Which report should I share?

[STAR Voting Room](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/room.html) is a separate practice activity. Before voting, export the setup. While voting, share progress only with the group. **Vote again** adds a fresh submission. Only the organizer can close early, in the original browser profile or with the private organizer link. Progress reports include the room code. Anyone with that code can submit while voting is open. After closing, share final totals or a text explanation. JSON totals include pairwise counts for recalculation. With individual saving enabled before opening, only the organizer can open **Show saved ballots** after closing. **Download report with ballots** includes each row and its runoff outcome. The shared text download always contains group totals only. A room that saved only totals cannot supply the original rows. Try scoring Vanilla 3, leaving Chocolate blank and scoring Mint 5. The exported marks read `3,BLANK,5`, `3,^,5` or `3,-,5`. All three count as 3, 0, 5. An explicitly marked zero stays 0 in every version.

**Review boundary.** Real CVR publication, legal interpretation, secure storage, binding records to evidence, eligibility and certification remain outside this draft. The existing [explicit-entry exercise](../../TESTS.md#ft-30) stays unchanged. The proposal draws on the supplied paper exercises, [BetterVoting’s blank score discussion](https://github.com/Equal-Vote/bettervoting/issues/858) and [the roadmap](../../ROADMAP.md#practice-import). The review steps draw on [BetterVoting’s YAML test proposal](https://github.com/Equal-Vote/bettervoting/issues/778). For a worked example of data lost in conversion, see [the Library’s CSV lesson](https://masiarek.github.io/star-voting-library/YAML_library/csv_ambiguity.html).
