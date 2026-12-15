# Glossary

One name per concept.
Use these terms in every page, and add a term here before using a new one.

| Term | Meaning |
|---|---|
| Abandoned | Disposition of a committed attempt that the voter neither cast nor challenged. Never counted ([Q-07](QUESTIONS.md#q-07)). |
| Activation | A poll worker enabling a device for exactly one attempt, with a token that carries no voter identity. |
| Aggregate | The homomorphic sum of one column of ciphertexts, such as all scores for Ash. |
| Attempt | One ballot session on a device, from activation to disposition. Its ID, such as K92, identifies the attempt, not the voter. |
| Bloc STAR | A majoritarian multi-winner method that repeats STAR for each seat, excluding prior winners and retaining every ballot at full weight. See the [two-seat example](ROADMAP.md#bloc). |
| Ballot accounting | Reconciling check-ins, activations, dispositions and paper records at each polling place ([FR-06](FSD.md#fr-06)). |
| Cast | Disposition of an attempt the voter chose to count. |
| Cast set | All cast attempts that pass every check. The only input to the count. Older drafts also said "accepted casts", "eligible cast ballots" and "counted". |
| Challenge | The voter's choice to open a committed attempt instead of casting it, to check that the device encrypted the choices shown. Called spoiling in ElectionGuard and a Benaloh challenge in the literature. |
| Checkpoint | A signed digest of the election record at a moment in time, cosigned by witnesses. |
| Commitment | The encrypted ballot and its fingerprint, fixed before the voter chooses cast or challenge. |
| Directional aggregate | The encrypted count of ballots that score one finalist higher than the other. |
| Disclosure policy | The frozen list of aggregates that may be opened, at which level and when ([Q-08](QUESTIONS.md#q-08)). |
| Disposition | The final state of an attempt: CAST, CHALLENGED or ABANDONED. |
| Election context | The frozen configuration of one election ([FR-01](FSD.md#fr-01)). Any change before voting needs a new context. |
| Election record | Everything published: the context, commitments, dispositions, aggregates, openings, proofs and checkpoints. |
| Finalists | The two candidates with the highest score totals. |
| Fingerprint | A hash of the commitment, printed on the receipt. Also called a tracking code. |
| Indicator | One encrypted bit per ordered pair of candidates on a ballot: 1 exactly when the ballot scores the first candidate higher. Also called a pairwise bit. |
| Neither | A ballot's preference when it gives both finalists the same score. |
| Opening | A decryption, published with a proof that it is correct. |
| Paper record | The voter-verifiable printout or hand-marked ballot of one attempt. |
| Parallel testing | Running scripted ballots during voting on devices taken from service at random ([FR-07](FSD.md#fr-07)). |
| Plaintext equivalence test | A joint trustee check that two ciphertexts hold the same value, revealing nothing else ([Q-21](QUESTIONS.md#q-21)). |
| Preference | A ballot's support in the runoff for the finalist it scored higher. |
| Receipt | What the voter keeps: election ID, fingerprint and the system's signature. It never shows choices. |
| Risk-limiting audit | A hand check of a random sample of paper that has a known, high chance of correcting a wrong outcome ([Q-09](QUESTIONS.md#q-09)). |
| Software independence | The property that an undetected change in software cannot cause an undetectable change in the outcome (Rivest). |
| STAR | Score Then Automatic Runoff. Not to be confused with STAR-Vote, a 2013 verifiable voting design ([Q-18](QUESTIONS.md#q-18)). |
| Tally-hiding | A design that reveals only the winner, not the counts ([Q-21](QUESTIONS.md#q-21)). |
| Threshold | The number of distinct trustees, k of n, needed for an opening. |
| Tie protocol | The frozen rule that settles ties in the scoring round and the runoff ([Q-03](QUESTIONS.md#q-03)). |
| Trustee | A holder of one share of the decryption key. Called a guardian in ElectionGuard. |
| Verifier | Software that checks the election record and reports a verdict: VERIFIED, INCOMPLETE or REJECTED. |
| Witness | An independent party that cosigns checkpoints and compares what different observers were shown. |
