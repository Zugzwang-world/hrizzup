#!/usr/bin/env bash
# Runs tools/shots.cjs for the given component ids, letting at most 4 copies run at once
# across every agent on this machine (each copy starts a browser).
cd "$(dirname "$0")/.." || exit 1
while true; do
  for i in 1 2 3 4; do
    exec {fd}>"/tmp/ik-shots.$i.lock"
    if flock -n "$fd"; then
      node tools/shots.cjs "$@" --concurrency 2
      exit $?
    fi
    exec {fd}>&-
  done
  sleep 2
done
