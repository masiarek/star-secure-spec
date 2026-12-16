#!/bin/sh
# Finder opens a Terminal window for .command files on macOS.
cd "$(dirname "$0")" || exit 1
exec cargo run --locked --quiet --bin play -- "$@"
