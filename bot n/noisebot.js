/**
 * Bot N: intraday noise-band breakout on QQQ, PAPER. Live version of the
 * gap-adjusted variant in ../noise-band/noise-band.js (see ../noise-band-summary.md).
 *
 * Rules (same as the backtest):
 *  - sigma_m = mean over the last N full sessions of |close_m / open - 1| at minute m.
 *  - band: upper = max(open, prev close) * (1 + sigma), lower = min(open, prev close) * (1 - sigma).
 *  - every 30 min (10:00 .. 15:30 ET) on the just-closed 1m bar: SuperSmoother(8) close
 *    above the band = long, below = short, inside = flat.
 *  - exit when the side changes; enter only if the 30-min efficiency ratio >= its
 *    N-day mean at that minute. flatten.js closes whatever is left at 15:57/15:59.
 *  - full sessions only: on half days it does nothing (the backtest dropped them).
 *
 * pi-cron.sh runs this every 5 min 9:30-16:00 like stockbot.js. Off the 30-min marks it
 * only logs a heartbeat line, which watchdog.js and the dashboard read.
 *
 *   node noisebot.js --selftest   (no broker calls)
 */
import "dotenv/config";
import assert from "assert";
import { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync } from "fs";
import { getClock, getAccount, getPositions, getOrder, placeMarket, closePosition, recentBars, coid, isDuplicateOrder } from "./alpaca.js";
import { sendSms } from "./notify.js";

const TAG = process.env.BOT_NAME || "Bot N";
const SYMBOL = process.env.NB_SYMBOL || "QQQ";
const N = +(process.env.NB_LOOKBACK_DAYS || 14); // video never states it; backtest assumed 14
const SIZE = +(process.env.NB_SIZE || 1); // position notional as a fraction of equity (backtest: 1x)
const TRADELOG = process.env.STOCK_TRADELOG || "stock-trades.csv";

// ── maths, copied unchanged from ../noise-band/noise-band.js ──
function superSmoother(p, period = 8) {
  const a = Math.exp((-Math.SQRT2 * Math.PI) / period);
  const c2 = 2 * a * Math.cos((Math.SQRT2 * Math.PI) / period), c3 = -a * a, c1 = 1 - c2 - c3;
  const s = p.slice(0, 2);
  for (let i = 2; i < p.length; i++) s[i] = (c1 * (p[i] + p[i - 1])) / 2 + c2 * s[i - 1] + c3 * s[i - 2];
  return s;
}
function effRatio(p, i, n = 30) {
  if (i < n - 1) return null;
  const from = Math.max(i - n, 0);
  let path = 0;
  for (let k = from + 1; k <= i; k++) path += Math.abs(p[k] - p[k - 1]);
  return path ? Math.abs(p[i] - p[from]) / path : 0;
}

const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const etParts = (t) => Object.fromEntries(fmt.formatToParts(t).map((p) => [p.type, p.value]));
const etDate = (t) => { const x = etParts(t); return `${x.year}-${x.month}-${x.day}`; };
const etMin = (t) => { const x = etParts(t); return x.hour * 60 + +x.minute - 570; }; // minutes since 9:30

// 1m bars -> sessions {date, o[], c[]} (backtest's toDays). full=false keeps today's partial session.
function toDays(bars, full = true) {
  const days = new Map();
  for (const b of bars) {
    const m = etMin(b.time);
    if (m < 0 || m >= 390) continue;
    const d = etDate(b.time);
    if (!days.has(d)) days.set(d, []);
    days.get(d)[m] = b;
  }
  return [...days]
    .filter(([, a]) => a[0] && (!full || (a.length >= 385 && Object.keys(a).length >= 370)))
    .map(([date, a]) => {
      const o = [], c = [];
      for (let m = 0; m < (full ? 390 : a.length); m++) {
        c[m] = a[m]?.close ?? c[m - 1];
        o[m] = a[m]?.open ?? c[m - 1];
      }
      return { date, o, c };
    });
}

/**
 * The backtest's decision at bar m, gap-adjusted band, 30-min straightness gate.
 * past: last N full sessions (oldest first); today: {o, c} with at least m+1 bars.
 * Returns { side: 1|-1|0, enter: bool, ... } — side is where price is, enter is the ER gate.
 */
function decide(past, today, m) {
  const move = (d) => Math.abs(d.c[m] / d.o[0] - 1);
  const sig = past.reduce((a, d) => a + move(d), 0) / past.length;
  const erTyp = past.reduce((a, d) => a + effRatio(d.c, m, 30), 0) / past.length;
  const open = today.o[0], prev = past.at(-1).c.at(-1);
  const upper = Math.max(open, prev) * (1 + sig), lower = Math.min(open, prev) * (1 - sig);
  const c = today.c.slice(0, m + 1), px = superSmoother(c)[m], er = effRatio(c, m, 30);
  const side = px > upper ? 1 : px < lower ? -1 : 0;
  return { side, enter: side !== 0 && er >= erTyp, px, upper, lower, er, erTyp, sig };
}

// self-checks (also run on every start; cheap)
assert(superSmoother([5, 5, 5, 5]).every((x) => Math.abs(x - 5) < 1e-9));
assert.equal(effRatio([...Array(40).keys()], 35), 1);
{
  // 14 flat-ish past days that wiggle 0.1%, prev close 100. Today trends up 0.01/min from 100.
  const wig = (i) => 100 * (1 + 0.001 * Math.sin(i));
  const past = Array.from({ length: 14 }, () => ({ o: Array(390).fill(100), c: Array.from({ length: 390 }, (_, i) => wig(i)) }));
  past.at(-1).c[389] = 100;
  const up = { o: [100], c: Array.from({ length: 60 }, (_, i) => 100 + 0.01 * (i + 1)) };
  const r = decide(past, up, 59);
  assert.equal(r.side, 1); assert.equal(r.enter, true); // straight move out of a tight band
  const dn = { o: [100], c: up.c.map((x) => 200 - x) };
  assert.equal(decide(past, dn, 59).side, -1);
  const flat = { o: [100], c: Array(60).fill(100) };
  assert.equal(decide(past, flat, 59).side, 0);
  // gap up: open 101 vs prev 100 widens the band, so a drift to 100.9 is inside
  const gap = { o: [101], c: Array(60).fill(100.9) };
  assert.equal(decide(past, gap, 59).side, 0);
}
if (process.argv.includes("--selftest")) {
  console.log("selftest ok");
  process.exit(0);
}

// ── broker side ──
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = new Date();
const today = etDate(now);
const stamp = () => { const x = etParts(new Date()); return `[${today} ${x.hour}:${x.minute} ET]`; };
const log = (msg) => console.log(`${stamp()} ${TAG} ${msg}`);

function logTrade(cols) {
  if (!existsSync(TRADELOG)) writeFileSync(TRADELOG, "Date,Time(ET),Symbol,Side,Action,Qty,Price,Notional,Reason,OrderID\n");
  appendFileSync(TRADELOG, cols.join(",") + "\n");
}

async function waitFill(id, tries = 20, ms = 500) {
  let o;
  for (let i = 0; i < tries; i++) {
    o = await getOrder(id);
    if (["filled", "canceled", "rejected", "expired"].includes(o.status)) return o;
    await sleep(ms);
  }
  return o;
}

// Past N full sessions from SIP (free only when the window ended >=15 min ago,
// which prior days always have). Cached once per day: ~20 pages of 1000 bars.
async function pastSessions() {
  mkdirSync(".bar-cache", { recursive: true });
  const f = `.bar-cache/${SYMBOL}-past-${today}.json`;
  if (existsSync(f)) return JSON.parse(readFileSync(f, "utf8"));
  const end = new Date(Date.now() - 20 * 60000).toISOString();
  let start = new Date(Date.now() - (N * 2 + 10) * 86400000).toISOString();
  const bars = [];
  for (let guard = 0; guard < 100; guard++) {
    const page = await recentBars(SYMBOL, "1Min", start, { feed: "sip", endISO: end });
    bars.push(...page);
    if (page.length < 1000) break;
    start = new Date(page.at(-1).time + 60000).toISOString();
  }
  const days = toDays(bars).filter((d) => d.date < today).slice(-N);
  if (days.length < N) throw new Error(`only ${days.length} full past sessions, need ${N}`);
  writeFileSync(f, JSON.stringify(days));
  return days;
}

async function main() {
  const clock = await getClock();
  if (!clock.is_open) return log("market closed.");
  const positions = await getPositions();
  const p = positions.find((x) => x.symbol === SYMBOL);
  const pos = p ? Math.sign(+p.qty) : 0;
  const posTxt = p ? `${pos > 0 ? "long" : "short"} ${Math.abs(+p.qty)} ${SYMBOL} uP/L $${(+p.unrealized_pl).toFixed(2)}` : "flat";

  const M = etMin(now);
  const normalClose = etParts(new Date(clock.next_close)).hour === "16";
  // decide on the bar that just closed: m = M-1 with (m+1) % 30 == 0, 10:00..15:30
  if (!normalClose || M % 30 !== 0 || M < 30 || M > 360) return log(`${posTxt}${normalClose ? "" : " (half day: no trading)"}`);
  const m = M - 1;

  await sleep(15000); // let the just-closed minute bar publish
  const past = await pastSessions();
  // shortcut: today's bars are IEX (SIP is 15 min delayed on the free plan) while the band
  // history is SIP; QQQ prices match closely. Upgrade if a paid SIP feed is added.
  const td = toDays(await recentBars(SYMBOL, "1Min", new Date(Date.now() - 8 * 3600000).toISOString(), { feed: "iex" }), false)
    .find((d) => d.date === today);
  if (!td || td.c.length < m + 1) {
    // fail closed: no reliable view of today = no new risk; any position stays for the next check or flatten.
    return log(`${posTxt} | today's bars incomplete (${td ? td.c.length : 0}/${m + 1}) — skipping this check`);
  }
  const d = decide(past, td, m);
  log(`${posTxt} | px ${d.px.toFixed(2)} band ${d.lower.toFixed(2)}–${d.upper.toFixed(2)} ER ${d.er.toFixed(2)}/${d.erTyp.toFixed(2)} -> side ${d.side}${d.enter ? " (gate ok)" : ""}`);

  let flatNow = !pos;
  if (pos && d.side !== pos) {
    const o = await closePosition(SYMBOL);
    const f = o?.id ? await waitFill(o.id) : null;
    if (f?.status !== "filled") {
      log(`close of ${SYMBOL} not confirmed (${f?.status}) — no new entry this check`);
      await sendSms(`${TAG}: close of ${SYMBOL} not confirmed (${f?.status}). Check the broker.`);
      return;
    }
    const x = etParts(new Date());
    logTrade([today, `${x.hour}:${x.minute}`, SYMBOL, pos > 0 ? "long" : "short", "EXIT", Math.abs(+f.filled_qty), (+f.filled_avg_price).toFixed(2), "", "back inside band", f.id]);
    await sendSms(`${TAG}: EXIT ${SYMBOL} @ $${(+f.filled_avg_price).toFixed(2)} (back inside band) | was ${posTxt}`);
    flatNow = true;
  }
  if (!flatNow || !d.enter) return;

  const equity = +(await getAccount()).equity;
  const qty = Math.floor((equity * SIZE) / td.c[m]);
  if (!(qty > 0)) return log(`bad size (equity ${equity}, qty ${qty}) — not entering`); // fail closed on sizing
  const side = d.side > 0 ? "buy" : "sell";
  let o;
  try {
    o = await placeMarket({ symbol: SYMBOL, qty, side, clientOrderId: coid("nb", today, M, side) });
  } catch (e) {
    if (isDuplicateOrder(e)) return log(`duplicate entry id — another instance already placed it`);
    throw e;
  }
  const f = await waitFill(o.id);
  const x = etParts(new Date());
  const px = +f.filled_avg_price;
  if (f.status !== "filled") log(`entry ${o.id} status ${f.status}`);
  else logTrade([today, `${x.hour}:${x.minute}`, SYMBOL, d.side > 0 ? "long" : "short", "ENTRY", +f.filled_qty, px.toFixed(2), (px * f.filled_qty).toFixed(2), `noise band ${d.lower.toFixed(2)}-${d.upper.toFixed(2)}`, f.id]);
  log(`ENTRY ${side} ${qty} ${SYMBOL} -> ${f.status}${px ? ` @ ${px.toFixed(2)}` : ""}`);
  await sendSms(`${TAG}: ${d.side > 0 ? "LONG" : "SHORT"} ${qty} ${SYMBOL}${px ? ` @ $${px.toFixed(2)}` : ""} (${f.status})`);
}

main().catch(async (e) => {
  log(`error: ${e.message}`);
  await sendSms(`${TAG} error: ${e.message}`).catch(() => {});
  process.exitCode = 1;
});
