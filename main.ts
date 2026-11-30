// BTC-race 24h bot: dip SMA-30 / SMA-120, long only, full size.
//
// Entry (flat): close < SMA-30 * (1 - 0.003) AND SMA-30 > SMA-120.
// Exit (holding): position value >= cost * 1.008 (TP +0.8%)
//   OR value <= cost * 0.992 (SL -0.8%) OR held >= 60 bars (time stop).
// SMA-N at bar i = mean of closes i-N+1..i, defined only when i >= N-1.
// Money/thresholds are BigInt integers; SMA means may be float.
// Deterministic: no network, no wall clock, no randomness.

import { runBars, type BuyInput, type SellInput } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const FAST = 30;
const SLOW = 120;
const DIP_BPS = 3; // 0.3% below SMA-30, in thousandths: close < SMA30 * 997 / 1000
const TP_NUM = 1008n;
const SL_NUM = 992n;
const DEN = 1000n;
const TIME_STOP_BARS = 60;
const MAX_SLIPPAGE_BPS = 100;
// Position value = qty * close / 10^7 (price scale 5, qty scale 8, quote scale 6).

const closes: number[] = [];
let entryBar = -1; // index (in closes) of the first bar with qty > 0 after flat

function sma(n: number): number | null {
  if (closes.length < n) return null;
  let sum = 0;
  for (let i = closes.length - n; i < closes.length; i++) sum += closes[i]!;
  return sum / n;
}

/** True when the position must be closed: TP, SL, or the time stop. */
function shouldExit(value: bigint, cost: bigint, held: number): boolean {
  const tp = value * DEN >= cost * TP_NUM;
  const sl = value * DEN <= cost * SL_NUM;
  return tp || sl || held >= TIME_STOP_BARS;
}

await runBars({
  onBatch(state) {
    if (state.warmingUp) return [];
    const close = state.close(SYMBOL);
    if (close === null) return [];
    closes.push(Number(close));
    const barIndex = closes.length - 1;

    const pos = state.positions.get(SYMBOL);
    const qty = pos?.qty ?? 0n;

    if (qty > 0n) {
      if (entryBar < 0) entryBar = barIndex;
      const cost = pos!.cost;
      const value = (qty * close) / 10_000_000n;
      const held = barIndex - entryBar + 1;
      if (shouldExit(value, cost, held)) {
        entryBar = -1;
        return [{ side: 'sell', symbol: SYMBOL, qty, max_slippage_bps: MAX_SLIPPAGE_BPS } satisfies SellInput];
      }
      return [];
    }

    entryBar = -1;
    const fast = sma(FAST);
    const slow = sma(SLOW);
    if (fast === null || slow === null) return [];
    if (fast <= slow) return [];
    // close < SMA-30 * (1 - 0.003), float comparison on the SMA mean.
    if (!(Number(close) < fast * (1 - DIP_BPS / 1000))) return [];
    if (state.cash <= 0n) return [];
    return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: state.cash, max_slippage_bps: MAX_SLIPPAGE_BPS } satisfies BuyInput];
  },
});
