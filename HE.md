# Homomorphic tally specification

## What is encrypted?

For each ballot encrypt each score and one bit for each ordered pair of distinct candidates. For three candidates this means three scores and six bits. The bit for A over B is 1 exactly when A scores higher. Equal scores set both directions to 0.

Require a publicly checkable zero-knowledge proof that all scores are integers in range and all bits follow from those same scores. Proving that each bit is binary alone would allow a ballot to contradict its own scores.

## What must the independent verifier do?

1. Authenticate the frozen configuration, checkpoint history, close record and trustee roster. Validate the evidence for anonymous authorizations, uniqueness, dispositions and challenge openings. Reconcile with independent issuance and receipt evidence. Disallow unresolved records.
2. Reconstruct the eligible cast set from that evidence. Reject duplicate IDs, malformed elements, missing proofs and proofs bound to another context. Verify all ballot constraints. Never accept a tally operator's subset as authoritative.
3. Combine ciphertexts column by column using the approved additive homomorphism. Combining encryptions of x and y must yield an encryption of x + y. Compare the recomputed aggregates with the published ones under the specified equality rule. Require proof for any permitted rerandomization.
4. Verify threshold opening proofs against the exact score aggregates. Decode only within 0 through 5M for M casts. For an exponent encoding of order q require 5M < q before accepting the configured maximum turnout. This is a correctness bound only.
5. Derive finalists using [FR-04](FSD.md). If a runoff is required, independently recompute both directional aggregates from the original verified set. Verify opening proofs and require nonnegative counts with sum at most M. Neither equals M minus their sum. Compare the derived outcome with every published result field.
6. Reject unauthorized openings, including comparisons for other pairs. Report arithmetic, evidence completeness and paper reconciliation separately.

## Evidence still needed

A future protocol must specify canonical bytes, domain separation, group validation, randomness, key ceremony, anonymous credentials, proof statements, transcript binding, threshold recovery and public test vectors. Each proof must bind its election, contest, object and purpose. No suite is selected. The plaintext examples cannot validate these obligations.
