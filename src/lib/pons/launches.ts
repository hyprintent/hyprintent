/**
 * pons `TokenLaunched` event — topic0, on-chain layout, and a decode helper.
 *
 * WHY FILTER BY TOPIC, NOT BY FACTORY ADDRESS: the pons launch factory has
 * been redeployed at least once (see contracts.ts — CURRENT and EARLIER both
 * have live code today), and an older, separate noxa.fi launcher contract
 * also emits this same event shape on this chain. A discovery scan that
 * filters `eth_getLogs` by `address` will miss launches from any factory it
 * doesn't enumerate, silently and permanently. Filtering by this event's
 * topic0 instead is redeploy-proof: every launcher that has ever emitted this
 * event is picked up, with no address list to keep in sync.
 *
 * This file has no dependency beyond `viem` and compiles standalone.
 */

import { getAddress, decodeAbiParameters, parseAbiParameters, type Hex } from "viem";

/**
 * topic0 of the `TokenLaunched` event. Confirmed by fetching the logs of a
 * live pons launch transaction on 2026-07-22 and checking this hash against
 * the log's first topic — not derived from a published ABI (pons has not
 * published one), so treat the parameter *names* below as descriptive, not
 * as a claim about the original Solidity signature.
 */
export const TOKEN_LAUNCHED_TOPIC0 =
  "0xdb51ea9ad51ab453a65a4cb7e60c3cb378c9501bb002609f8f97778fb6c4235a" as const;

/**
 * 4-byte selector observed as the first 4 bytes of calldata on a live pons
 * launch transaction (function commonly referred to as `launchToken`).
 * Only the selector is confirmed — the full parameter list has not been
 * independently verified, so no ABI/interface is published here. Do not
 * assume a parameter shape from this constant alone.
 */
export const LAUNCH_TOKEN_SELECTOR = "0x686399cb" as const;

/**
 * Decoded shape of a `TokenLaunched` log, per the on-chain layout confirmed
 * against a live launch on 2026-07-22:
 *
 *   topics[0]   = TOKEN_LAUNCHED_TOPIC0
 *   topics[1]   = the new ERC-20 token address (indexed)
 *   topics[2]   = the creator / deployer EOA (indexed)
 *   data word 0 = the pair token (WETH on this chain)
 *   data word 1 = the Uniswap V3 pool address (token0 = WETH, fee tier
 *                 PONS_POOL_FEE_TIER from contracts.ts)
 */
export interface DecodedTokenLaunched {
  token: `0x${string}`;
  creator: `0x${string}`;
  pairToken: `0x${string}`;
  pool: `0x${string}`;
}

/** An indexed topic is a left-zero-padded bytes32; the address is the low 20 bytes. */
function topicToAddress(topic: Hex): `0x${string}` {
  return getAddress(`0x${topic.slice(-40)}`);
}

/**
 * Decode a raw log into `DecodedTokenLaunched`.
 *
 * Throws if `log.topics[0]` does not match `TOKEN_LAUNCHED_TOPIC0` — callers
 * should filter by topic0 first (e.g. in an `eth_getLogs` request) and only
 * pass matching logs here; this function does not silently coerce a
 * non-matching log.
 */
export function decodeTokenLaunchedLog(log: {
  topics: readonly Hex[];
  data: Hex;
}): DecodedTokenLaunched {
  const [topic0, tokenTopic, creatorTopic] = log.topics;

  if (topic0 !== TOKEN_LAUNCHED_TOPIC0) {
    throw new Error(
      "decodeTokenLaunchedLog: topics[0] does not match TOKEN_LAUNCHED_TOPIC0 — " +
        "this log is not a pons TokenLaunched event"
    );
  }
  if (!tokenTopic || !creatorTopic) {
    throw new Error(
      "decodeTokenLaunchedLog: missing indexed topics (expected topics[1] and topics[2])"
    );
  }

  const [pairToken, pool] = decodeAbiParameters(
    parseAbiParameters("address, address"),
    log.data
  );

  return {
    token: topicToAddress(tokenTopic),
    creator: topicToAddress(creatorTopic),
    pairToken,
    pool,
  };
}
