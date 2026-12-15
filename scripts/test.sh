#!/bin/sh
# `claude plugin test .` would also pick up dream-loop's tests and run them against the wrong mod,
# so the workshop is tested from a copy without that folder.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
copy=$(mktemp -d)
trap 'rm -rf "$copy"' EXIT
tar -C "$root" --exclude ./.git --exclude ./dream-loop -cf - . | tar -C "$copy" -xf -
claude plugin test "$copy"
claude plugin test "$root/dream-loop"
