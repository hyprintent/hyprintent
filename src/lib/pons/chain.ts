/**
 * Robinhood Chain — network parameters used by Hyprintent's live trade/launch
 * path (app.hyprintent.xyz, closed-source).
 *
 * WHY THIS FILE EXISTS: publishing the network constants lets anyone reading
 * this repo — or building their own tooling against the same chain — check
 * them independently instead of taking our word for it. See PROVENANCE.md for
 * exactly how each value below was confirmed (method + date). Nothing here is
 * copied from documentation alone; every address was checked live against the
 * RPC endpoint below via `eth_getCode` / `eth_chainId`.
 *
 * This file has no dependency beyond `viem` and compiles standalone.
 */

/** Robinhood Chain — an Arbitrum Orbit L2. Confirmed via `eth_chainId`. */
export const ROBINHOOD_CHAIN_ID = 4663 as const;

/** Public JSON-RPC endpoint used for every verification call referenced in this repo. */
export const ROBINHOOD_RPC_URL = "https://rpc.mainnet.chain.robinhood.com" as const;

/** Blockscout instance for Robinhood Chain. Re-run any `eth_getCode` check in this repo here. */
export const ROBINHOOD_EXPLORER_URL = "https://robinhoodchain.blockscout.com" as const;

/**
 * Gas currency. Robinhood Chain is an Arbitrum Orbit chain configured with
 * native ETH as gas — there is no separate chain-native token. All fees
 * (and all trade amounts in the pons launchpad, see contracts.ts) are
 * denominated in ETH, not a wrapped/bridged asset.
 */
export const ROBINHOOD_GAS_TOKEN_SYMBOL = "ETH" as const;

/**
 * Observed average block time at verification time (2026-07-22). This is an
 * empirical observation, not a protocol-guaranteed constant — do not rely on
 * it for anything security-critical.
 */
export const ROBINHOOD_BLOCK_TIME_SECONDS = 0.1 as const;

// ── Canonical token / infra addresses ───────────────────────────────────────

/**
 * Wrapped ETH on Robinhood Chain. Confirmed to hold contract code via
 * `eth_getCode` on 2026-07-22.
 */
export const WETH_ADDRESS = "0x0Bd7D308f8E1639FAb988df18A8011f41EAcAD73" as const;

/**
 * USDG on Robinhood Chain — 6 decimals. Confirmed to hold contract code via
 * `eth_getCode` on 2026-07-22. Not used by the pons trade path (that is
 * ETH-native, see contracts.ts) — kept here because it is a canonical
 * network asset other integrators may look for.
 */
export const USDG_ADDRESS = "0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168" as const;
export const USDG_DECIMALS = 6;

/**
 * Multicall3 — the widely-deployed canonical instance
 * (https://github.com/mds1/multicall). Confirmed to hold contract code on
 * Robinhood Chain via `eth_getCode` on 2026-07-22.
 *
 * Relevant to Hyprintent because the live 0.5% app-layer fee on the BUY path
 * bundles a treasury transfer with the swap via this contract's
 * `aggregate3Value` — see contracts.ts, `TREASURY_ADDRESS`, for the address
 * that leg pays into. This repo does not encode the bundling itself (that is
 * closed-source, service-layer logic), only the addresses involved.
 */
export const MULTICALL3_ADDRESS = "0xcA11bde05977b3631167028862bE2a173976CA11" as const;
