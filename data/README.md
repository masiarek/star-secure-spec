# Synthetic data dictionary

[Master data](master.json) defines the arithmetic profile only. It deliberately omits real election configuration and cryptographic material.

[Ballots](ballots.csv) contains independent cases. Group by case before counting. The id identifies an attempt within that case. It carries no voter identity. Only CAST contributes. A, B and C are integer scores. Even abandoned selections are visible here solely for arithmetic testing. Never publish this format for actual voters.

[Expected results](expected.json) keys match the cases plus two deliberately incorrect reports defined in [scenarios](../SCENARIOS.md). Preferences are keyed by candidate ID, independent of ranking order. Null means no runoff or no winner as applicable. DECIDED describes arithmetic only. REJECTED describes verification of a false report. No hashes, ciphertexts or proofs are simulated.
