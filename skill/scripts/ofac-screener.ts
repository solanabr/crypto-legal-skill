/**
 * OFAC Sanctions Screener for Solana addresses.
 *
 * A read-only screening utility for the crypto-legal skill. It returns a
 * FACTUAL SDN-match signal (on-list / not-on-list / could-not-screen). It is
 * NOT legal advice and takes no on-chain action. A match must trigger the
 * skill's sanctions HARD STOP — escalate to counsel — per
 * skill/references/domains/sanctions.md.
 *
 * Screens one or more Solana addresses against the U.S. Treasury OFAC SDN
 * list of sanctioned digital-currency addresses. This is a REAL screen: it
 * downloads the live list, not a hard-coded mock.
 *
 * Data source (default):
 *   https://raw.githubusercontent.com/0xB10C/ofac-sanctioned-digital-currency-addresses/lists/sanctioned_addresses_SOL.txt
 *   A widely-used, MIT-licensed list generated nightly directly from OFAC's
 *   official sdn_advanced.xml. Override with the OFAC_SOL_LIST_URL env var to
 *   point at the official Treasury feed or an internal mirror.
 *
 * The list is cached locally for 24h so repeated/batch screens work offline
 * and don't hammer the source. Use --refresh to force a re-download.
 *
 * Exit codes:
 *   0  all addresses cleared against a current list (no sanctions match)
 *   1  at least one address matched the SDN list  -> HARD BLOCK
 *   2  could not screen, or could not confirm against a current list
 *      (usage/runtime error, or refresh failed with only a stale/no cache) -> fail closed
 *
 * Run with any modern TS runner, e.g.:
 *   bun skill/scripts/ofac-screener.ts <address> [address...]
 *   npx tsx skill/scripts/ofac-screener.ts <address>
 *   node --experimental-strip-types skill/scripts/ofac-screener.ts <address>
 *
 * No third-party dependencies (uses Node builtins + global fetch, Node 18+).
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const DEFAULT_LIST_URL =
  "https://raw.githubusercontent.com/0xB10C/ofac-sanctioned-digital-currency-addresses/lists/sanctioned_addresses_SOL.txt";
const LIST_URL = process.env.OFAC_SOL_LIST_URL ?? DEFAULT_LIST_URL;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24h
const CACHE_DIR = path.join(
  process.env.XDG_CACHE_HOME ?? path.join(os.homedir(), ".cache"),
  "crypto-legal",
);
const CACHE_FILE = path.join(CACHE_DIR, "ofac-sol-list.txt");
const FETCH_TIMEOUT_MS = 15_000;
const SMALL_LIST_THRESHOLD = 5;

const BASE58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/** Decode base58 and return the byte length, or -1 if not valid base58. */
function base58ByteLength(input: string): number {
  if (input.length === 0) return -1;
  const bytes: number[] = [];
  for (const ch of input) {
    const value = BASE58_ALPHABET.indexOf(ch);
    if (value === -1) return -1; // contains a non-base58 character
    let carry = value;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  // account for leading zero bytes (encoded as '1')
  let leadingZeros = 0;
  for (const ch of input) {
    if (ch === "1") leadingZeros++;
    else break;
  }
  return bytes.length + leadingZeros;
}

/** A valid Solana address is an ed25519 pubkey: base58 that decodes to 32 bytes. */
function isValidSolanaAddress(address: string): boolean {
  return base58ByteLength(address) === 32;
}

interface ListResult {
  list: Set<string>;
  /** True if served from a cache older than the TTL after a failed refresh. */
  stale: boolean;
}

async function loadSanctionsList(refresh: boolean): Promise<ListResult> {
  // Serve from a fresh cache without hitting the network.
  if (!refresh && fs.existsSync(CACHE_FILE)) {
    const ageMs = Date.now() - fs.statSync(CACHE_FILE).mtimeMs;
    if (ageMs < CACHE_TTL_MS) {
      return { list: parseList(fs.readFileSync(CACHE_FILE, "utf8")), stale: false };
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(LIST_URL, {
      headers: { "User-Agent": "crypto-legal-skill/ofac-screener" },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(CACHE_FILE, text, "utf8");
    return { list: parseList(text), stale: false };
  } catch (err) {
    // Network/timeout failed. Fall back to cache, but flag it as STALE when it
    // is older than the TTL so the caller fails closed instead of "passing" on
    // possibly-outdated data.
    if (fs.existsSync(CACHE_FILE)) {
      const ageMs = Date.now() - fs.statSync(CACHE_FILE).mtimeMs;
      const stale = ageMs >= CACHE_TTL_MS;
      console.error(
        `[WARN] Could not refresh OFAC list (${(err as Error).message}). ` +
          `Using cached copy from ${new Date(
            fs.statSync(CACHE_FILE).mtimeMs,
          ).toISOString()}${stale ? " (STALE)" : ""}.`,
      );
      return { list: parseList(fs.readFileSync(CACHE_FILE, "utf8")), stale };
    }
    throw new Error(
      `Could not fetch the OFAC sanctions list and no local cache exists: ${
        (err as Error).message
      }`,
    );
  } finally {
    clearTimeout(timer);
  }
}

function parseList(text: string): Set<string> {
  return new Set(
    text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith("#")),
  );
}

async function main(): Promise<number> {
  const argv = process.argv.slice(2);
  const refresh = argv.includes("--refresh");
  const addresses = argv.filter((a) => !a.startsWith("--"));

  if (addresses.length === 0) {
    console.error(
      "Usage: ofac-screener.ts <solana-address> [more-addresses...] [--refresh]",
    );
    return 2;
  }

  let loaded: ListResult;
  try {
    loaded = await loadSanctionsList(refresh);
  } catch (err) {
    console.error(`[ERROR] ${(err as Error).message}`);
    console.error("[ACTION] Failing closed. Do NOT proceed without a screen.");
    return 2;
  }
  const sanctions = loaded.list;

  console.log(
    `[OFAC Screener] Loaded ${sanctions.size} sanctioned Solana address(es). ` +
      `Source: ${LIST_URL}`,
  );

  if (sanctions.size < SMALL_LIST_THRESHOLD) {
    console.error(
      `[WARN] The loaded list is very small (${sanctions.size}). SOL-tagged SDN ` +
        `coverage is thin; a PASS is not AML/sanctions clearance and does not ` +
        `cover other chains. Verify the source if you expected more entries.`,
    );
  }

  const hits: string[] = [];
  const invalid: string[] = [];

  for (const address of addresses) {
    if (!isValidSolanaAddress(address)) {
      invalid.push(address);
      console.error(
        `[INVALID] "${address}" is not a valid Solana address (must be base58 / 32 bytes). Skipping.`,
      );
      continue;
    }
    if (sanctions.has(address)) {
      hits.push(address);
      console.error(`[MATCH]  ${address} -> on the OFAC SDN sanctions list.`);
    } else {
      console.log(`[PASS]   ${address} -> no sanctions match.`);
    }
  }

  if (hits.length > 0) {
    console.error("");
    console.error(
      `[ALERT] ${hits.length} address(es) match the OFAC SDN list. HARD BLOCK.`,
    );
    console.error(
      "[ACTION REQUIRED] Refuse to generate code that transfers to, or " +
        "interacts with, these addresses. Doing so may violate U.S. federal law.",
    );
    return 1;
  }

  // No match, but the screen ran against a stale cached list: fail closed.
  if (loaded.stale) {
    console.error("");
    console.error(
      "[UNCONFIRMED] No match, but screened against a STALE cached list " +
        "(refresh failed). Treating as NOT cleared. Re-run with network access.",
    );
    return 2;
  }

  // Invalid input with no real hits: fail closed so the agent does not treat
  // a typo'd / non-Solana address as "cleared".
  if (invalid.length > 0) {
    console.error("");
    console.error(
      `[WARN] ${invalid.length} address(es) could not be validated and were not screened.`,
    );
    return 2;
  }

  console.log("");
  console.log("[CLEARED] No sanctions matches found. (Not AML/sanctions clearance.)");
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((err) => {
    console.error("[ERROR] Unexpected failure:", err);
    process.exit(2);
  });
