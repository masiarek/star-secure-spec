#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
RUSTC="$(rustup which --toolchain stable rustc)" rustup run stable cargo build --locked --release --target wasm32-unknown-unknown --example browser
cp target/wasm32-unknown-unknown/release/examples/browser.wasm web/counter.wasm
