---
title: What does “secure” mean in voting?
---
# What does “secure” mean in voting?

Imagine a club posts every ballot next to the member’s name. Anyone can recount those ballots. Everyone can also see how you voted.

Now imagine the club keeps every ballot private and announces a winner. How would you know if the count was wrong?

**We want people to be able to check the winner while keeping each person’s choices secret.** Those are two separate promises. Each needs its own evidence.

For each promise, ask **what could go wrong and who could detect it?** What would that person need to trust? What happens if the evidence is missing?

STAR Secure studies [one contest with one winner](../FSD.md#scope). We use invented ballots. The requirements and tests are proposals.

## What would you want to check?

**Who may vote?** Eligibility determines who has a voting right. A separate safeguard prevents that right from being used twice. Check the authorized list, then [try using one authorization twice](../TESTS.md#at-09). A correct sum says nothing about eligibility.

**Did I cast what I meant?** To check voter intent, change a score from 3 to 4. Can you [confirm the correction](../TESTS.md#ft-05) before casting? In a polling place you might check a readable paper ballot. At home, a second screen on the same faulty phone could repeat its error.

**Was my ballot recorded as cast?** Finding the code from your [receipt](../GLOSSARY.md#receipt) shows that a record exists. You also need evidence that your ballot was accepted for counting. To check the integrity of the record, a reviewer must [account for every accepted ballot exactly once](../FSD.md#sec-018) and check that no extra ballots slipped in.

**Did the winner follow from the ballots?** In [STAR voting](PROBLEM.md), each voter scores the choices from 0 to 5 stars. The two highest totals determine the finalists. Using the same ballots, give each voter’s runoff vote to the finalist they scored higher. Equal scores give neither a vote. The finalist with more runoff votes wins. You need both checks because [identical star totals can produce different winners](../RUNOFF.md).

**Can anyone connect my name to my scores?** Ballot secrecy can fail even without names on ballots. Ask a reviewer to [compare check-in times, publication order and logs](../TESTS.md#at-14) for a link between a voter and a ballot.

**Can someone pressure me to vote their way?** A receipt should let you check your ballot’s inclusion without giving a buyer [proof of your choices](../TESTS.md#at-10). Someone beside you at home could still watch you vote. Even a safe receipt cannot guarantee freedom from pressure.

**Can I still vote after an outage?** Availability means eligible voters can still participate. To test recovery, [interrupt a submission](../TESTS.md#ft-28) just before confirmation. Can the system distinguish a lost confirmation from a lost vote? A retry should count an accepted vote once. Without evidence of acceptance, the voter should see a pending status.

<a id="two-records"></a>
## How can two different winners both be “verified”?

In the [five-ballot example](../data/RESULTS.md#base), Vanilla beats Chocolate 3–2. Ballot K92 gave Vanilla 5 stars and Chocolate 0. It counted. B17 gave Vanilla 0 and Chocolate 5. It was **challenged**, meaning it was opened for inspection and must stay out of the count.

[Switch which one counts](../data/RESULTS.md#disposition_swap). There are still five counted ballots. Chocolate now wins 3–2. The arithmetic works in both versions.

We ran the [practice verifier](../phase1/#try-a-count-and-a-challenge) four times. It checks the arithmetic and compares the record with a second file that stands in for an outside observer.

| Reported winner | Evidence supplied | Verdict |
|---|---|---|
| Vanilla | Original sample | VERIFIED |
| Vanilla | Missing | INCOMPLETE |
| Chocolate | Original sample contradicts the switch | REJECTED |
| Chocolate | Copy of the switched record | VERIFIED |

**In the last row, the second file repeats the first file’s mistake.** The prototype checks agreement. It cannot establish who created the second file. Two independent observers could also agree word for word. What matters is how they obtained their evidence.

Under the [proposed review requirements](../FSD.md#fr-05-4), a copy alone leaves required independent evidence missing. The review would be INCOMPLETE. A contradiction takes priority and yields REJECTED. Neither permits certification. Even VERIFIED leaves certification to the responsible authority.

## What can we prove?

**Verifiability** means someone can check a claim using evidence. The claim sets the limits of the conclusion.

A mathematical proof can establish that a calculation follows from particular inputs under stated assumptions. It cannot establish who stood beside a remote voter. A test can show how a particular version behaved in the cases we tried. An election audit needs evidence from the election itself.

> If the voting software reported the wrong winner, who could detect it, using what evidence, and what would happen next?

This is the idea behind [software independence](../FSD.md#goals). If a software error or deliberate change alters the outcome, there must be a way to detect it. [The requirement](../FSD.md#sec-018) calls for evidence created outside the voting device. [The test](../TESTS.md#at-18) asks the reviewer to catch a contradiction. [The open decision](../QUESTIONS.md#evidence-source) is what could supply that evidence in a remote election without exposing anyone’s vote.

[Review the nine security questions](../SECURITY-ASSURANCE.md) · [See who must be trusted](../THREAT-MODEL.md)

### Further reading

The U.S. Election Assistance Commission [distinguishes three checks](https://www.eac.gov/voting-equipment/end-end-e2e-protocol-evaluation-process) covering voter intent, recording and counting. Its guidance also addresses secrecy. The [federal assessment of electronic ballot return](https://www.ic3.gov/CSA/2024/240214.pdf) describes additional risks when voters send completed ballots electronically. These references inform the research. STAR Secure has no election certification.
