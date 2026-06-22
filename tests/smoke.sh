#!/usr/bin/env bash
#
# Smoke tests for the crypto-legal skill's OFAC screener.
# Verifies the guardrail contract: exit 0 = cleared, 1 = sanctioned (hard block),
# 2 = could not screen (fail closed).
#
# Network-aware: tests that need the live OFAC list are skipped (not failed) when
# offline and no cache exists, so this is safe to run in restricted CI.
#
# Usage: bash tests/smoke.sh

set -uo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SCREENER="$REPO_DIR/skill/scripts/ofac-screener.ts"

PASS=0; FAIL=0; SKIP=0
ok()   { echo "  PASS: $1"; PASS=$((PASS+1)); }
no()   { echo "  FAIL: $1"; FAIL=$((FAIL+1)); }
skip() { echo "  SKIP: $1"; SKIP=$((SKIP+1)); }

# --- pick a TS runtime -------------------------------------------------------
RUNNER=""
if command -v node >/dev/null 2>&1; then RUNNER="node";
elif command -v bun >/dev/null 2>&1; then RUNNER="bun";
elif command -v tsx  >/dev/null 2>&1; then RUNNER="tsx";
elif command -v deno >/dev/null 2>&1; then RUNNER="deno run -A";
else echo "No TS runtime found (need node 22+/bun/tsx/deno). Cannot run."; exit 2; fi
echo "Using runtime: $RUNNER"
echo "Screener: $SCREENER"

run() { $RUNNER "$SCREENER" "$@" >/dev/null 2>&1; echo $?; }

# --- offline-safe cases ------------------------------------------------------
echo "[1] no arguments -> usage error (exit 2)"
[ "$(run)" = "2" ] && ok "no-args returns 2" || no "no-args did not return 2"

echo "[2] malformed address -> fail closed (exit 2)"
[ "$(run not-a-real-address)" = "2" ] && ok "invalid input returns 2" || no "invalid input did not return 2"

# --- network-dependent cases -------------------------------------------------
# A clean, valid address only returns 0 if the list could be loaded.
CLEAN="11111111111111111111111111111111" # System Program (valid, never sanctioned)
clean_code="$(run "$CLEAN")"
if [ "$clean_code" = "0" ]; then
  ok "clean address returns 0 (list reachable)"

  echo "[3] known-sanctioned address -> hard block (exit 1)"
  SANCTIONED="$(curl -fsSL "https://raw.githubusercontent.com/0xB10C/ofac-sanctioned-digital-currency-addresses/lists/sanctioned_addresses_SOL.txt" 2>/dev/null | head -1)"
  if [ -n "$SANCTIONED" ]; then
    [ "$(run "$SANCTIONED")" = "1" ] && ok "sanctioned address returns 1" || no "sanctioned address did not return 1"
  else
    skip "could not fetch a sample sanctioned address"
  fi

  echo "[4] mixed batch (clean + sanctioned) -> hard block (exit 1)"
  if [ -n "${SANCTIONED:-}" ]; then
    [ "$(run "$CLEAN" "$SANCTIONED")" = "1" ] && ok "mixed batch returns 1" || no "mixed batch did not return 1"
  else
    skip "no sanctioned sample for batch test"
  fi
else
  skip "OFAC list unreachable and no cache (clean address returned $clean_code) — skipping network tests"
fi

# --- report ------------------------------------------------------------------
echo ""
echo "Results: $PASS passed, $FAIL failed, $SKIP skipped"
[ "$FAIL" -eq 0 ] && exit 0 || exit 1
