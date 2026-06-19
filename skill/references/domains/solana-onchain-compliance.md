---
title: Solana On-Chain Compliance Primitives (cross-jurisdictional)
description: How Solana-specific on-chain controls — Token-2022 extensions and program/mint/freeze authorities (Squads, SPL Governance/Realms) — map to legal posture (securities control analysis, sanctions response, stablecoin issuer duties). Informational only; describes properties, does not generate program code.
---

# Solana On-Chain Compliance Primitives

This skill is for **Solana-native** founders, but most legal analysis is chain-agnostic. This file covers the part that is not: the Solana-specific on-chain controls that change a project's legal posture. It explains *whether and why* to use a primitive and the legal read of each choice. It does **not** generate program code, deploy, or take any on-chain action (see SKILL.md guardrail 6); the verification commands below are read-only inspection.

**Confidence:** HIGH for what each primitive does (documented protocol behavior); MEDIUM for the legal mapping (application is fact-specific and depends on the securities/sanctions analysis in the linked domain files).
**Last reviewed:** 2026-06-15.

## Why on-chain authorities are a legal signal

Regulators and courts ask whether a small group can change the rules, inflate supply, or seize assets. On Solana that question has precise, publicly-verifiable answers in the form of *authorities*. Concentrated authorities feed the Howey "efforts of others" prong (see [`securities-law.md`](securities-law.md)) and the operator/intermediary analysis for "decentralized" venues (see [`aml-kyc.md`](aml-kyc.md)). Conversely, regulated stablecoins are often *expected* to retain control levers for sanctions and court orders (see [`sanctions.md`](sanctions.md)).

| Authority | Controls | Legal read if held by a small team |
|---|---|---|
| **Program upgrade authority** | Replacing program logic | Strongest centralization signal; the team can unilaterally change the protocol. [MEDIUM] |
| **Mint authority** | Creating new tokens | Supply is not trustless; dilution risk. [MEDIUM] |
| **Freeze authority** | Freezing any token account | Centralized control; sometimes required for regulated issuers, adverse for a "decentralized utility" claim. [MEDIUM] |
| **Update (metadata) authority** | Changing name / URI | Minor, but a control point. [HIGH that it exists] |

## Token-2022 (Token Extensions) — compliance levers

SPL Token-2022 (program `TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb`) adds mint/account-level extensions. Choosing them is a legal/architectural decision. (Technical mechanics: SPL Token-2022 docs, https://spl.solana.com/token-2022.)

- **Freeze authority** — halt transfers on an account. *Use:* sanctions response, court orders, regulated-stablecoin duties. *Trade-off:* centralizing; strengthens a control/"efforts of others" argument for a utility token. [MEDIUM]
- **Permanent delegate** — an account-level authority that can transfer/burn from any holder. *Use:* clawback for fraud/theft/seizure. *Trade-off:* maximal central control; holders lack unconditional ownership. **Disclose prominently** — an undisclosed permanent delegate is a consumer-protection / deception problem (see [`../domains/tokenomics-legality.md`](tokenomics-legality.md)). [MEDIUM]
- **Transfer hook** — CPI to your program on every transfer; the cleanest on-chain place to enforce **KYC/allowlists, jurisdiction gating, or sanctions screening**. *Trade-off:* added attack surface; some venues do not support hooked tokens. Pair an on-chain allowlist with an off-chain OFAC screen (see [`/screen-wallet`](../../../commands/screen-wallet.md)). [MEDIUM]
- **Confidential transfer** — hides transfer *amounts* (not parties) via ZK. *Compliance angle:* amount-privacy is **not** anonymity; Token-2022 supports an auditor/oversight key so a designated party can view amounts — use it to stay examinable, and do not market it as a way to evade reporting (see [`aml-kyc.md`](aml-kyc.md), [`sanctions.md`](sanctions.md)). [MEDIUM]
- **Default account state = frozen** — require accounts be explicitly enabled (e.g., after KYC) before transacting; a clean allowlist pattern for regulated tokens. [HIGH that it exists; MEDIUM on sufficiency]

## Program upgrade authority — the decentralization ladder

For a token to argue it is *not* reliant on a central team, the upgrade authority should move down this ladder, and the project should disclose where it sits:

1. **Single key (hot/cold wallet)** — highest centralization and single point of failure.
2. **Multisig (Squads)** — N-of-M control via [Squads](https://squads.so), the de-facto Solana multisig standard; verifiable on-chain. Use a meaningful threshold with independent signers (a 2-of-3 among co-founders is barely decentralized).
3. **DAO governance (SPL Governance / Realms, https://docs.realms.today)** — upgrades require an on-chain vote; pair with a timelock so changes are not instant.
4. **Immutable** — authority revoked / set to `None`; maximal credibility for "not the efforts of others," at the cost of being unable to patch.

*Legal read:* retaining a single-key upgrade authority post-launch is a meaningful securities/control signal [MEDIUM]. The same logic applies to mint and freeze authorities and to fee/treasury switches.

## DAO legal-wrapper mapping

An on-chain DAO (Realms / SPL Governance) does not by itself create legal personhood. Map it to an off-chain entity for liability, contracts, and tax — and align the entity's controlled multisig with the on-chain authorities. Entity selection (Wyoming DAO LLC, Cayman Foundation, etc.) is covered in [`../jurisdictions/overview.md`](../jurisdictions/overview.md) and the entity-formation roadmap in [TODO.md](../../../TODO.md).

## Verification (read-only)

Recommend builders verify authorities rather than assert them:

```bash
# Program upgrade authority ("none" = immutable)
solana program show <PROGRAM_ID>

# Mint & freeze authority for a token
spl-token display <MINT_ADDRESS>
```

Cross-check the holding multisig in the Squads UI / on-chain. These are inspection commands; they take no action.

## Escalation

Any specific token's classification, or any sanctions-driven freeze/seizure decision, is a counsel question — apply the hard stops in [`sanctions.md`](sanctions.md) and `SKILL.md`.

## Sources

- SPL Token-2022 (Token Extensions): https://spl.solana.com/token-2022
- Squads (Solana multisig standard; program-upgrade best practices): https://squads.so/blog/solana-multisig-program-upgrades-management
- SPL Governance / Realms: https://docs.realms.today
- Legal mapping per [`securities-law.md`](securities-law.md), [`sanctions.md`](sanctions.md), [`aml-kyc.md`](aml-kyc.md).

---

*Current as of 2026-06. Informational only — not legal advice.*
