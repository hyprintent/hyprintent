# pons / Robinhood Chain — Address & Selector Provenance

Verification date: **2026-07-22**. Method: direct JSON-RPC calls to
`https://rpc.mainnet.chain.robinhood.com` — `eth_chainId` for the chain id,
`eth_getCode` for every contract address (a `0x` / empty result means "no
code"; anything else means a contract is deployed there today). Anyone can
re-run these checks themselves, either against the RPC directly or via the
block explorer at `https://robinhoodchain.blockscout.com/address/<address>`.

This file intentionally does **not** claim more than was checked. Where we
only confirmed a hash or selector against one live transaction (not a
published ABI), that is stated explicitly below.

## Chain identity

| Item | Value | Verified via |
|---|---|---|
| Chain id | `4663` | `eth_chainId` against the RPC above returned `0x1237` (4663 decimal) |
| Chain | Robinhood Chain, an Arbitrum Orbit L2 | Public network documentation + chain id match |
| Gas token | native ETH | Balances/gas paid in ETH on this chain, no separate gas token |

Note: `999` is a different network (HyperEVM). It is not Robinhood Chain and
does not appear anywhere in this repo as of this rewrite.

## Contract addresses

| Contract | Address | Verified via |
|---|---|---|
| WETH | `0x0Bd7D308f8E1639FAb988df18A8011f41EAcAD73` | `eth_getCode` returned non-empty bytecode |
| USDG (6 decimals) | `0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168` | `eth_getCode` returned non-empty bytecode |
| Multicall3 | `0xcA11bde05977b3631167028862bE2a173976CA11` | `eth_getCode` returned non-empty bytecode (this is the standard cross-chain Multicall3 deployment address) |
| Uniswap V3 factory | `0x1f7d7550b1b028f7571e69a784071f0205fd2efa` | `eth_getCode` returned non-empty bytecode |
| Uniswap SwapRouter02 | `0xCaf681a66D020601342297493863E78C959E5cb2` | `eth_getCode` returned non-empty bytecode |
| Uniswap QuoterV2 | `0x33e885ed0ec9bf04ecfb19341582aadcb4c8a9e7` | `eth_getCode` returned non-empty bytecode |
| pons launch factory (current) | `0xA5aAb3F0c6EeadF30Ef1D3Eb997108E976351feB` | `eth_getCode` returned non-empty bytecode |
| pons launch factory (earlier) | `0x0c37a24F5D23A486FA692d1500881d698B1F77a4` | `eth_getCode` returned non-empty bytecode |
| legacy noxa launcher | `0xD9eC2db5f3D1b236843925949fe5bd8a3836FCcB` | `eth_getCode` returned non-empty bytecode |
| Hyprintent fee treasury | `0x04B7B46fb7Cea390a991fc5e894564709eF4087a` | Address the app-layer 0.5% fee is paid to; not independently re-derivable from public on-chain state alone — stated here as an operational fact, not an `eth_getCode` result |

The pons factory having two live addresses (current + earlier) is exactly why
`src/lib/pons/launches.ts` filters discovery by the `TokenLaunched` event's
topic0 rather than by factory address — an address allowlist silently goes
stale the next time the factory is redeployed; a topic filter does not.

## `TokenLaunched` event

| Item | Value | Verified via |
|---|---|---|
| topic0 | `0xdb51ea9ad51ab453a65a4cb7e60c3cb378c9501bb002609f8f97778fb6c4235a` | Fetched the logs of one live pons launch transaction and matched this against `topics[0]` |
| Event layout | `topics[1]`=new token, `topics[2]`=creator EOA, `data` word 0 = pair token (WETH), `data` word 1 = Uniswap V3 pool | Decoded the same live transaction's log; field labels below are descriptive, not a claim about pons's original Solidity source (pons has not published one) |

pons has not published a contracts ABI or source, so the parameter *names* in
`src/lib/pons/launches.ts` (`token`, `creator`, `pairToken`, `pool`) are our
own labels for what those slots empirically contain — not a verified
Solidity signature. If pons publishes an ABI later and it names these
differently, that is not a discrepancy with anything claimed here.

## `launchToken` selector

| Item | Value | Verified via |
|---|---|---|
| Selector | `0x686399cb` | First 4 bytes of calldata on the same live launch transaction used above |

Only the 4-byte selector is confirmed. The full parameter list/ABI for this
function has not been independently verified, so it is not published — do
not assume a parameter shape from the selector alone.

## What is deliberately NOT in this file

- **No pons REST/indexer API schema.** pons's launch index is reachable at
  `/api/pons-launches` (documented to require a `limit` query param), but we
  have not independently verified a stable response schema for it, so no
  typed client for it is published in this repo. Hyprintent's own service
  uses an on-chain `TokenLaunched` scan as the source of truth for exactly
  this reason (an indexer API can go down or change shape independent of the
  chain).
- **No swap-calldata builder.** The trade model (Uniswap V3 `exactInputSingle`,
  fee bundling via Multicall3, `unwrapWETH9WithFee` on sell) is described in
  `contracts.ts` as prose, but the exact calldata assembly — including how the
  0.5% fee is computed and threaded through — is closed-source, service-layer
  logic and is not reproduced here.
- **No claim about `launchToken`'s full ABI** (see above).
