# Glossary

One name per concept.
Use these terms in every page, and add a term here before using a new one.

<a id="roster-revision"></a>
## Roster revision

A **roster revision** identifies one version of the membership list. Adding or removing a member, changing eligibility or correcting a delivery address creates a new version even if the number of members stays the same. See the [invitation exercise](QUESTIONS.md#copy-email-privacy).

<a id="contests"></a>
## One election, several contests

**Election** is the event. **Contest** is one decision within it. **Race** is a familiar word for a candidate contest and is also the name used in [BetterVoting's model](RELATED.md#terms). We use contest throughout the FSD. The [NIST election results reporting model](https://pages.nist.gov/ElectionResultsReporting/) distinguishes candidate contests and ballot measures. This vocabulary does not imply support for every type of contest.

Imagine an HOA holding one annual election. Assume each member belongs to exactly one of two neighborhoods.

| Contest | Eligible voters | Seats | Illustrative method |
|---|---|---|---|
| C1 · President | All members | 1 | Single-winner STAR |
| C2 · Treasurer | All members | 1 | Single-winner STAR |
| C3 · North representative | North members | 1 | Single-winner STAR |
| C4 · South representative | South members | 1 | Single-winner STAR |

That gives **one event, four contests and two ballot styles**. A North voter sees C1, C2 and C3. A South voter sees C1, C2 and C4. Each voter participates in the same association-wide president contest. North and South do not select separate finalists for president.

- President and treasurer are two distinct contests.
- Two interchangeable board positions filled together by Bloc STAR are one contest with two seats.
- The scoring round and automatic runoff are two stages of one STAR contest.

This example illustrates a [future scope decision](QUESTIONS.md#q-11). The current research draft covers a single contest only.

## Terms

| Term | Meaning |
|---|---|
| Abandoned | Disposition of a committed attempt that the voter neither cast nor challenged. Never counted ([Q-07](QUESTIONS.md#q-07)). |
| Activation | A poll worker enabling a device for exactly one attempt, with a token that carries no voter identity. |
| Aggregate | The homomorphic sum of one column of ciphertexts, such as all scores for Vanilla. |
| Attempt | One ballot session on a device, from activation to disposition. Its ID, such as K92, identifies the attempt, not the voter. |
| Ballot | The set of choices a voter is presented with or records. A ballot may contain several contests in the future model. |
| Ballot style | The selection of contests and options presented to a particular group of eligible voters. |
| Bloc STAR | A majoritarian multi-winner method that repeats STAR for each seat, excluding prior winners and retaining every ballot at full weight. See the [two-seat example](ROADMAP.md#bloc). |
| Ballot accounting | Reconciling check-ins, activations, dispositions and paper records at each polling place ([FR-06](FSD.md#fr-06)). |
| <a id="cast"></a>Cast | Disposition of an attempt the voter chose to count. |
| Cast set | All cast attempts that pass every check. The only input to the count. Older drafts also said "accepted casts", "eligible cast ballots" and "counted". |
| <a id="challenge"></a>Challenge | The voter's choice to open a committed attempt instead of casting it, to check that the device encrypted the choices shown. Called spoiling in ElectionGuard and a Benaloh challenge in the literature. |
| Checkpoint | A signed digest of the election record at a moment in time, cosigned by witnesses. |
| Commitment | The encrypted ballot and its fingerprint, fixed before the voter chooses cast or challenge. |
| Contest | One decision with its own eligible voters, options, counting rule and result. |
| Counting round | A step in deciding a contest, such as the automatic runoff. |
| Directional aggregate | The encrypted count of ballots that score one finalist higher than the other. |
| Disclosure policy | The frozen list of aggregates that may be opened, at which level and when ([Q-08](QUESTIONS.md#q-08)). |
| Disposition | The final state of an attempt: CAST, CHALLENGED or ABANDONED. |
| District | A geographic or organizational area that can determine eligibility for a particular contest. |
| Election event | A coordinated voting event that can contain one or more contests. |
| Electorate | The voters eligible to participate in a particular contest. |
| Election context | The frozen configuration of one election ([FR-01](FSD.md#fr-01)). Any change before voting needs a new context. |
| Election record | Everything published: the context, commitments, dispositions, aggregates, openings, proofs and checkpoints. |
| Finalists | The two candidates with the highest score totals. |
| Fingerprint | A hash of the commitment, printed on the receipt. Also called a tracking code. |
| Indicator | One encrypted bit per ordered pair of candidates on a ballot: 1 exactly when the ballot scores the first candidate higher. Also called a pairwise bit. |
| Neither | A ballot's preference when it gives both finalists the same score. |
| <a id="oidc"></a>OpenID Connect (OIDC) | A standard for letting another service, called an identity provider, confirm which account someone signed into. See [organizer sign-in](QUESTIONS.md#organizer-sign-in) and [how STAR Secure would find an approved provider](help/provider-setup.md#find-provider). |
| Opening | A decryption, published with a proof that it is correct. |
| Paper record | The voter-verifiable printout or hand-marked ballot of one attempt. |
| Parallel testing | Running scripted ballots during voting on devices taken from service at random ([FR-07](FSD.md#fr-07)). |
| Plaintext equivalence test | A joint trustee check that two ciphertexts hold the same value, revealing nothing else ([Q-21](QUESTIONS.md#q-21)). |
| Preference | A ballot's support in the runoff for the finalist it scored higher. |
| Race | A common name for a candidate contest. Use contest as the general term. |
| <a id="receipt"></a>Receipt | What the voter keeps: election ID, fingerprint and the system's signature. It never shows choices. |
| Reporting unit | A grouping used to present approved statistics. It need not define a separate contest or electorate. |
| <a id="risk-limiting-audit"></a>Risk-limiting audit (RLA) | A hand check of a random sample of paper that has a known, high chance of correcting a wrong outcome ([Q-09](QUESTIONS.md#q-09)). |
| Seat | One position to fill. Several equivalent positions can be filled through a single multi-winner contest. |
| Software independence | The property that an undetected change in software cannot cause an undetectable change in the outcome (Rivest). |
| STAR | Score Then Automatic Runoff. Not to be confused with STAR-Vote, a 2013 verifiable voting design ([Q-18](QUESTIONS.md#q-18)). |
| <a id="synthetic-ballots"></a>Synthetic ballots (ballots with invented voting preferences) | In the [three-way tie example](SCENARIOS.md#cycle), one ballot gives Vanilla 3 stars, Chocolate 4 and Mint 5. |
| <a id="synthetic-election"></a>Synthetic election (a simulated election) | A practice election lets us try out a counting rule without deciding a real contest. |
| <a id="synthetic-inputs"></a>Synthetic inputs (example data created for testing) | The three [sample ballots](data/ballots.csv) in the [three-way tie example](SCENARIOS.md#cycle) are the inputs. The 12–12–12 tie is the [expected result](data/RESULTS.md#cycle). |
| <a id="synthetic-voters"></a>Synthetic voters (imaginary voters) | Each represents a person in an exercise. We can give them different preferences without using real voter records. |
| Tally-hiding | A design that reveals only the winner, not the counts ([Q-21](QUESTIONS.md#q-21)). |
| Trustee threshold (cryptographic quorum) | The number of distinct trustees, k of n, needed for an opening. |
| Tie protocol | The frozen rule that settles ties in the scoring round and the runoff ([Q-03](QUESTIONS.md#q-03)). [See a tie in each round](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/index.html#which-round-tied). |
| Trustee | A holder of one share of the decryption key. Called a guardian in ElectionGuard. |
| Verifier | Software that checks the election record and reports a verdict: VERIFIED, INCOMPLETE or REJECTED. |
| Voter quorum | Minimum participation required by a specified election or contest rule. [Deferred policy](ROADMAP.md#participation). |
| Winning threshold | Minimum support required to qualify a winner under a specified rule. Define the denominator and whether equality qualifies. [Deferred policy](ROADMAP.md#participation). |
| Witness | An independent party that cosigns checkpoints and compares what different observers were shown. |
