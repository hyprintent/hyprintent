# Hyprintent

**Launch and trade tokens on the [pons](https://www.ponsfamily.com) launchpad (Robinhood Chain) by tweeting or chatting — no browser wallet popups, no per-transaction signing.**

- Website: <https://hyprintent.xyz>
- App: <https://app.hyprintent.xyz>
- Docs: <https://docs.hyprintent.xyz>
- X: <https://x.com/hyprintent>

---

## What this repository is

This repository holds the parts of Hyprintent's codebase that are safe to
publish under MIT: the pons/Robinhood Chain protocol bindings (addresses,
event layout, selector provenance) and the closed-allowlist intent grammar
that defines what Hyprintent will and will not act on.

**The rest of the application is now published too**, under BUSL-1.1, at
[`hyprintent/hyprintent-terminal`](https://github.com/hyprintent/hyprintent-terminal)
— API routes, frontend, the trade engine and its fee legs, the intent
pipeline, the launch executor, custodial signing, the Solidity contracts, and
their tests. This repository remains the small MIT-licensed protocol subset,
so that anyone integrating with pons / Robinhood Chain can take the bindings
without inheriting our licence. It exists so the community can independently
verify:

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

Everything here is MIT and integration-focused: the protocol bindings and the
intent grammar. The full application source lives at
[`hyprintent/hyprintent-terminal`](https://github.com/hyprintent/hyprintent-terminal)
under BUSL-1.1 — read it, audit it, run it locally; production use needs a
licence from us until it converts to MIT in 2030. The split is about licensing
and integration ergonomics, not secrecy.

Exactly one module stays unpublished, in either repository: **the anti-abuse
guards** (`src/lib/security/`). Their interfaces, documentation, every call
site, and the full threat model are published in the terminal repo; the
pattern lists they match on are not. Publishing the exact set of characters
and phrases we screen for would not tell you whether the system is safe — it
would hand an attacker an offline harness to iterate against until something
slips through. A denylist is one of the few controls whose value genuinely
depends on not being enumerated. The stubs shipped in its place throw rather
than returning a permissive result, so a fork cannot run unguarded while
believing it is protected.

One thing the source does not give you is the service: operating it reliably —
the bot wallet, gas, refunding partial failures, the bond between the X handle
you see and the on-chain action that happens — is the part that is not in any
repository.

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
