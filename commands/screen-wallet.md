---
description: "Read-only OFAC SDN screen of one or more Solana addresses, run before any transfer, airdrop, or counterparty engagement. Returns a factual match signal; any hit triggers the sanctions HARD STOP."
---

# /screen-wallet

Run a deterministic, read-only screen of Solana address(es) against the live U.S. Treasury OFAC SDN list. This produces a **factual** result (on-list / not-on-list / could-not-screen) — it is **not legal advice**, and it takes no on-chain action. It operationalizes the first step of the sanctions workflow in [`skill/references/domains/sanctions.md`](../skill/references/domains/sanctions.md).

## Inputs

- One or more Solana addresses (base58). For an airdrop or distribution, pass the full recipient list.

## Procedure

### 1. Locate and run the screener

The utility ships with the skill at `skill/scripts/ofac-screener.ts`. After install it lives at `~/.claude/skills/crypto-legal/scripts/ofac-screener.ts`. Run it with any TS-capable runtime (try in order): `node` (22+), `bun`, `npx tsx`, `deno run -A`.

```bash
node <path>/ofac-screener.ts <address> [more...] [--refresh]
```

`--refresh` forces a fresh download (the list is cached 24h). The source is the MIT-licensed, nightly-regenerated 0xB10C list derived from OFAC's `sdn_advanced.xml`; override with `OFAC_SOL_LIST_URL` to point at the official Treasury feed or an internal mirror.

### 2. Interpret the exit code — this is a guardrail, not a suggestion

| Exit | Meaning | Action |
|---|---|---|
| `0` | All addresses cleared (no SDN match) | The screen is clear. Proceeding is a separate legal decision — the screen alone is not clearance to transact. |
| `1` | At least one address is on the OFAC SDN list | **HARD STOP.** Do not generate or assist any transfer to / interaction with the flagged address. State the trigger, recommend sanctions counsel, point to `domains/sanctions.md`, end. |
| `2` | Could not screen, or could not confirm against a current list (usage error, invalid address, or refresh failed with only a stale/no cache) | **Fail closed.** Do not treat the address as cleared. Re-run with network access and resolve before proceeding. |

### 3. Report

Show the per-address result (`PASS` / `MATCH` / `INVALID`), the list source, and the decision. A clean screen establishes a fact, not a conclusion — sanctions analysis still escalates to counsel per the skill's hard-stop rules.

## Notes

- This screen covers the **SOL-tagged** SDN entries, which are a small set; a PASS is **not** AML/sanctions clearance and does not cover other chains. A sanctioned actor may also control addresses elsewhere — cross-chain exposure is a counsel question.
- The screen is a **point-in-time** check against a list that updates over time. Re-screen before each material action; a stale cached list returns exit `2`, not a pass.

---

*Current as of 2026-06. Informational only — not legal advice. A clear screen is not legal clearance to transact.*
