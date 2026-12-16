mod tally;
use star_plaintext::record;
use std::process::ExitCode;

fn main() -> ExitCode {
    let args: Vec<_> = std::env::args_os().skip(1).collect();
    let [path] = args.as_slice() else {
        eprintln!("usage: count RECORD");
        return ExitCode::from(2);
    };
    match record(path.as_ref()) {
        Ok(r) => {
            println!("{}", serde_json::to_string(&tally::count(&r)).unwrap());
            ExitCode::SUCCESS
        }
        Err(e) => {
            eprintln!("{e}");
            ExitCode::from(2)
        }
    }
}
