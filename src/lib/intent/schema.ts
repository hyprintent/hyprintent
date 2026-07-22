import { z } from "zod";

/** Decimal string that must be strictly positive (rejects "0", "00", "-1", "abc"). */
export const positiveNumberString = z
  .string()
  .refine(
    (s) => /^\d+(\.\d+)?$/.test(s) && Number(s) > 0,
    "must be a positive number"
  );

// ── Swap intent ───────────────────────────────────────────────────────────────

export const SwapIntentSchema = z.object({
  action: z.literal("swap"),
  tokenIn: z.string().min(1),
  tokenOut: z.string().min(1),
  amountMode: z.enum(["exactIn", "percent"]),
  amount: positiveNumberString,
  slippageBps: z.number().int().min(1).max(5000),
});

export type SwapIntent = z.infer<typeof SwapIntentSchema>;

// ── Deploy intent ─────────────────────────────────────────────────────────────

/**
 * LT selector embedded in a deploy intent.
 *
 * The user's tweet may specify a leveraged token like `lt:ETH3L` (symbol
 * form `<ASSET><LEV>L|S`) or `lt:BTC 5x short` (word form). The LLM is
 * responsible for parsing either form into this structured shape. When the
 * field is absent, the caller applies adapter.DEFAULT_LT (ETH 3x long).
 */
export const LtSelectorSchema = z.object({
  asset: z.string().min(1),
  leverage: z.number().int().positive(),
  isLong: z.boolean(),
});

export type LtSelectorIntent = z.infer<typeof LtSelectorSchema>;

/**
 * Deploy a new token on the launchpad.
 *
 * seedUsdg: the USDG amount for the mandatory seed buy (default "20").
 * Rule: "deploy with no buy amount ⇒ seedUsdg='20'" — default is applied here
 * so the parser and the caller both benefit.
 *
 * lt: optional leveraged-token selector. Absent ⇒ caller uses DEFAULT_LT
 * (ETH 3x long). NOT defaulted in the schema so the caller can distinguish
 * "user said nothing" from an explicit selection.
 */
export const DeployIntentSchema = z.object({
  action: z.literal("deploy"),
  ticker: z.string().min(1),
  name: z.string().optional(),
  description: z.string().optional(),
  image: z.string().optional(),
  /**
   * Launchpad socials → `LaunchParams.urls[0..2]` (twitter, telegram, website).
   * Each independently optional. Wizard normalises before assembly; this
   * schema just enforces the on-chain `MAX_URL_LENGTH` (512 bytes per slot).
   * Empty / undefined slots are encoded as `""` by the executor — empty is
   * accepted by `Bonding.launch`.
   */
  twitter: z.string().max(512).optional(),
  telegram: z.string().max(512).optional(),
  website: z.string().max(512).optional(),
  /** USDG amount as decimal string (e.g. "20"). Default "20" = minimum seed. */
  seedUsdg: positiveNumberString.default("20"),
  /** Optional LT selector; absent ⇒ caller applies DEFAULT_LT (ETH 3x long). */
  lt: LtSelectorSchema.optional(),
});

export type DeployIntent = z.infer<typeof DeployIntentSchema>;

// ── Buy intent ────────────────────────────────────────────────────────────────

/**
 * Buy a token on the launchpad.
 *
 * Settles as a native-ETH Uniswap V3 swap against the token's pool — there is
 * no bonding curve on this stack (see ../pons/contracts.ts).
 *
 * token: ticker symbol (e.g. "HYPR") or contract address (0x...).
 * amountUsd: USD amount to spend as decimal string.
 */
export const BuyIntentSchema = z.object({
  action: z.literal("buy"),
  token: z.string().min(1),
  amountUsd: positiveNumberString,
});

export type BuyIntent = z.infer<typeof BuyIntentSchema>;

// ── Sell intent ────────────────────────────────────────────────────────────────

/**
 * Sell tokens on the launchpad — a native-ETH Uniswap V3 swap against the
 * token's pool, not a bonding-curve redemption.
 *
 * token: ticker or contract address.
 * amount: decimal string.
 * mode:
 *   "percent"  — amount is % of wallet balance (e.g. "50" = sell 50%)
 *   "absolute" — amount is raw token count (e.g. "1000000" tokens)
 */
export const SellIntentSchema = z.object({
  action: z.literal("sell"),
  token: z.string().min(1),
  amount: positiveNumberString,
  mode: z.enum(["percent", "absolute"]),
});

export type SellIntent = z.infer<typeof SellIntentSchema>;

// ── Discriminated union ───────────────────────────────────────────────────────

/**
 * All supported trade intent actions.
 * Discriminated on the "action" key — zod resolves to the correct branch.
 *
 * Note on fiat rejection: the swap branch rejects fiat-denominated amounts
 * at the parser layer (SYSTEM prompt rule). Schema validation here is
 * structural only; semantic rejection is in parse.ts.
 */
export const TradeIntentSchema = z.discriminatedUnion("action", [
  SwapIntentSchema,
  DeployIntentSchema,
  BuyIntentSchema,
  SellIntentSchema,
]);

export type TradeIntent = z.infer<typeof TradeIntentSchema>;
