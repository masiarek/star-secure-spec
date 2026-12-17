use serde_json::{json, Value};
use star_plaintext::{read_json, record, Record, Report, State, TiePolicy, TieStep};
use std::{collections::BTreeMap, path::Path, process::ExitCode};

// Recompute by column. Select by score thresholds without sorting candidates.
fn recount(Record { setup, attempts }: Record) -> Report {
    let cast: Vec<_> = attempts
        .iter()
        .filter(|a| matches!(a.state, State::Cast))
        .collect();
    let n = setup.candidates.len();
    let scores: Vec<u32> = (0..n)
        .map(|i| cast.iter().map(|a| a.scores[i] as u32).sum())
        .collect();
    let mut out = Report {
        setup,
        scores,
        counted: cast.len() as u32,
        challenged: attempts
            .iter()
            .filter(|a| a.state == State::Challenged)
            .count() as u32,
        abandoned: attempts
            .iter()
            .filter(|a| a.state == State::Abandoned)
            .count() as u32,
        status: "NO_BALLOTS".into(),
        finalists: None,
        preferences: None,
        winner: None,
        scoring_tiebreak: None,
        runoff_tiebreak: None,
    };
    if cast.is_empty() {
        return out;
    }
    out.status = "UNRESOLVED_TIE".into();
    let max = *out.scores.iter().max().unwrap();
    let first = out.scores.iter().position(|&x| x == max).unwrap();
    let second_score = (0..n)
        .filter(|&i| i != first)
        .map(|i| out.scores[i])
        .max()
        .unwrap();
    let prefers =
        |i: usize, j: usize| cast.iter().filter(|a| a.scores[i] > a.scores[j]).count() as u32;
    let fives = |i: usize| cast.iter().filter(|a| a.scores[i] == 5).count();
    let ids = &out.setup.candidates;
    let priority = match &out.setup.tie_policy {
        Some(TiePolicy::Star {
            lot_order: Some(order),
        }) => Some((order, TieStep::LotOrder)),
        Some(TiePolicy::Star { lot_order: None }) => Some((ids, TieStep::ColumnOrder)),
        _ => None,
    };

    // Find each highest group without sorting candidates by score. A loss
    // counts once however large the margin. A drawn matchup is not a loss.
    let mut chosen: Vec<_> = (0..n).filter(|&i| out.scores[i] > second_score).collect();
    let mut tied: Vec<_> = (0..n).filter(|&i| out.scores[i] == second_score).collect();
    if chosen.len() + tied.len() > 2 {
        let Some((order, last)) = priority else {
            return out;
        };
        // Repeated head-to-head: count each candidate's matchup losses against
        // the others still tied. The most-beaten leave while the rest can fill
        // the spots; if not, the rest advance and the most-beaten meet again.
        loop {
            let lost: Vec<usize> = (0..n)
                .map(|i| {
                    tied.iter()
                        .filter(|&&j| prefers(j, i) > prefers(i, j))
                        .count()
                })
                .collect();
            let worst = tied.iter().map(|&i| lost[i]).max().unwrap();
            let (beaten, mut rest): (Vec<_>, Vec<_>) =
                tied.iter().partition(|&&i| lost[i] == worst);
            if rest.is_empty() {
                // Everyone lost equally often. Later steps read column order.
                tied.sort_unstable();
                break;
            }
            rest.sort_by_key(|&i| (lost[i], i));
            if chosen.len() + rest.len() < 2 {
                chosen.append(&mut rest);
                tied = beaten;
            } else if chosen.len() + rest.len() == 2 {
                chosen.append(&mut rest);
                out.scoring_tiebreak = Some(TieStep::HeadToHead);
                break;
            } else {
                tied = rest;
            }
        }
        for step in [TieStep::FiveStarRatings, last] {
            if chosen.len() == 2 {
                break;
            }
            let mut points = vec![0; n];
            for &i in &tied {
                points[i] = match step {
                    TieStep::FiveStarRatings => fives(i),
                    _ => n - order.iter().position(|id| id == &ids[i]).unwrap(),
                };
            }
            while chosen.len() < 2 {
                let best = tied.iter().map(|&i| points[i]).max().unwrap();
                let (leaders, rest): (Vec<_>, Vec<_>) =
                    tied.into_iter().partition(|&i| points[i] == best);
                if leaders.len() + chosen.len() > 2 {
                    tied = leaders;
                    break;
                }
                chosen.extend(leaders);
                tied = rest;
            }
            if chosen.len() == 2 {
                out.scoring_tiebreak = Some(step);
                break;
            }
        }
    } else {
        chosen.extend(tied);
    }
    let (first, second) = (chosen[0], chosen[1]);
    let x = prefers(first, second);
    let y = prefers(second, first);
    out.preferences = Some([x, y, out.counted - x - y]);
    out.finalists = Some([ids[first].clone(), ids[second].clone()]);
    let winner = if x != y {
        if y > x {
            second
        } else {
            first
        }
    } else {
        let Some((order, last)) = priority else {
            return out;
        };
        if out.scores[first] != out.scores[second] {
            out.runoff_tiebreak = Some(TieStep::TotalStars);
            first
        } else if fives(first) != fives(second) {
            out.runoff_tiebreak = Some(TieStep::FiveStarRatings);
            if fives(first) > fives(second) {
                first
            } else {
                second
            }
        } else {
            out.runoff_tiebreak = Some(last);
            let id = order
                .iter()
                .find(|&id| id == &ids[first] || id == &ids[second])
                .unwrap();
            if id == &ids[first] {
                first
            } else {
                second
            }
        }
    };
    out.status = "DECIDED".into();
    out.winner = Some(ids[winner].clone());
    out
}

// The fixture stands in for an independent source. No signature checks.
#[derive(serde::Deserialize, serde::Serialize)]
#[serde(deny_unknown_fields)]
struct Evidence {
    observed: Record,
}

fn verify(input: &Path, claim: &Path, witness: Option<&Path>) -> Result<(Value, bool), String> {
    let r = record(input)?;
    let report: Report = read_json(claim)?;
    let mut reasons = vec![];
    let missing;
    if let Some(path) = witness {
        let supplied: Evidence = read_json(path)?;
        let evidence = star_plaintext::validate(supplied.observed)?;
        if r.setup != evidence.setup {
            reasons.push("SETUP_MISMATCH")
        }
        let mut remaining: BTreeMap<_, _> = r.attempts.iter().map(|a| (&a.id, a)).collect();
        for a in &evidence.attempts {
            match remaining.remove(&a.id) {
                None => reasons.push("OMITTED_ATTEMPT"),
                Some(row) if row != a => reasons.push("CONTRADICTORY_ATTEMPT"),
                _ => {}
            }
        }
        missing = !remaining.is_empty();
    } else {
        missing = true;
    }

    let evidence_conflict = !reasons.is_empty();
    let consistent = recount(r) == report;
    if !consistent {
        reasons.push("REPORT_MISMATCH")
    }
    let reject = !reasons.is_empty();
    if missing {
        reasons.push("MISSING_EVIDENCE")
    }
    reasons.sort_unstable();
    reasons.dedup();
    let verdict = if reject {
        "REJECTED"
    } else if missing {
        "INCOMPLETE"
    } else {
        "VERIFIED"
    };
    Ok((
        json!({
            "scope":"SYNTHETIC_ONLY",
            "verdict":verdict,
            "reasons":reasons,
            "arithmetic":if consistent{"CONSISTENT"}else{"INCONSISTENT"},
            "evidence":if evidence_conflict{"CONTRADICTORY"}else if missing{"INCOMPLETE"}else{"COMPLETE"},
            "paper":"NOT_APPLICABLE"
        }),
        verdict == "VERIFIED",
    ))
}
fn main() -> ExitCode {
    let args: Vec<_> = std::env::args_os().skip(1).collect();
    if !(2..=3).contains(&args.len()) {
        eprintln!("usage: verify RECORD REPORT [EVIDENCE]");
        return ExitCode::from(2);
    }
    match verify(
        args[0].as_ref(),
        args[1].as_ref(),
        args.get(2).map(Path::new),
    ) {
        Ok((value, ok)) => {
            println!("{value}");
            ExitCode::from(u8::from(!ok))
        }
        Err(e) => {
            eprintln!("{e}");
            ExitCode::from(2)
        }
    }
}
