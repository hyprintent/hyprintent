# Hyprintent

**Launch and trade tokens on the [pons](https://www.ponsfamily.com) launchpad (Robinhood Chain) by tweeting or chatting — no browser wallet popups, no per-transaction signing.**

- Website: <https://hyprintent.xyz>
- App: <https://app.hyprintent.xyz>
- Docs: <https://docs.hyprintent.xyz>
- X: <https://x.com/hyprintent>
- Telegram: <https://t.me/hyprintent_labs>

---

## What this repository is

This repository holds the parts of Hyprintent's codebase that are safe to
publish under MIT: the pons/Robinhood Chain protocol bindings (addresses,
event layout, selector provenance) and the closed-allowlist intent grammar
that defines what Hyprintent will and will not act on.

The rest of the service — API routes, frontend, server-side launch executor,
intent parser internals, anti-abuse guards (reserved-name confusables, etc.),
Telegram automation, custodial signing — runs as a hosted product at
app.hyprintent.xyz and is not open-source. This repository exists so the
community can independently verify:

- We integrate with the **real, on-chain-verified contracts** at the
  addresses documented here — see [`src/lib/pons/PROVENANCE.md`](src/lib/pons/PROVENANCE.md)
  for exactly how, and re-check any of it yourself against
  <https://robinhoodchain.blockscout.com>.
- The action set Hyprintent accepts is **closed and explicit** (see
  [`src/lib/intent/schema.ts`](src/lib/intent/schema.ts)). No free-form code
  execution from tweets.

If you're considering depending on Hyprintent — as a user launching tokens
through it, as an integrator wanting to read on-chain state, or as a
third-party building tooling on the same pons/Robinhood Chain stack — this
repository should be enough to understand and trust the boundary.

---

## How a launch works (one paragraph)

You tweet `@hyprintent launch $TICK buy $AMOUNT` (or use the in-app
terminal). Hyprintent verifies your X handle is authentically yours via
Privy OAuth, looks up the embedded wallet bound to that handle, runs the
action through the closed intent grammar + your spend caps + private
anti-abuse guards, and broadcasts the trade or launch as a native-ETH
Uniswap V3 swap against the token's pool on Robinhood Chain (chain id
4663). There is no bonding curve and no separate router contract in this
model — pons trades a plain Uniswap V3 pool from the token's first block,
and "graduation" (a term from bonding-curve launchpads) doesn't apply.
Every trade — buy, sell, or the seed buy on a launch — carries a flat 0.5%
fee, taken in ETH at the app layer; see
[`src/lib/pons/contracts.ts`](src/lib/pons/contracts.ts) for the mechanism
and the treasury address it pays into. There is also a user-as-creator mode
where you sign the deploy directly via a capped, revocable delegated
signer — in that mode the on-chain deployer is you, not Hyprintent.

The full flow with all invariants, refund paths, and edge cases is
documented at <https://docs.hyprintent.xyz>.

---

## What's in this repo

```
src/
├── lib/
│   ├── pons/                    pons / Robinhood Chain protocol bindings
│   │   ├── PROVENANCE.md          Addresses + selectors, verified on-chain, dated
│   │   ├── chain.ts                Chain id, RPC, explorer, WETH/USDG/Multicall3
│   │   ├── contracts.ts            Uniswap V3 + pons factory addresses, fee treasury
│   │   └── launches.ts             TokenLaunched topic0, event layout, decode helper
│   └── intent/
│       └── schema.ts              Closed-allowlist Zod schema for actions
README.md                          This file
LICENSE                            MIT
```

### `src/lib/pons/PROVENANCE.md`

States exactly how every address and selector in this directory was checked —
`eth_getCode` / `eth_chainId` against Robinhood Chain, with the date. Nothing
in `chain.ts`, `contracts.ts`, or `launches.ts` is published without a line
here explaining how it was confirmed. It also lists what we deliberately did
**not** publish (e.g. no fabricated REST API schema, no swap-calldata
builder) and why.

### `src/lib/intent/schema.ts`

Defines the **only** action shapes Hyprintent will execute: `deploy`, `buy`,
`sell`, `swap`. Each has a fixed, typed parameter set. Anything that doesn't
parse cleanly against this schema is rejected before any tx is built. There
is no free-form `transfer-funds-to-arbitrary-address` action — that's
structurally impossible.

---

## What's NOT in this repo (and why)

This is intentional, not an oversight. The service-layer code — API routes,
frontend, server-side custodial signing, persistence, operator allow-list,
Telegram automation, the launch executor itself, the intent parser
internals, and anti-abuse guards (reserved-name confusables map, etc.) —
stays private because:

1. **Anti-abuse guards lose value if public.** Publishing the exact set of
   characters / patterns we screen for would give attackers a precise
   evasion map. The guards exist; what they check is deliberately not
   enumerated here.
2. **Operational secrets are entangled with the implementation.** Quorum
   IDs, allow-list patterns, internal abort/refund paths, and Telegram bot
   wiring would all leak via the same files if the service code were
   public.
3. **Hyprintent is a service, not a library.** The value is operating the
   service reliably (managing the bot wallet, paying gas, refunding partial
   failures, posting alerts) — not the source code itself, which is
   straightforward TypeScript once you understand the spec.
4. **A 1:1 fork would mislead users.** Someone running the same code
   without our infrastructure (Privy quorum, Vercel envs, store, Telegram
   bots) would call themselves "Hyprintent-compatible" and silently break
   the trust users have in the bond between the X handle they see and the
   on-chain action that happens.

If you want to **build on pons / Robinhood Chain yourself**, we are not
aware of a published pons contracts/ABI repo as of this writing (see the
"deliberately NOT published" section of
[`PROVENANCE.md`](src/lib/pons/PROVENANCE.md)); the addresses and event
layout in this directory, and the Blockscout explorer at
<https://robinhoodchain.blockscout.com>, are the independently-verifiable
starting point we used ourselves.

If you want to **integrate with Hyprintent** (e.g. read launch history,
post-launch hooks), reach out via the Telegram group — there's no public
API yet, but we'll publish one before the end of the year.

---

## License

MIT. See [`LICENSE`](LICENSE).

The MIT grant covers everything in this repository. The Hyprintent service
itself (the hosted app at app.hyprintent.xyz) is not covered by this
license — you may not run the Hyprintent service or call yourself
"Hyprintent" without our authorization. But the pons/Robinhood Chain
contract bindings and the intent schema are yours to use, fork, modify, and
ship in your own project.

---

## Updates

The contents of this repository are synced from Hyprintent's main
development repo at intervals (whenever there's a meaningful change to the
public-safe surface). History is **not preserved** across syncs — each sync
replaces the public branch with a single fresh commit. If you depend on a
specific version, vendor the files into your own repo or pin a commit hash.
