/**
 * Contract addresses used by the pons launchpad and Hyprintent's trade path
 * on Robinhood Chain.
 *
 * ALL addresses below were confirmed to hold contract code via `eth_getCode`
 * against the RPC in chain.ts on 2026-07-22. See PROVENANCE.md for the exact
 * check performed on each one. This file has no dependency beyond `viem`.
 *
 * TRADE MODEL: pons has no bonding curve and no "Zap"-style router. Trading is
 * a plain ETH-native Uniswap V3 `exactInputSingle` swap against the
 * token/WETH pool created at launch (see launches.ts for how that pool
 * address is obtained). "Graduation" — a term carried over from bonding-curve
 * launchpads — has no meaning here: the token trades on the same pool before
 * and after any liquidity milestone.
 */

// ── Uniswap V3 (the AMM pons trades against) ────────────────────────────────

/** Uniswap V3 factory on Robinhood Chain. */
export const UNISWAP_V3_FACTORY_ADDRESS =
  "0x1f7d7550b1b028f7571e69a784071f0205fd2efa" as const;

/**
 * Uniswap SwapRouter02 on Robinhood Chain. This is the contract the trade
 * path calls: `exactInputSingle` for the swap leg, and — on SELL — its own
 * `unwrapWETH9WithFee` to take Hyprintent's 0.5% fee out of the ETH proceeds
 * in the same router call (see TREASURY_ADDRESS below).
 */
export const UNISWAP_SWAP_ROUTER02_ADDRESS =
  "0xCaf681a66D020601342297493863E78C959E5cb2" as const;

/** Uniswap QuoterV2 on Robinhood Chain — used for off-chain price quotes. */
export const UNISWAP_QUOTER_V2_ADDRESS =
  "0x33e885ed0ec9bf04ecfb19341582aadcb4c8a9e7" as const;

/** Standard Uniswap V3 fee tier (in hundredths of a bip) used by pons pools: 1%. */
export const PONS_POOL_FEE_TIER = 10_000;

// ── pons launch factories ───────────────────────────────────────────────────

/**
 * IMPORTANT — the pons launch factory has been redeployed at least once.
 * Both addresses below have live contract code on Robinhood Chain today
 * (confirmed via `eth_getCode` on 2026-07-22); a token can have launched
 * through either. DO NOT filter discovery by factory address — filter by the
 * `TokenLaunched` event topic0 instead (see launches.ts), which is stable
 * across redeploys. Treat this list as informational, not exhaustive: a third
 * factory could exist tomorrow and this file would need updating.
 */
export const PONS_LAUNCH_FACTORY_CURRENT_ADDRESS =
  "0xA5aAb3F0c6EeadF30Ef1D3Eb997108E976351feB" as const;

export const PONS_LAUNCH_FACTORY_EARLIER_ADDRESS =
  "0x0c37a24F5D23A486FA692d1500881d698B1F77a4" as const;

/**
 * The legacy launcher contract from noxa.fi, pons's predecessor on the same
 * Robinhood Chain deployment. Kept here — not deleted — because it still has
 * live contract code and old launches went through it; a topic-based scan
 * (launches.ts) will surface `TokenLaunched` events from this address too.
 * This is the one deliberate, historical "noxa" reference in this repo: it
 * names the actual prior contract, not the wrong-chain noxa.fi bindings this
 * repo used to carry.
 */
export const LEGACY_NOXA_LAUNCHER_ADDRESS =
  "0xD9eC2db5f3D1b236843925949fe5bd8a3836FCcB" as const;

// ── Hyprintent fee mechanism (app-layer, not a dedicated contract) ──────────

/**
 * Hyprintent charges a flat 0.5% (50 bps) fee per trade, taken in ETH at the
 * app layer — there is no on-chain fee contract for this (the retired
 * HyprintentFeeDistributor design, see the hyprintent-fee-distributor repo,
 * is a different, not-currently-deployed 75/25 mechanism for a custodial mode
 * this app does not currently run).
 *
 * BUY:  Multicall3.aggregate3Value bundles a native-ETH transfer to this
 *       treasury address with the SwapRouter02 `exactInputSingle` call, in
 *       one transaction.
 * SELL: SwapRouter02's own `unwrapWETH9WithFee` takes the fee out of the
 *       unwrapped ETH proceeds before they reach the trader.
 *
 * This repo does not encode the bundling/calldata itself — that assembly is
 * closed-source, service-layer logic. This constant is published because the
 * destination of every trade's fee should be independently checkable.
 */
export const TREASURY_ADDRESS = "0x04B7B46fb7Cea390a991fc5e894564709eF4087a" as const;

export const TRADE_FEE_BPS = 50n;
