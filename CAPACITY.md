# How big is a 61-candidate encrypted ballot?

**BV2181 · Proposed capacity study.** In the design that encrypts every pairwise preference in advance, a 61-candidate ballot carries **3,721 ciphertexts**. At 10 candidates it carries 100. That is 37.21 times as many per ballot, even though the voter sees only 6.1 times as many names.

[Q-17 · Capacity](QUESTIONS.md#q-17) · [Q-21 · Runoff design](QUESTIONS.md#q-21) · [NT-06 · Study procedure](TESTS.md#nt-06)

## Try different sizes

Change either number in the [online calculator](https://masiarek.github.io/star-secure-spec/CAPACITY.html#estimate). It counts objects using the formulas below. It does not encrypt votes or measure elapsed time.

<a id="estimate"></a>
<div id="capacity"></div>

## Why the square?

For each candidate, encrypt one score and one indicator for each of the other candidates. Each row then holds N ciphertexts. There are N rows. Doubling the candidate count quadruples the ciphertext count. Doubling the ballot count doubles the total.

- **Unordered pairs** = N × (N − 1) / 2. A versus B is one pair.
- **Directional indicators** = N × (N − 1). A above B and B above A are separate bits. Both zero means equal.
- **Ciphertexts per ballot** = N scores + N × (N − 1) indicators = N².
- **For B encrypted ballots** the totals are B × N² ciphertexts and B × N × (N − 1) / 2 pair consistency checks. This assumes a separate comparison relation for each pair. Actual proof packaging depends on the selected protocol.

| Candidates | Pairs per ballot | Ciphertexts per ballot | Ciphertexts for 302 ballots |
|---|---|---|---|
| 3 | 3 | 9 | 2,718 |
| 6 | 15 | 36 | 10,872 |
| 10 | 45 | 100 | 30,200 |
| 20 | 190 | 400 | 120,800 |
| 61 | 1,830 | 3,721 | 1,123,742 |
| 100 | 4,950 | 10,000 | 3,020,000 |
| 1,000 | 499,500 | 1,000,000 | 302,000,000 |

**Which workload matters more?** Ten candidates and 100,000 ballots require 10 million ciphertexts in total. That exceeds the 61-candidate example. Yet an individual voter in the smaller field waits for only 100 ciphertexts to be prepared. Measure the voter-facing delay and the election-wide workload separately.

## Why 302 and 319 both matter

The [BV2181 source](https://github.com/masiarek/star-voting-library/blob/71571a95c36ea0099ab4df3745c4c74f66567b1e/01_STAR/04_Real_Elections/runoff_reversal_bv_cases/cases/Runoff_08_ca_governor_reversal_gvdy42.yaml) describes a [BetterVoting demonstration](https://bettervoting.com/gvdy42/results). Its 61 candidates and 319 submitted ballots motivate our synthetic sizes. BetterVoting reports 302 tallied and 17 abstentions. The library includes those 17 in equal support. STAR Secure requires explicit scores under the current [FR-02.2](FSD.md#fr-02-2). The source does not decide our policy.

| Synthetic workload | Encrypted ballots B | Score ciphertexts | Indicator ciphertexts | Total ciphertexts | Pair checks |
|---|---|---|---|---|---|
| BV2181-A | 302 | 18,422 | 1,105,320 | 1,123,742 | 552,660 |
| BV2181-B | 319 | 19,459 | 1,167,540 | 1,186,999 | 583,770 |

Use invented candidate labels and scores only. B is the number of encrypted attempts in the workload. M in FR-01.6 is the maximum cast count. Challenges, abandoned commitments and replacements can increase B without increasing the cast count. Budget for those separately. The 17 source abstentions are not challenges.

## Is this practical on modern hardware?

Counting numeric comparisons is different from creating and verifying cryptographic proofs. For the precomputed design only two directional totals need opening in an ordinary runoff. The device still prepares all possible pairs before knowing the finalists. A comparison after finalist selection moves work to the trustees and requires its own correctness and privacy evidence. See [the two proposals](QUESTIONS.md#q-21).

For an illustrative size estimate, assume 64 serialized bytes per ciphertext. The 302-ballot example then uses 71,919,488 bytes, about 68.6 MiB, before proofs, metadata or signatures. This is a hypothetical encoding. Substitute measured sizes before planning equipment.

## Proposed benchmark plan

1. Freeze the protocol, parameter set, build, hardware, workload, network conditions and time and memory budgets before timing. Identify the device, trustee and independent verifier separately.
2. At 3, 6, 10, 20 and 61 candidates, use invented names C1 through CN. Number ballots from 1 through B and set candidate j on ballot i to (i + j) modulo 6. Use fresh encryption randomness in a future implementation. This pattern exercises equal scores. Time the synthetic workload independently of winner selection.
3. Hold B at 302 while changing N. Repeat at 61 with B = 319. Separately vary turnout at fixed N and run the actual proposed maximum under [NT-03](TESTS.md#nt-03). Include the time for human review and paper handling as a separate observation.
4. Record median and 95th percentile commitment latency, proof creation, bytes per ballot split by component, peak memory, total independent verification time and trustee time. Preserve repeat counts, raw timings and failures. Compare designs with equivalent assurance and disclosure goals.
5. Report 1,000 candidates as a calculation-only boundary example. Do not allocate a million ciphertexts merely to reject an oversized configuration. Test the configured maximum and one above it before expensive work.

**Status — arithmetic checked, performance unmeasured.** No supported maximum has been selected. Choose the largest reviewed configuration meeting the agreed budgets. If proofs or hardware are unspecified, record the evaluation as blocked.
