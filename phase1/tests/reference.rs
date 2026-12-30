use serde_json::{json, Value};
use std::{
    fs,
    process::Command,
    sync::atomic::{AtomicUsize, Ordering},
};

const COUNT: &str = env!("CARGO_BIN_EXE_count");
const VERIFY: &str = env!("CARGO_BIN_EXE_verify");

fn run(bin: &str, inputs: &[&Value], exit: i32) -> Value {
    static NEXT: AtomicUsize = AtomicUsize::new(0);
    let dir = std::env::temp_dir().join(format!(
        "star-{}-{}",
        std::process::id(),
        NEXT.fetch_add(1, Ordering::Relaxed)
    ));
    fs::create_dir(&dir).unwrap();
    let mut cmd = Command::new(bin);
    for (i, input) in inputs.iter().enumerate() {
        let file = dir.join(i.to_string());
        fs::write(&file, serde_json::to_vec(input).unwrap()).unwrap();
        cmd.arg(file);
    }
    let output = cmd.output().unwrap();
    fs::remove_dir_all(&dir).unwrap();
    let err = String::from_utf8(output.stderr).unwrap();
    assert_eq!(output.status.code(), Some(exit), "{err}");
    if exit == 2 {
        assert!(output.stdout.is_empty());
        return json!(err.split_whitespace().next().unwrap());
    }
    serde_json::from_slice(&output.stdout).unwrap()
}

fn case(name: &str) -> Value {
    let rows:Vec<_>=include_str!("../../data/ballots.csv").lines().skip(1)
 .map(|row|row.split(',').collect::<Vec<_>>()).filter(|r|r[0]==name)
 .map(|r|json!({"id":r[1],"state":r[2],"scores":r[3..].iter().map(|x|x.parse::<u8>().unwrap()).collect::<Vec<_>>()})).collect();
    json!({"setup":{"election":name,"candidates":["A","B","C"]},"attempts":rows})
}
fn count(r: &Value) -> Value {
    run(COUNT, &[r], 0)
}
fn check(r: &Value, report: &Value, evidence: &Value, verdict: &str) -> Value {
    let v = run(
        VERIFY,
        &[r, report, &json!({"observed":evidence})],
        i32::from(verdict != "VERIFIED"),
    );
    assert_eq!(v["verdict"], verdict);
    assert_eq!(v["paper"], "NOT_APPLICABLE");
    assert_eq!(v["scope"], "SYNTHETIC_ONLY");
    v
}
fn answers() -> Value {
    serde_json::from_str(include_str!("../../data/expected.json")).unwrap()
}

#[test]
fn published_counts() {
    let mut tested = 0;
    for (name, key) in answers().as_object().unwrap() {
        if key.get("counted").is_none() {
            continue;
        }
        let r = case(name);
        let report = count(&r);
        let finalists = match name.as_str() {
            "base" | "same_totals_x" | "same_totals_y" => json!(["B", "A"]),
            "mixed" | "runoff" | "scored_runoff_tie" => json!(["A", "B"]),
            _ => Value::Null,
        };
        let p = &key["preferences"];
        let prefs = if p.is_null() {
            Value::Null
        } else {
            json!([
                p[finalists[0].as_str().unwrap()],
                p[finalists[1].as_str().unwrap()],
                p["neither"]
            ])
        };
        let s = &key["scores"];
        assert_eq!(
            report,
            json!({"setup":r["setup"],"scores":[s["A"],s["B"],s["C"]],"counted":key["counted"],"challenged":u32::from(matches!(name.as_str(),"base"|"empty")),"abandoned":u32::from(name=="base"),"status":key["status"],"winner":key["winner"],"finalists":finalists,"preferences":prefs}),
            "{name}"
        );
        let v = check(&r, &report, &r, "VERIFIED");
        assert_eq!(v["reasons"], json!([]));
        assert_eq!(v["arithmetic"], "CONSISTENT");
        assert_eq!(v["evidence"], "COMPLETE");
        tested += 1;
    }
    assert_eq!(tested, 10);
}

#[test]
fn same_score_distributions_different_runoffs() {
    // FT-12 and FT-21. Only the pairing of B's scores with A's changes.
    let record = |b: [u8; 3]| {
        json!({
            "setup": {"election":"pairing","candidates":["A","B","C"],"tie_policy":{"rule":"STOP"}},
            "attempts": [
                {"id":"1","state":"CAST","scores":[1,b[0],0]},
                {"id":"2","state":"CAST","scores":[2,b[1],0]},
                {"id":"3","state":"CAST","scores":[3,b[2],0]}
            ]
        })
    };
    let mut first_report = None;
    for (b, preferences, winner) in [
        ([2, 3, 1], [1, 2, 0], Some("B")),
        ([3, 1, 2], [2, 1, 0], Some("A")),
        ([1, 2, 3], [0, 0, 3], None),
    ] {
        let r = record(b);
        let report = count(&r);
        assert_eq!(report["scores"], json!([6, 6, 0]));
        assert_eq!(report["finalists"], json!(["A", "B"]));
        assert_eq!(report["preferences"], json!(preferences));
        assert_eq!(report["winner"], json!(winner));
        let status = if winner.is_some() {
            "DECIDED"
        } else {
            "UNRESOLVED_TIE"
        };
        assert_eq!(report["status"], status);
        check(&r, &report, &r, "VERIFIED");
        if let Some(other) = &first_report {
            assert_eq!(
                check(&r, other, &r, "REJECTED")["reasons"],
                json!(["REPORT_MISMATCH"])
            );
        } else {
            first_report = Some(report);
        }
    }
}

#[test]
fn changed_reports() {
    let r = case("base");
    let honest = count(&r);
    let key = answers();
    for name in ["both_rounds_substitution", "runoff_only_substitution"] {
        let mut lie = honest.clone();
        let s = &key[name]["reported_scores"];
        let p = &key[name]["reported_preferences"];
        lie["scores"] = json!([s["A"], s["B"], s["C"]]);
        lie["preferences"] = json!([p["B"], p["A"], p["neither"]]);
        lie["winner"] = json!("B");
        assert_eq!(
            check(&r, &lie, &r, "REJECTED")["reasons"],
            json!(["REPORT_MISMATCH"])
        );
    }
    for (field, wrong) in [
        ("winner", json!("B")),
        ("finalists", json!(["A", "C"])),
        ("counted", json!(6)),
        ("status", json!("UNRESOLVED_TIE")),
        ("abandoned", json!(0)),
    ] {
        let mut altered = honest.clone();
        altered[field] = wrong;
        check(&r, &altered, &r, "REJECTED");
    }
    let x = case("same_totals_x");
    let mut transplant = count(&x);
    transplant["preferences"] = count(&case("same_totals_y"))["preferences"].take();
    check(&x, &transplant, &x, "REJECTED");
    let tie = case("runoff");
    let mut invented = count(&tie);
    invented["winner"] = json!("A");
    invented["status"] = json!("DECIDED");
    check(&tie, &invented, &tie, "REJECTED");
}

#[test]
fn independent_dispositions_and_precedence() {
    let r = case("base");
    let report = count(&r);
    assert_eq!(run(VERIFY, &[&r, &report], 1)["verdict"], "INCOMPLETE");
    let mut partial = r.clone();
    partial["attempts"].as_array_mut().unwrap().pop();
    assert_eq!(
        check(&r, &report, &partial, "INCOMPLETE")["reasons"],
        json!(["MISSING_EVIDENCE"])
    );
    let mut swapped = r.clone();
    swapped["attempts"][0]["state"] = json!("CHALLENGED");
    swapped["attempts"][5]["state"] = json!("CAST");
    let swapped_report = count(&swapped);
    assert_eq!(swapped_report["scores"], json!([10, 23, 6]));
    assert_eq!(swapped_report["preferences"], json!([3, 2, 0]));
    assert_eq!(
        check(&swapped, &swapped_report, &r, "REJECTED")["arithmetic"],
        "CONSISTENT"
    );
    let mixed = check(&swapped, &swapped_report, &partial, "REJECTED");
    assert_eq!(
        mixed["reasons"],
        json!(["CONTRADICTORY_ATTEMPT", "MISSING_EVIDENCE"])
    );
    let mut hidden = r.clone();
    hidden["attempts"][0]["state"] = json!("ABANDONED");
    check(&hidden, &count(&hidden), &r, "REJECTED");
    hidden["attempts"].as_array_mut().unwrap().remove(0);
    assert_eq!(
        check(&hidden, &count(&hidden), &r, "REJECTED")["reasons"],
        json!(["OMITTED_ATTEMPT"])
    );
}

#[test]
fn explicit_zero_and_invalid_inputs() {
    let mut r = case("cutoff");
    r["attempts"][0]["scores"] = json!([5, 3, 0]);
    r["attempts"]
        .as_array_mut()
        .unwrap()
        .push(json!({"id":"zero","state":"CAST","scores":[0,0,0]}));
    let report = count(&r);
    assert_eq!(report["preferences"], json!([1, 0, 1]));
    assert_eq!(report["scores"], json!([5, 3, 0]));
    check(&r, &report, &r, "VERIFIED");
    for (pointer, value, err) in [
        ("/attempts/1/scores", json!([0, 0]), "SCORE_COUNT"),
        ("/attempts/1/scores/0", Value::Null, "INVALID_JSON"),
        ("/attempts/1/scores/0", json!(""), "INVALID_JSON"),
        ("/attempts/1/scores/0", json!(6), "SCORE_RANGE"),
        ("/attempts/1/id", json!("T01"), "DUPLICATE_ID"),
        ("/setup/candidates/1", json!("A"), "DUPLICATE_ID"),
        ("/setup/candidates", json!(["A"]), "CANDIDATE_LIMIT"),
        (
            "/setup/candidates",
            json!(vec!["A"; 101]),
            "CANDIDATE_LIMIT",
        ),
        ("/attempts/1/state", json!("UNKNOWN"), "INVALID_JSON"),
    ] {
        let mut bad = r.clone();
        *bad.pointer_mut(pointer).unwrap() = value;
        assert_eq!(run(COUNT, &[&bad], 2), err);
        assert_eq!(run(VERIFY, &[&bad, &report], 2), err);
    }
}

#[test]
fn boundaries() {
    let mut r = json!({"setup":{"election":"test","candidates":["Z","A"]},"attempts":[]});
    assert_eq!(count(&r)["status"], "NO_BALLOTS");
    r["attempts"] = json!([{"id":"x","state":"CAST","scores":[0,0]}]);
    let report = count(&r);
    assert_eq!(report["preferences"], json!([0, 0, 1]));
    assert_eq!(report["status"], "UNRESOLVED_TIE");
    check(&r, &report, &r, "VERIFIED");
    let ids: Vec<_> = (0..100).map(|i| format!("c{i}")).collect();
    let mut scores = vec![0; 100];
    scores[99] = 5;
    scores[23] = 4;
    let attempts: Vec<_> = (0..10000)
        .map(|i| json!({"id":i.to_string(),"state":"CAST","scores":scores}))
        .collect();
    r = json!({"setup":{"election":"max","candidates":ids},"attempts":attempts});
    let report = count(&r);
    assert_eq!(report["scores"][99], 50000);
    assert_eq!(report["preferences"], json!([10000, 0, 0]));
    assert_eq!(report["winner"], "c99");
    check(&r, &report, &r, "VERIFIED");
    r["attempts"]
        .as_array_mut()
        .unwrap()
        .push(json!({"id":"extra","state":"CAST","scores":scores}));
    assert_eq!(run(COUNT, &[&r], 2), "ATTEMPT_LIMIT");
}

#[test]
fn walkthrough_and_wire_shape() {
    let r = case("base");
    let sample: Value = serde_json::from_str(include_str!("../examples/record.json")).unwrap();
    assert_eq!(sample, r);
    let evidence: Value = serde_json::from_str(include_str!("../examples/evidence.json")).unwrap();
    assert_eq!(evidence["observed"], r);
    let expected: Value = serde_json::from_str(include_str!("../examples/report.json")).unwrap();
    assert_eq!(count(&r), expected);
    assert_eq!(run(VERIFY, &[&r, &expected, &r], 2), "INVALID_JSON");
    let mut altered = evidence.clone();
    altered["observed"]["setup"]["election"] = json!("other");
    assert_eq!(
        run(VERIFY, &[&r, &expected, &altered], 1)["reasons"],
        json!(["SETUP_MISMATCH"])
    );
    let mut no_winner = count(&case("empty"));
    no_winner.as_object_mut().unwrap().remove("winner");
    assert_eq!(
        run(VERIFY, &[&case("empty"), &no_winner], 2),
        "INVALID_SHAPE"
    );
}

#[test]
fn strict_input_contract() {
    let mut r = case("base");
    for bad in [json!(256), json!(-1), json!(99999)] {
        r["attempts"][0]["scores"][0] = bad;
        assert_eq!(run(COUNT, &[&r], 2), "SCORE_RANGE");
    }
    r["attempts"][0]["scores"][0] = json!(1.0);
    assert_eq!(run(COUNT, &[&r], 2), "INVALID_JSON");
    r["attempts"][0]["scores"][0] = json!(1);
    r["setup"]["election"] = json!("base\n");
    assert_eq!(run(COUNT, &[&r], 2), "INVALID_ID");
    let malformed = std::env::temp_dir().join(format!("star-invalid-{}", std::process::id()));
    fs::create_dir(&malformed).unwrap();
    assert_eq!(
        star_plaintext::record(&malformed).err().unwrap(),
        "READ_ERROR"
    );
    let path = malformed.join("duplicate.json");
    fs::write(
        &path,
        r#"{"setup":{"election":"x","election":"y","candidates":["A","B"]},"attempts":[]}"#,
    )
    .unwrap();
    assert!(star_plaintext::record(&path)
        .err()
        .unwrap()
        .starts_with("INVALID_JSON"));
    fs::remove_dir_all(malformed).unwrap();
    let r = case("base");
    let mut lie = count(&r);
    lie["winner"] = json!("B");
    assert_eq!(
        run(VERIFY, &[&r, &lie], 1)["reasons"],
        json!(["MISSING_EVIDENCE", "REPORT_MISMATCH"])
    );
}

#[test]
fn recorded_draw_is_part_of_the_setup() {
    let mut r: Value = serde_json::from_str(include_str!("../examples/draw.json")).unwrap();
    let observed = r.clone();
    let a = count(&r);
    assert_eq!(a["scores"], json!([8, 8, 2]));
    assert_eq!(a["preferences"], json!([1, 1, 0]));
    assert_eq!(a["winner"], "Muffin");
    assert_eq!(a["runoff_tiebreak"], "LOT_ORDER");
    assert!(a.get("scoring_tiebreak").is_none());
    check(&r, &a, &r, "VERIFIED");
    let mut lie = a.clone();
    lie["runoff_tiebreak"] = json!("COLUMN_ORDER");
    assert_eq!(
        check(&r, &lie, &r, "REJECTED")["reasons"],
        json!(["REPORT_MISMATCH"])
    );
    r["setup"]["tie_policy"]["lot_order"] = json!(["Donut", "Bagel", "Muffin"]);
    let b = count(&r);
    assert_eq!(b["scores"], a["scores"]);
    assert_eq!(b["finalists"], a["finalists"]);
    assert_eq!(b["preferences"], a["preferences"]);
    assert_eq!(b["winner"], "Bagel");
    assert_eq!(
        check(&r, &b, &observed, "REJECTED")["reasons"],
        json!(["SETUP_MISMATCH"])
    );
    r["setup"]["tie_policy"] = json!({"rule":"STAR"});
    let c = count(&r);
    assert_eq!(c["winner"], "Bagel");
    assert_eq!(c["runoff_tiebreak"], "COLUMN_ORDER");
    check(&r, &c, &r, "VERIFIED");
    assert_eq!(
        check(&r, &b, &r, "REJECTED")["reasons"],
        json!(["REPORT_MISMATCH"])
    );
}

#[test]
fn reject_invalid_setup_even_without_a_tie() {
    let mut r = case("base");
    for ids in [
        json!([]),
        json!(["B", "A"]),
        json!(["B", "B", "A"]),
        json!(["B", "A", "D"]),
        json!(["A", "B", "C", "D"]),
    ] {
        r["setup"]["tie_policy"] = json!({"rule":"STAR","lot_order":ids});
        assert_eq!(run(COUNT, &[&r], 2), "INVALID_LOT_ORDER");
    }
    for policy in [
        Value::Null,
        json!({"rule":"STAR","lot_order":null}),
        json!({"rule":"STOP","lot_order":["A","B","C"]}),
        json!({"rule":"UNKNOWN"}),
        json!({"rule":"STAR","order":[]}),
    ] {
        r["setup"]["tie_policy"] = policy;
        run(COUNT, &[&r], 2);
    }
}

#[test]
fn explicit_stop_and_star() {
    let mut r = case("scored_runoff_tie");
    r["setup"]["tie_policy"] = json!({"rule":"STOP"});
    let stopped = count(&r);
    assert_eq!(stopped["status"], "UNRESOLVED_TIE");
    assert!(stopped["winner"].is_null());
    check(&r, &stopped, &r, "VERIFIED");
    r["setup"]["tie_policy"] = json!({"rule":"STAR","lot_order":["B","A","C"]});
    let resolved = count(&r);
    assert_eq!(resolved["winner"], "A");
    assert_eq!(resolved["runoff_tiebreak"], "TOTAL_STARS");
    check(&r, &resolved, &r, "VERIFIED");
    r["attempts"] = json!([]);
    let empty = count(&r);
    assert_eq!(empty["status"], "NO_BALLOTS");
    assert!(empty["winner"].is_null());
    check(&r, &empty, &r, "VERIFIED");
}

#[test]
fn only_tied_candidates_compete_for_remaining_places() {
    for (rows, pair, scoring, runoff, winner) in [
        // A has the first spot. B beats C 2–1 despite fewer fives.
        (
            json!([[5, 3, 1], [5, 3, 1], [5, 1, 5]]),
            json!(["A", "B"]),
            json!("HEAD_TO_HEAD"),
            Value::Null,
            "A",
        ),
        // B and C split 1–1, then B has the only five.
        (
            json!([[5, 5, 1], [5, 0, 4]]),
            json!(["A", "B"]),
            json!("FIVE_STAR_RATINGS"),
            Value::Null,
            "A",
        ),
        // Both finalists tied with 5 stars each. A had the only five.
        (
            json!([[5, 1, 0], [0, 4, 0]]),
            json!(["A", "B"]),
            Value::Null,
            json!("FIVE_STAR_RATINGS"),
            "A",
        ),
        // All four tie at 11. D has two fives but lost all three matchups.
        (
            json!([
                [0, 0, 0, 5],
                [0, 0, 0, 5],
                [5, 4, 2, 1],
                [2, 5, 4, 0],
                [4, 2, 5, 0]
            ]),
            json!(["C", "B"]),
            json!("LOT_ORDER"),
            Value::Null,
            "B",
        ),
        // A beats each rival 2–1. Only the other three need the draw.
        (
            json!([[4, 3, 3, 3], [4, 3, 3, 3], [0, 2, 2, 2]]),
            json!(["A", "D"]),
            json!("LOT_ORDER"),
            Value::Null,
            "A",
        ),
        // All matchups split. A keeps the spot earned with the only five.
        (
            json!([[5, 4, 4, 4], [1, 2, 2, 2]]),
            json!(["A", "D"]),
            json!("LOT_ORDER"),
            json!("FIVE_STAR_RATINGS"),
            "A",
        ),
        // Two places and then the runoff need the same saved priority.
        (
            json!([[0, 0, 0]]),
            json!(["C", "B"]),
            json!("LOT_ORDER"),
            json!("LOT_ORDER"),
            "C",
        ),
    ] {
        let names = &["A", "B", "C", "D"][..rows[0].as_array().unwrap().len()];
        let order: Vec<_> = names.iter().rev().collect();
        let mut attempts: Vec<_> = rows
            .as_array()
            .unwrap()
            .iter()
            .enumerate()
            .map(|(i, row)| json!({"id":i.to_string(),"scores":row,"state":"CAST"}))
            .collect();
        for state in ["CHALLENGED", "ABANDONED"] {
            let mut scores = vec![0; names.len()];
            scores[1] = 5;
            attempts.push(json!({"id":state,"scores":scores,"state":state}));
        }
        let r = json!({"setup":{"election":"practice","candidates":names,"tie_policy":{"rule":"STAR","lot_order":order}},"attempts":attempts});
        let report = count(&r);
        assert_eq!(report["finalists"], pair);
        assert_eq!(report["scoring_tiebreak"], scoring);
        assert_eq!(report["runoff_tiebreak"], runoff);
        assert_eq!(report["winner"], winner);
        check(&r, &report, &r, "VERIFIED");
    }
}
