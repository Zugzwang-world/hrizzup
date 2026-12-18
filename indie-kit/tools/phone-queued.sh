#!/usr/bin/env bash
# Runs tools/phone-sheet.cjs, letting at most 4 copies run at once across every agent on
# this machine (each copy starts a browser). Usage: phone-queued.sh <out.jpg> <ids...>
cd "$(dirname "$0")/.." || exit 1
while true; do
  for i in 1 2 3 4; do
    exec {fd}>"/tmp/ik-phone.$i.lock"
    if flock -n "$fd"; then
      node tools/phone-sheet.cjs "$@"
      exit $?
    fi
    exec {fd}>&-
  done
  sleep 2
done
