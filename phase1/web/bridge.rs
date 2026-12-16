//! The demo writes one UTF-8 record, then reads one UTF-8 report.
//! The buffer belongs to Rust and remains valid until the next call.
#[path = "../src/bin/tally/mod.rs"]
mod tally;
use star_plaintext::{validate, Record};
use std::cell::RefCell;

thread_local! {
    static BUFFER: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}

#[no_mangle]
pub extern "C" fn prepare(len: usize) -> *mut u8 {
    BUFFER.with_borrow_mut(|buf| {
        buf.resize(len, 0);
        buf.as_mut_ptr()
    })
}

#[no_mangle]
pub extern "C" fn calculate() -> usize {
    BUFFER.with_borrow_mut(|buf| {
        let result = serde_json::from_slice::<Record>(buf)
            .map_err(|err| err.to_string())
            .and_then(validate);
        *buf = match result {
            Ok(record) => serde_json::to_vec(&tally::count(&record)).unwrap(),
            Err(error) => serde_json::to_vec(&serde_json::json!({"error": error})).unwrap(),
        };
        buf.len()
    })
}

#[no_mangle]
pub extern "C" fn output() -> *const u8 {
    BUFFER.with_borrow(|buf| buf.as_ptr())
}
