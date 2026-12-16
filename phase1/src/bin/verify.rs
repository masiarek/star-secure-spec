use serde_json::{json, Value};
use star_plaintext::{read_json, record, Record, Report, State};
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
    let others: Vec<_> = (0..n)
        .filter(|&i| i != first && out.scores[i] == second_score)
        .collect();
    let [second] = others[..] else { return out };
    let prefers =
        |i: usize, j: usize| cast.iter().filter(|a| a.scores[i] > a.scores[j]).count() as u32;
    let x = prefers(first, second);
    let y = prefers(second, first);
    out.preferences = Some([x, y, out.counted - x - y]);
    let ids = &out.setup.candidates;
    out.finalists = Some([ids[first].clone(), ids[second].clone()]);
    if x != y {
        out.status = "DECIDED".into();
        out.winner = Some(ids[if y > x { second } else { first }].clone());
    }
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
