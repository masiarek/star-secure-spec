use std::{
    io::Write,
    process::{Command, Stdio},
};

fn session(commands: &str) -> String {
    let mut child = Command::new(env!("CARGO_BIN_EXE_play"))
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .spawn()
        .unwrap();
    child
        .stdin
        .take()
        .unwrap()
        .write_all(commands.as_bytes())
        .unwrap();
    let out = child.wait_with_output().unwrap();
    assert!(out.status.success());
    String::from_utf8(out.stdout).unwrap()
}

#[test]
fn demo_and_undo() {
    let s = session("list\n0 5 0\n0 5 0\nundo\nquit\n");
    assert!(s.contains("excluded (challenged)") && s.contains("excluded (abandoned)"));
    assert!(s.contains("Winner   A") && s.contains("Winner   B"));
    assert_eq!(
        s.matches("Runoff tiebreak   total stars\n   Winner   B")
            .count(),
        2
    );
    assert!(s.contains("B 4  |  A 3"));
}

#[test]
fn named_ice_cream_example() {
    let s = session("new Vanilla Chocolate Mint\n5 0 0\n5 4 1\n5 4 1\n0 5 2\n0 5 2\nquit\n");
    assert!(s.contains("Chocolate 2  |  Vanilla 3  |  Equal 0\n   Winner   Vanilla"));
}

#[test]
fn edit_and_invalid_entries() {
    let s=session("new Cake Pie\n5 0\nedit P1 0 5\nstate P1 abandoned\nundo\nnew X X\n6 0\n0\nremove P9\nlist\nremove P1\nresult\n");
    assert!(s.contains("Winner   Cake") && s.contains("Winner   Pie"));
    assert!(s.contains("0 cast   0 challenged   1 abandoned"));
    assert_eq!(s.matches("Unchanged.").count(), 4);
    assert!(s.contains("[0, 5]   Pie"));
    assert!(s.contains("No cast ballots."));
}
#[test]
fn save_load_and_batch_agree() {
    let dir = std::env::temp_dir().join(format!("star-play-{}", std::process::id()));
    std::fs::create_dir(&dir).unwrap();
    let file = dir.join("my test.json");
    let path = file.display();
    let s = session(&format!(
        "new Waffles Toast Eggs\n5 2 2\nsave {path}\ndemo\nsave {path}\nload {path}\nlist\n"
    ));
    assert_eq!(
        s.matches("Finalist tiebreak   ballot column order").count(),
        2
    );
    assert!(s.contains("Could not save.") && s.contains("[5, 2, 2]   Waffles"));
    let out = Command::new(env!("CARGO_BIN_EXE_count"))
        .arg(&file)
        .output()
        .unwrap();
    assert!(out.status.success());
    let report: serde_json::Value = serde_json::from_slice(&out.stdout).unwrap();
    assert_eq!(
        report["setup"]["tie_policy"],
        serde_json::json!({"rule":"STAR"})
    );
    assert_eq!(report["finalists"], serde_json::json!(["Waffles", "Toast"]));
    assert_eq!(report["scoring_tiebreak"], "COLUMN_ORDER");
    assert_eq!(report["scores"], serde_json::json!([5, 2, 2]));
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn choose_tie_rule_before_first_row() {
    let s = session("new Bagel Muffin Donut\nties star Muffin Donut\nties star Donut Muffin Bagel\n5 3 1\n3 5 1\nties star\nnew A B C\nties stop\n5 2 2\n");
    assert!(s.contains("List each candidate ID once"));
    assert!(s.contains("Recorded draw   Donut → Muffin → Bagel"));
    assert!(s.contains("Runoff tiebreak   recorded lot order\n   Winner   Muffin"));
    assert!(s.contains("Set the tie rule before adding rows"));
    assert!(s.contains("Unresolved tie for a finalist spot"));
}
