# Homomorphic tally specification

Under the [two research profiles](FSD.md#scope), paper, polling-place and managed-device procedures apply only to P. Remote profile E requires independent cast evidence even without paper.

[How does the encrypted second round work?](RUNOFF.md) · [Discuss Q-21](QUESTIONS.md#q-21)

## Why homomorphic?

A STAR ballot reveals a lot.
With five candidates there are 6⁵ = 7,776 possible score patterns, so a single published ballot can work as a signature.
A mixnet tally publishes every cast ballot, unlinked from its voter but readable, so a coercer can assign a voter a rare pattern and look for it.
A homomorphic tally publishes only sums.
The price is that everything the count needs must come from sums.
That rules out write-ins, limits the tie protocol to predeclared openings ([Q-03](QUESTIONS.md#q-03)), and makes each ballot grow with the square of the number of candidates ([Q-17](QUESTIONS.md#q-17)).

## What is encrypted?

For each ballot encrypt each score and one bit for each ordered pair of distinct candidates.
[Explore how the ballot grows from 3 to 61 candidates](CAPACITY.md).

For N candidates that is N scores and N(N − 1) bits: 9 ciphertexts for three candidates and 100 for ten.
The bit for A over B is 1 exactly when A scores higher.
Equal scores set both directions to 0.
If the tie protocol counts five-star scores, add one bit per candidate that is 1 exactly when the score is 5.

Require a publicly checkable zero-knowledge proof that all scores are integers from 0 through 5 and that all bits follow from those same scores.
Proving only that each bit is binary would allow a ballot to contradict its own scores.
For each unordered pair, the two scores and the two bits must form one of 36 allowed combinations, which a disjunctive proof can show.
Anyone can compute an encryption of the score difference from the two score ciphertexts, so the proof can cover that difference and the two bits instead: 11 allowed combinations.
This needs a group order q above 10, so that the differences −5 through 5 stay distinct: in a group of order 7, −5 and 2 are the same value.
Every group used in practice meets this, but a toy group for teaching may not, so the verifier checks it in step 4.
Bind each proof to its own ballot's score ciphertexts and to its ordered pair ([Q-21](QUESTIONS.md#q-21)).

The encryption randomness must come from a source the voting device cannot steer, or be fixed in a way that a challenge checks, so that the device cannot hide choices in it ([SEC-017](FSD.md#sec-017)).

<a id="verifier-steps"></a>
## What must the independent verifier do?

1. Authenticate the frozen election context, checkpoint history, close record and trustee roster.
   Validate the evidence for single-use authorizations, uniqueness, dispositions and challenge openings.
   Check each disposition against evidence created outside the voting device ([SEC-018](FSD.md#sec-018)).
   In profile E, reconcile the acceptance records with the published commitments in both directions, so that an accepted cast can be neither relabelled ABANDONED nor left out.
   Reconcile with independent issuance and receipt evidence.
   Disallow unresolved records.
2. Reconstruct the cast set from that evidence.
   Reject duplicate IDs, duplicate ciphertexts, malformed elements, missing proofs and proofs bound to another context.
   A duplicate ciphertext can mean that two voters were given the same receipt so that one ballot could be replaced (a clash attack).
   Verify all ballot constraints.
   Never accept a tally operator's subset as authoritative.
3. Combine ciphertexts column by column using the approved additive homomorphism.
   Combining encryptions of x and y must yield an encryption of x + y.
   Compare the recomputed aggregates with the published ones under the specified equality rule.
   Require proof for any permitted rerandomization.
4. Verify threshold opening proofs against the exact score aggregates.
   Decode only within 0 through 5M for M cast ballots.
   For an exponent encoding in a group of order q, require 5M < q before accepting the configured maximum turnout.
   If ballots prove consistency over score differences, also reject a context whose q is 10 or less.
   This is a correctness bound only.
   The practical bound is the cost of decoding: a discrete-logarithm search over 0 through 5M, about √(5M) steps with baby-step giant-step.
5. Derive the finalists using [FR-04](FSD.md#fr-04) and the frozen tie protocol.
   If a runoff is required, independently recompute both directional aggregates from the original verified set.
   Verify their opening proofs, and require nonnegative counts whose sum is at most M.
   This bound is necessary but not sufficient: one ballot with both bits set can still turn a win into a tie ([FT-23](TESTS.md#ft-23)).
   The neither count is M minus that sum.
   Treat every conditional aggregate that the frozen tie protocol triggers, such as the finalists' five-star counts, the same way: recompute it from the same verified set and verify its opening proof against that aggregate ([FT-26](TESTS.md#ft-26)).
   Compare the derived outcome with every published result field.
6. Reject any opening outside the frozen disclosure policy ([Q-08](QUESTIONS.md#q-08)), including comparisons of other pairs that the tie protocol did not trigger.
   Report arithmetic, evidence completeness and paper reconciliation separately, and combine them into one verdict under the [status rules](FSD.md#status-values).
7. Verify every challenged opening against its commitment, recomputing its indicators from its opened scores, and publish the results so that each challenging voter can find theirs.

[Compare ElectionGuard 2.1.0 Verifications 1–11 and 13–14 with the STAR requirements](ELECTIONGUARD.md).

## Evidence still needed

A future protocol must specify canonical bytes, domain separation, group validation, randomness, key ceremony, single-use authorization, proof statements, transcript binding, threshold recovery and public test vectors.
Each proof must bind its election, contest, object and purpose.
No suite is selected.
Starting from a published suite, such as ElectionGuard 2.x, and specifying only the extensions STAR needs is safer than designing a new one ([Q-20](QUESTIONS.md#q-20)).
The plaintext examples cannot validate these obligations.
