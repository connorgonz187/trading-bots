/**
 * One-off flatten — close every open position for THIS account, cancelling each
 * symbol's resting orders just before that symbol is closed, using the same
 * held_for_orders-safe sequence as stockbot.js's EOD flatten (cancel -> wait for
 * cancels to settle -> close with retry).
 *
 * Use it to clear positions stranded by a prior failed flatten. Run it when the
 * market is open (paper market orders only fill during RTH):
 *
 *   cd "bot a"; node flatten.js
 *
 * Paper account only (APCA_BASE_URL is the paper endpoint) — cannot touch real money.
 */
import "dotenv/config";
import { existsSync, writeFileSync, appendFileSync } from "fs";
import {
  getClock,
  getPositions,
  getOrders,
  getOrder,
  cancelOrder,
  closePosition,
} from "./alpaca.js";
import { sendSms } from "./notify.js";

const TAG = process.env.BOT_NAME || "bot";
const TRADELOG = process.env.STOCK_TRADELOG || "stock-trades.csv";

// --near-close: act only if the market is open AND the real close (from
// /v2/clock) is at most 15 minutes away. pi-cron.sh runs this backup at
// 12:57/12:59 as well as 15:57/15:59 so early-close days are covered
// (2026-11-27 closed at 13:00; the 15:57 run found the market shut and C/F
// carried NVDA/RIG shorts over a weekend). On a normal day the 12:57 run exits.
const NEAR_CLOSE = process.argv.includes("--near-close");
const NEAR_CLOSE_MIN = 15;

// Same tradelog format stockbot.js uses, so manual cleanups are auditable in the
// CSV instead of vanishing (a position cleared here on a later day is never seen
// by stockbot's exit-detection, which only reconciles same-day state).
function logTrade(cols) {
  if (!existsSync(TRADELOG))
    writeFileSync(TRADELOG, "Date,Time(ET),Symbol,Side,Action,Qty,Price,Notional,Reason,OrderID\n");
  appendFileSync(TRADELOG, cols.join(",") + "\n");
}

const etFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hourCycle: "h23",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});
function etNow() {
  const p = {};
  for (const x of etFmt.formatToParts(new Date())) p[x.type] = x.value;
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

async function waitFill(id, tries = 6, ms = 600) {
  let o;
  for (let i = 0; i < tries; i++) {
    o = await getOrder(id);
    if (o.status === "filled") return o;
    if (["canceled", "rejected", "expired"].includes(o.status)) return o;
    await new Promise((r) => setTimeout(r, ms));
  }
  return o;
}

// 2026-12-01: scoped to the symbols being closed (see reports/ORB win rate and
// loss control.md). Waiting on the whole account would block on other symbols'
// stops, which this run is deliberately not touching until their turn.
async function waitOrdersCleared(symbols = null, tries = 10, ms = 500) {
  const q = Array.isArray(symbols) && symbols.length
    ? `?status=open&symbols=${symbols.map(encodeURIComponent).join(",")}`
    : "?status=open";
  for (let i = 0; i < tries; i++) {
    const open = await getOrders(q).catch(() => null);
    if (Array.isArray(open) && open.length === 0) return true;
    await new Promise((r) => setTimeout(r, ms));
  }
  return false;
}

// 2026-12-01: cancel one symbol's resting orders (stops/targets) right before
// closing that symbol, instead of cancelling the whole account up front. See
// reports/ORB win rate and loss control.md: a failed close must not leave every
// remaining position without its stop.
async function cancelSymbolOrders(symbol) {
  const open = await getOrders(`?status=open&symbols=${encodeURIComponent(symbol)}`).catch((e) => {
    console.log(`  ${symbol}: open-order lookup failed: ${e.message}`);
    return null;
  });
  if (!Array.isArray(open)) return;
  for (const o of open) {
    await cancelOrder(o.id).catch((e) => {
      console.log(`  ${symbol}: cancel ${String(o.id).slice(0, 8)} failed: ${e.message}`);
    });
  }
}

// Close one position and wait for the fill. Two fixes (2026-11-30):
//  - a close order that is still working (new/accepted/pending_new/partial)
//    is WAITED ON, not re-submitted;
//  - on a 403 / held_for_orders we cancel only THIS symbol's other open
//    orders, never our own pending close and never other symbols' protection.
//    The old cancelAllOrders() here is the leading suspect for the 11-30 09:30
//    stranded sweep, where both close orders ended "canceled".
async function closePositionConfirmed(symbol, tries = 4, ms = 700) {
  let pending = null;
  for (let i = 0; i < tries; i++) {
    try {
      if (!pending) {
        const order = await closePosition(symbol);
        pending = order && order.id ? order.id : null;
      }
      if (pending) {
        const o = await waitFill(pending).catch((e) => {
          console.log(`  ${symbol}: close order ${pending.slice(0, 8)} lookup failed: ${e.message}`);
          return null;
        });
        if (o && o.status === "filled") return o;
        if (o && ["canceled", "rejected", "expired"].includes(o.status)) {
          console.log(`  ${symbol}: close order ${pending.slice(0, 8)} ended ${o.status} — will re-submit.`);
          pending = null;
        } else {
          console.log(`  ${symbol}: close order ${pending.slice(0, 8)} still ${o ? o.status : "unknown"} — waiting, not re-submitting.`);
        }
      }
    } catch (e) {
      if (!/40310000|held_for_orders|\b403\b/.test(e.message)) throw e;
      console.log(`  ${symbol}: close refused (${e.message}) — cancelling this symbol's other open orders.`);
      const open = await getOrders(`?status=open&symbols=${encodeURIComponent(symbol)}`).catch(() => []);
      for (const o of Array.isArray(open) ? open : []) {
        if (o.id !== pending) await cancelOrder(o.id).catch(() => {});
      }
    }
    await new Promise((r) => setTimeout(r, ms));
  }
  return null;
}

async function main() {
  const clock = await getClock();
  if (!clock.is_open) {
    console.log(`[${TAG}] market CLOSED (next open ${clock.next_open}). Market orders won't fill now — run this during regular hours.`);
    return;
  }
  if (NEAR_CLOSE) {
    const minsLeft = (Date.parse(clock.next_close) - Date.now()) / 60000;
    if (!(minsLeft <= NEAR_CLOSE_MIN)) {
      console.log(`[${TAG}] --near-close: next close ${clock.next_close} is ${Number.isFinite(minsLeft) ? Math.round(minsLeft) + " min" : "unknown"} away — not flattening.`);
      return;
    }
  }
  const positions = await getPositions();
  if (!positions.length) {
    console.log(`[${TAG}] no open positions — nothing to flatten.`);
    return;
  }
  console.log(`[${TAG}] flattening ${positions.length}: ${positions.map((p) => `${p.symbol}(${p.qty})`).join(", ")}`);

  // 2026-12-01: one symbol at a time (see reports/ORB win rate and loss control.md).
  // A failed close strips the stop legs of at most that one symbol; the others
  // keep their stops until their own turn.
  const failed = [];
  for (const p of positions) {
    try {
      await cancelSymbolOrders(p.symbol);
      await waitOrdersCleared([p.symbol]);
      const filled = await closePositionConfirmed(p.symbol);
      if (!filled || filled.status !== "filled") {
        console.log(`  ${p.symbol}: close not confirmed (status ${filled ? filled.status : "no-order"}) — retry.`);
        failed.push(p.symbol);
        continue;
      }
      const px = +filled.filled_avg_price || Number(p.current_price);
      const pnl = Number(p.unrealized_pl || 0);
      const side = Number(p.qty) < 0 ? "short" : "long";
      const qty = Math.abs(Math.floor(+filled.filled_qty)) || Math.abs(Number(p.qty));
      const t = etNow();
      logTrade([t.date, t.time, p.symbol, side, "EXIT", qty, px.toFixed(2), "", "manual-flatten", ""]);
      console.log(`  flattened ${p.symbol} ${filled.filled_qty}sh @ ${px.toFixed(2)} | uP/L was $${pnl.toFixed(2)}`);
      await sendSms(`FLATTEN ${p.symbol} @ $${px.toFixed(2)} (one-off cleanup)`);
    } catch (e) {
      console.log(`  ${p.symbol} flatten failed: ${e.message}`);
      failed.push(p.symbol);
    }
  }
  const left = await getPositions();
  console.log(left.length ? `[${TAG}] still open: ${left.map((p) => p.symbol).join(", ")}` : `[${TAG}] all flat ✅`);
  // 2026-12-01: exit non-zero and alert when anything is still open, so a partial
  // flatten is never silent (see reports/ORB win rate and loss control.md).
  if (left.length || failed.length) {
    await sendSms(`FLATTEN FAILED (${TAG}) — still open: ${(left.length ? left.map((p) => p.symbol) : failed).join(", ")}. Check the broker now.`);
    process.exitCode = 2;
  }
}

main().catch((e) => {
  console.error("flatten error:", e.message);
  process.exitCode = 1;
});
