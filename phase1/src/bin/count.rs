use star_plaintext::{record, Record, Report, State};
use std::{cmp::Reverse, process::ExitCode};

fn count(Record { setup, attempts }: Record) -> Report {
    let mut scores = vec![0; setup.candidates.len()];
    let (mut counted, mut challenged, mut abandoned) = (0, 0, 0);
    for a in &attempts {
        match a.state {
            State::Cast => {
                counted += 1;
                for (sum, x) in scores.iter_mut().zip(&a.scores) {
                    *sum += u32::from(*x);
                }
            }
            State::Challenged => challenged += 1,
            State::Abandoned => abandoned += 1,
        }
    }
    let mut order: Vec<_> = (0..scores.len()).collect();
    order.sort_by_key(|&i| Reverse(scores[i]));
    let mut report = Report {
        setup,
        counted,
        challenged,
        abandoned,
        scores,
        finalists: None,
        preferences: None,
        status: "UNRESOLVED_TIE".into(),
        winner: None,
    };
    if counted == 0 {
        report.status = "NO_BALLOTS".into();
        return report;
    }
    // Exactly two tied leaders still advance.
    if order.len() > 2 && report.scores[order[1]] == report.scores[order[2]] {
        return report;
    }
    let (i, j) = (order[0], order[1]);
    let mut votes = [0; 3];
    for a in attempts.iter().filter(|a| a.state == State::Cast) {
        use std::cmp::Ordering::*;
        votes[match a.scores[i].cmp(&a.scores[j]) {
            Greater => 0,
            Less => 1,
            Equal => 2,
        }] += 1;
    }
    let names = &report.setup.candidates;
    report.finalists = Some([names[i].clone(), names[j].clone()]);
    report.preferences = Some(votes);
    if votes[0] != votes[1] {
        report.status = "DECIDED".into();
        report.winner = Some(names[if votes[0] > votes[1] { i } else { j }].clone());
    }
    report
}
fn main() -> ExitCode {
    let args: Vec<_> = std::env::args_os().skip(1).collect();
    let [path] = args.as_slice() else {
        eprintln!("usage: count RECORD");
        return ExitCode::from(2);
    };
    match record(path.as_ref()) {
        Ok(r) => {
            println!("{}", serde_json::to_string(&count(r)).unwrap());
            ExitCode::SUCCESS
        }
        Err(e) => {
            eprintln!("{e}");
            ExitCode::from(2)
        }
    }
}
