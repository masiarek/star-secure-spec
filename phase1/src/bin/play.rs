//! In-memory playground for synthetic, plaintext STAR counts.
mod tally;

use star_plaintext::{record, validate, Attempt, Record, Setup, State, TiePolicy, TieStep};
use std::{
    collections::HashSet,
    fs::OpenOptions,
    io::{self, BufRead, Write},
    path::Path,
    process::ExitCode,
};

const HELP: &str = "play [RECORD.json]
  5 4 0              Add a cast ballot in the displayed candidate order
  edit ID 0 5 1      Replace a row's scores, keeping its state
  state ID cast      Set cast, challenged or abandoned
  remove ID          Delete one row
  list               Explain each ballot's contribution to the runoff
  result             Show both rounds
  new Vanilla Chocolate Mint   Start empty with 2–100 distinct IDs
  ties star          Use STAR with column order as the final fallback (default)
  ties star Mint Chocolate Vanilla   Supply the full draw, first to last
  ties stop          Leave ties unresolved. Set the rule before adding rows.
  demo               Restore the built-in example
  undo               Reverse the last change (one level)
  save PATH          Write a new JSON record without overwriting a file
  load PATH          Open a synthetic JSON record
  help               Show this guide
  quit               Exit without saving
Use letters, digits, _ or - for IDs. Scores are integers from 0 to 5.";

fn demo() -> Record {
    let mut r: Record =
        serde_json::from_str(include_str!("../../examples/record.json")).expect("embedded JSON");
    r.setup.tie_policy = Some(TiePolicy::default());
    validate(r).expect("validated example")
}

fn step_name(step: TieStep) -> &'static str {
    match step {
        TieStep::HeadToHead => "repeated head-to-head",
        TieStep::TotalStars => "total stars",
        TieStep::FiveStarRatings => "five-star ratings",
        TieStep::LotOrder => "recorded lot order",
        TieStep::ColumnOrder => "ballot column order",
    }
}

fn show(r: &Record) {
    let report = tally::count(r);
    println!(
        "\n{}   |   {} cast   {} challenged   {} abandoned",
        r.setup.election, report.counted, report.challenged, report.abandoned
    );
    match &r.setup.tie_policy {
        Some(TiePolicy::Star {
            lot_order: Some(ids),
        }) => println!("Ties   STAR  |  Recorded draw   {}", ids.join(" → ")),
        Some(TiePolicy::Star { lot_order: None }) => {
            println!("Ties   STAR  |  Final fallback   ballot column order")
        }
        _ => println!("Ties   Stop at an unresolved tie"),
    }
    println!("1  Score totals");
    for (name, score) in r.setup.candidates.iter().zip(report.scores) {
        println!("   {name:<10} {score:>5}");
    }
    if let Some(step) = report.scoring_tiebreak {
        println!("   Finalist tiebreak   {}", step_name(step));
    }
    if let (Some([a, b]), Some([x, y, equal])) = (report.finalists, report.preferences) {
        println!("2  Runoff    {a} {x}  |  {b} {y}  |  Equal {equal}");
        if let Some(step) = report.runoff_tiebreak {
            println!("   Runoff tiebreak   {}", step_name(step));
        }
        match report.winner {
            Some(name) => println!("   Winner   {name}"),
            None => println!("   Unresolved tie in the runoff."),
        }
    } else if report.counted == 0 {
        println!("   No cast ballots. Add a row of scores to begin.");
    } else {
        println!("   Unresolved tie for a finalist spot. No runoff.");
    }
    println!(
        "\nScores in order   {}   (0–5)",
        r.setup.candidates.join("  ")
    );
}

fn list(r: &Record) {
    let ids = &r.setup.candidates;
    let pair = tally::count(r)
        .finalists
        .map(|names| names.map(|name| ids.iter().position(|id| id == &name).unwrap()));
    println!("ID          Scores in order ({})   Runoff", ids.join(" "));
    for row in &r.attempts {
        let note = match (&row.state, pair) {
            (State::Challenged, _) => "excluded (challenged)",
            (State::Abandoned, _) => "excluded (abandoned)",
            (State::Cast, None) => "no runoff",
            (State::Cast, Some([a, b])) => match row.scores[a].cmp(&row.scores[b]) {
                std::cmp::Ordering::Greater => &ids[a],
                std::cmp::Ordering::Less => &ids[b],
                std::cmp::Ordering::Equal => "equal",
            },
        };
        println!("{:<10}  {:?}   {note}", row.id, row.scores);
    }
}

fn scores(fields: &[&str], n: usize) -> Result<Vec<i64>, String> {
    if fields.len() != n {
        return Err(format!("Enter exactly {n} scores. Type help for commands."));
    }
    fields
        .iter()
        .map(|s| match s.as_bytes() {
            [b @ b'0'..=b'5'] => Ok(i64::from(b - b'0')),
            _ => Err("Use one integer from 0 to 5 for each candidate.".into()),
        })
        .collect()
}

fn changed(r: &Record, line: &str) -> Result<Record, String> {
    let fields: Vec<_> = line.split_whitespace().collect();
    match fields.as_slice() {
        ["demo"] => return Ok(demo()),
        ["load", _, ..] => return record(Path::new(line["load".len()..].trim())),
        ["new", names @ ..] => {
            return validate(Record {
                setup: Setup {
                    election: "practice".into(),
                    candidates: names.iter().map(|s| s.to_string()).collect(),
                    tie_policy: Some(TiePolicy::default()),
                },
                attempts: Vec::new(),
            })
        }
        _ => {}
    }
    let mut next = r.clone();
    let n = r.setup.candidates.len();
    match fields.as_slice() {
        ["ties", args @ ..] => {
            if !r.attempts.is_empty() {
                return Err("Set the tie rule before adding rows. Start with new.".into());
            }
            next.setup.tie_policy = Some(match args {
                ["stop"] => TiePolicy::Stop {},
                ["star"] => TiePolicy::default(),
                ["star", ids @ ..] => TiePolicy::Star {
                    lot_order: Some(ids.iter().map(|s| s.to_string()).collect()),
                },
                _ => return Err("Use ties star, ties star ID ID ... or ties stop.".into()),
            });
        }
        [op @ ("edit" | "state" | "remove"), id, rest @ ..] => {
            let i = next
                .attempts
                .iter()
                .position(|a| a.id == *id)
                .ok_or("Unknown ID. Type list to see ballot IDs.")?;
            match (*op, rest) {
                ("edit", values) => next.attempts[i].scores = scores(values, n)?,
                ("remove", []) => {
                    next.attempts.remove(i);
                }
                ("state", [state]) => {
                    next.attempts[i].state = match state.to_ascii_lowercase().as_str() {
                        "cast" => State::Cast,
                        "abandoned" => State::Abandoned,
                        "challenged" => State::Challenged,
                        _ => return Err("Choose cast, challenged or abandoned.".into()),
                    }
                }
                _ => return Err("Check the command format with help.".into()),
            }
        }
        values => {
            let scores = scores(values.strip_prefix(&["add"]).unwrap_or(values), n)?;
            let used: HashSet<_> = r.attempts.iter().map(|a| a.id.as_str()).collect();
            let id = (1..=used.len() + 1)
                .map(|i| format!("P{i}"))
                .find(|id| !used.contains(id.as_str()))
                .unwrap();
            next.attempts.push(Attempt {
                id,
                state: State::Cast,
                scores,
            });
        }
    }
    validate(next)
}

fn save(r: &Record, path: &str) -> io::Result<()> {
    let data = serde_json::to_vec(r)?;
    let mut file = OpenOptions::new().write(true).create_new(true).open(path)?;
    file.write_all(&data)
}

fn play(mut current: Record) -> io::Result<()> {
    let mut previous = None;
    println!("STAR  /  Score Then Automatic Runoff    •    Synthetic practice only");
    println!(
        "Enter scores or try: list | new Vanilla Chocolate Mint | undo | help | quit\nChanges stay in memory until saved."
    );
    show(&current);
    let mut lines = io::stdin().lock().lines();
    loop {
        print!("star> ");
        io::stdout().flush()?;
        let Some(line) = lines.next() else { break };
        let line = line?;
        let line = line.trim();
        match line {
            "" => continue,
            "quit" | "exit" | "q" => break,
            "help" | "?" => println!("{HELP}"),
            "list" => list(&current),
            "result" => show(&current),
            "undo" => {
                if let Some(old) = previous.take() {
                    current = old;
                    show(&current)
                } else {
                    println!("Nothing to undo.")
                }
            }
            s if s.starts_with("save ") => match save(&current, s[5..].trim()) {
                Ok(()) => println!("Saved synthetic record."),
                Err(e) => println!("Could not save. {e}"),
            },
            _ => match changed(&current, line) {
                Ok(next) => {
                    if next.attempts.len() > current.attempts.len()
                        && !line.starts_with("load")
                        && line != "demo"
                    {
                        println!("Added {}", next.attempts.last().unwrap().id);
                    }
                    previous = Some(std::mem::replace(&mut current, next));
                    show(&current);
                }
                Err(e) => {
                    let message = match e.as_str() {
                        "CANDIDATE_LIMIT" => {
                            "Use 2 to 100 candidates. Try new Vanilla Chocolate Mint."
                        }
                        "DUPLICATE_ID" => "IDs must be unique.",
                        "INVALID_LOT_ORDER" => "List each candidate ID once, first drawn first.",
                        "INVALID_ID" => "Use 1–64 letters A–Z, a–z, digits, _ or - per ID.",
                        "READ_ERROR" => "Could not read that record. Check the path.",
                        _ => &e,
                    };
                    println!("Unchanged. {message}");
                }
            },
        }
    }
    Ok(())
}

fn main() -> ExitCode {
    let args: Vec<_> = std::env::args_os().skip(1).collect();
    let r = match args.as_slice() {
        [] => demo(),
        [path] if path == "--help" || path == "-h" => {
            println!("{HELP}");
            return ExitCode::SUCCESS;
        }
        [path] => match record(path.as_ref()) {
            Ok(r) => r,
            Err(e) => {
                eprintln!("{e}");
                return ExitCode::from(2);
            }
        },
        _ => {
            eprintln!("{HELP}");
            return ExitCode::from(2);
        }
    };
    match play(r) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("{e}");
            ExitCode::FAILURE
        }
    }
}
