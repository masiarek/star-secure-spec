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
