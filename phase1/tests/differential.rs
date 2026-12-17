//! Cross-check the counter against a separately written model of the Library's
//! STAR tie ladder, on thousands of small synthetic elections built to tie often.
//! The verifier must also accept a sample of the counter's reports.
//!
//! The model states the repeated head-to-head rung as a recursion and the later
//! rungs as one sort key, so a mistake shared by `tally` and `verify` cannot hide
//! behind the same control flow. It follows the ladder decided in
//! QUESTIONS.md#repeat-head-to-head: the most-beaten tied candidates drop out
//! and the rest are compared again.
#[path = "../src/bin/tally/mod.rs"]
mod tally;

use serde_json::{json, Value};
use star_plaintext::{validate, Attempt, Record, Setup, State, TiePolicy};
use std::{cmp::Reverse, fs, process::Command};

const VERIFY: &str = env!("CARGO_BIN_EXE_verify");

/// SplitMix64. Deterministic, so any failure reproduces from its case number.
struct Rng(u64);

impl Rng {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
}

fn election(id: &str, candidates: &[&str], policy: Option<TiePolicy>, rows: &[&[i64]]) -> Record {
    let attempts = rows.iter().enumerate();
    validate(Record {
        setup: Setup {
            election: id.into(),
            candidates: candidates.iter().map(|c| c.to_string()).collect(),
            tie_policy: policy,
        },
        attempts: attempts
            .map(|(i, scores)| Attempt {
                id: format!("b{}", i + 1),
                state: State::Cast,
                scores: scores.to_vec(),
            })
            .collect(),
    })
    .unwrap()
}

/// Small elections with few distinct scores, so ties reach every rung.
fn random_election(rng: &mut Rng, case: usize) -> Record {
    const PALETTES: [&[i64]; 6] = [
        &[0, 5],
        &[0, 1, 5],
        &[0, 3, 5],
        &[0, 1, 2, 3, 4, 5],
        &[2, 3],
        &[5],
    ];
    let n = 2 + rng.below(5);
    let names: Vec<String> = (0..n).map(|i| format!("C{i}")).collect();
    let palette = PALETTES[rng.below(PALETTES.len())];
    let attempts = (0..rng.below(10))
        .map(|i| Attempt {
            id: format!("a{i}"),
            state: match rng.below(10) {
                0 => State::Challenged,
                1 => State::Abandoned,
                _ => State::Cast,
            },
            scores: (0..n).map(|_| palette[rng.below(palette.len())]).collect(),
        })
        .collect();
    let tie_policy = match rng.below(4) {
        0 => None,
        1 => Some(TiePolicy::Stop {}),
        2 => Some(TiePolicy::Star { lot_order: None }),
        _ => {
            let mut order = names.clone();
            for i in (1..n).rev() {
                order.swap(i, rng.below(i + 1));
            }
            Some(TiePolicy::Star {
                lot_order: Some(order),
            })
        }
    };
    let setup = Setup {
        election: format!("case{case}"),
        candidates: names,
        tie_policy,
    };
    validate(Record { setup, attempts }).unwrap()
}

/// The fields of a report that the ladder decides. Finalists are sorted because
/// the report lists them in its own order.
fn model(r: &Record) -> Value {
    let names = &r.setup.candidates;
    let n = names.len();
    let cast: Vec<&[i64]> = r
        .attempts
        .iter()
        .filter(|a| a.state == State::Cast)
        .map(|a| a.scores.as_slice())
        .collect();
    let stars: Vec<i64> = (0..n).map(|i| cast.iter().map(|b| b[i]).sum()).collect();
    let fives = |i: usize| cast.iter().filter(|b| b[i] == 5).count();
    let prefer = |i: usize, j: usize| cast.iter().filter(|b| b[i] > b[j]).count();
    let star = matches!(r.setup.tie_policy, Some(TiePolicy::Star { .. }));
    // Earlier in the draw wins. Without a draw, the leftmost column wins.
    let (priority, floor): (Vec<usize>, &str) = match &r.setup.tie_policy {
        Some(TiePolicy::Star {
            lot_order: Some(order),
        }) => (
            names
                .iter()
                .map(|c| order.iter().position(|o| o == c).unwrap())
                .collect(),
            "LOT_ORDER",
        ),
        _ => ((0..n).collect(), "COLUMN_ORDER"),
    };
    let mut out = json!({"status": "NO_BALLOTS", "finalists": null, "winner": null,
        "scoring_tiebreak": null, "runoff_tiebreak": null});
    if cast.is_empty() {
        return out;
    }
    out["status"] = json!("UNRESOLVED_TIE");

    // Scoring round. Everyone at or above the second-highest total is in contention.
    let mut totals = stars.clone();
    totals.sort_unstable_by_key(|&s| Reverse(s));
    let mut finalists: Vec<usize> = (0..n).filter(|&i| stars[i] > totals[1]).collect();
    let group: Vec<usize> = (0..n).filter(|&i| stars[i] == totals[1]).collect();
    if finalists.len() + group.len() > 2 {
        if !star {
            return out;
        }
        let beats = |i: usize, j: usize| prefer(i, j) > prefer(j, i);
        let (seated, mut tied, left) = repeat_head_to_head(group, 2 - finalists.len(), &beats);
        finalists.extend(seated);
        out["scoring_tiebreak"] = json!(if left == 0 {
            "HEAD_TO_HEAD"
        } else {
            // Five-star ratings, then priority. The pair at the cutoff names the rung.
            tied.sort_by_key(|&i| (Reverse(fives(i)), priority[i]));
            let rung = if fives(tied[left - 1]) != fives(tied[left]) {
                "FIVE_STAR_RATINGS"
            } else {
                floor
            };
            finalists.extend(&tied[..left]);
            rung
        });
    } else {
        finalists.extend(group);
    }
    let (a, b) = (finalists[0], finalists[1]);
    let mut pair = [names[a].clone(), names[b].clone()];
    pair.sort();
    out["finalists"] = json!(pair);

    // Automatic runoff, then total stars, five-star ratings and priority.
    let winner = match prefer(a, b).cmp(&prefer(b, a)) {
        std::cmp::Ordering::Greater => a,
        std::cmp::Ordering::Less => b,
        std::cmp::Ordering::Equal => {
            if !star {
                return out;
            }
            let runoff_key = |i: usize| (Reverse(stars[i]), Reverse(fives(i)), priority[i]);
            let (ka, kb) = (runoff_key(a), runoff_key(b));
            out["runoff_tiebreak"] = json!(if ka.0 != kb.0 {
                "TOTAL_STARS"
            } else if ka.1 != kb.1 {
                "FIVE_STAR_RATINGS"
            } else {
                floor
            });
            if ka < kb {
                a
            } else {
                b
            }
        }
    };
    out["status"] = json!("DECIDED");
    out["winner"] = json!(names[winner]);
    out
}

/// The repeated head-to-head rung for `places` open places. Returns the
/// candidates it seats, those still tied when it can go no further, and the
/// places left for them. A drawn matchup is not a loss.
fn repeat_head_to_head(
    group: Vec<usize>,
    places: usize,
    beats: &dyn Fn(usize, usize) -> bool,
) -> (Vec<usize>, Vec<usize>, usize) {
    if group.len() == places {
        return (group, vec![], 0);
    }
    let losses = |i: usize| group.iter().filter(|&&j| beats(j, i)).count();
    let worst = group.iter().map(|&i| losses(i)).max().unwrap();
    let (beaten, survivors): (Vec<usize>, Vec<usize>) =
        group.iter().partition(|&&i| losses(i) == worst);
    if survivors.is_empty() {
        (vec![], group, places)
    } else if survivors.len() >= places {
        repeat_head_to_head(survivors, places, beats)
    } else {
        let (seated, tied, left) = repeat_head_to_head(beaten, places - survivors.len(), beats);
        ([survivors, seated].concat(), tied, left)
    }
}

/// Project a report onto the model's fields and check its runoff arithmetic.
fn decided(r: &Record, report: &Value) -> Value {
    let cast: Vec<&Attempt> = r
        .attempts
        .iter()
        .filter(|a| a.state == State::Cast)
        .collect();
    let mut finalists = report["finalists"].clone();
    if let Some([f, g]) = report["finalists"].as_array().map(|v| [&v[0], &v[1]]) {
        let col = |v: &Value| r.setup.candidates.iter().position(|c| v == c).unwrap();
        let (i, j) = (col(f), col(g));
        let x = cast.iter().filter(|a| a.scores[i] > a.scores[j]).count();
        let y = cast.iter().filter(|a| a.scores[j] > a.scores[i]).count();
        assert_eq!(report["preferences"], json!([x, y, cast.len() - x - y]));
        let mut sorted = [f.as_str().unwrap(), g.as_str().unwrap()];
        sorted.sort_unstable();
        finalists = json!(sorted);
    }
    json!({"status": report["status"], "finalists": finalists, "winner": report["winner"],
        "scoring_tiebreak": report.get("scoring_tiebreak").unwrap_or(&Value::Null),
        "runoff_tiebreak": report.get("runoff_tiebreak").unwrap_or(&Value::Null)})
}

fn verify(case: usize, r: &Record, report: &Value) -> Value {
    let dir = std::env::temp_dir().join(format!("star-diff-{}-{case}", std::process::id()));
    fs::create_dir(&dir).unwrap();
    let files = [
        serde_json::to_value(r).unwrap(),
        report.clone(),
        json!({ "observed": r }),
    ];
    let mut cmd = Command::new(VERIFY);
    for (i, value) in files.iter().enumerate() {
        let path = dir.join(i.to_string());
        fs::write(&path, serde_json::to_vec(value).unwrap()).unwrap();
        cmd.arg(path);
    }
    let output = cmd.output().unwrap();
    fs::remove_dir_all(&dir).unwrap();
    assert_eq!(output.status.code(), Some(0), "case {case}");
    serde_json::from_slice(&output.stdout).unwrap()
}

#[test]
fn counter_matches_an_independent_model_and_the_verifier_accepts_it() {
    let mut rng = Rng(0x5354_4152);
    let mut rungs = std::collections::BTreeSet::new();
    for case in 0..5000 {
        let r = random_election(&mut rng, case);
        let report = serde_json::to_value(tally::count(&r)).unwrap();
        let cast = r.attempts.iter().filter(|a| a.state == State::Cast);
        let totals: Vec<i64> = (0..r.setup.candidates.len())
            .map(|i| cast.clone().map(|a| a.scores[i]).sum())
            .collect();
        assert_eq!(report["scores"], json!(totals), "case {case}");
        assert_eq!(decided(&r, &report), model(&r), "case {case}");
        for field in ["scoring_tiebreak", "runoff_tiebreak"] {
            if let Some(Value::String(step)) = report.get(field) {
                rungs.insert(format!("{field} {step}"));
            }
        }
        if case % 5 == 0 {
            assert_eq!(verify(case, &r, &report)["verdict"], "VERIFIED");
        }
    }
    // Every rung of both ladders must actually fire, or the comparison proves little.
    for rung in [
        "scoring_tiebreak HEAD_TO_HEAD",
        "scoring_tiebreak FIVE_STAR_RATINGS",
        "scoring_tiebreak LOT_ORDER",
        "scoring_tiebreak COLUMN_ORDER",
        "runoff_tiebreak TOTAL_STARS",
        "runoff_tiebreak FIVE_STAR_RATINGS",
        "runoff_tiebreak LOT_ORDER",
        "runoff_tiebreak COLUMN_ORDER",
    ] {
        assert!(rungs.contains(rung), "never reached {rung}");
    }
}

/// Four candidates tie for second. B and C each lose one matchup, D and E two,
/// and B beats C. Repeating head-to-head drops D and E, then C, so B advances and
/// beats A 3–2. Counting matchups won once, as the Library's engine does today,
/// would leave B and C to five-star ratings, seat C and elect A.
#[test]
fn head_to_head_repeats_among_the_candidates_still_tied() {
    let r = election(
        "four-way",
        &["A", "B", "C", "D", "E"],
        Some(TiePolicy::Star { lot_order: None }),
        &[
            &[5, 0, 2, 0, 2],
            &[0, 3, 1, 0, 3],
            &[4, 2, 2, 4, 1],
            &[0, 1, 5, 3, 5],
            &[3, 4, 2, 5, 1],
            &[3, 3, 1, 1, 1],
        ],
    );
    let report = serde_json::to_value(tally::count(&r)).unwrap();
    assert_eq!(report["scores"], json!([15, 13, 13, 13, 13]));
    assert_eq!(report["finalists"], json!(["A", "B"]));
    assert_eq!(report["preferences"], json!([2, 3, 1]));
    assert_eq!(report["scoring_tiebreak"], "HEAD_TO_HEAD");
    assert_eq!(report["winner"], "B");
    assert_eq!(decided(&r, &report), model(&r));
    assert_eq!(verify(usize::MAX, &r, &report)["verdict"], "VERIFIED");
}

/// ROADMAP.md's control case. B beats A 3–1 and both matchups with C are drawn.
/// A is the only candidate with a loss, so A drops out and B and C advance.
/// Counting wins instead would seat B and send A and C to five-star ratings.
#[test]
fn a_drawn_matchup_is_not_a_loss() {
    let r = election(
        "control",
        &["A", "B", "C"],
        Some(TiePolicy::Star { lot_order: None }),
        &[&[0, 1, 2], &[0, 1, 3], &[1, 2, 0], &[4, 1, 0]],
    );
    let report = serde_json::to_value(tally::count(&r)).unwrap();
    assert_eq!(report["scores"], json!([5, 5, 5]));
    assert_eq!(report["finalists"], json!(["B", "C"]));
    assert_eq!(report["scoring_tiebreak"], "HEAD_TO_HEAD");
    assert_eq!(report["runoff_tiebreak"], "COLUMN_ORDER");
    assert_eq!(report["winner"], "B");
    assert_eq!(decided(&r, &report), model(&r));
    assert_eq!(verify(usize::MAX - 1, &r, &report)["verdict"], "VERIFIED");
}
