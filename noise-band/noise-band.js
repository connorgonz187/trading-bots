// Intraday noise-band breakout (TikTok @sycos1s) on 1-min RTH bars.  node noise-band.js [SYMBOL=QQQ]
import assert from "assert";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { fetchStockBars } from "./alpaca-data.js";

const N = 14;        // lookback days for sigma and typical ER (video never states it)
const COST = 0.00005; // per side: ~NQ 1 tick slippage + commission, rounded up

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
assert(superSmoother([5, 5, 5, 5]).every((x) => Math.abs(x - 5) < 1e-9));
assert.equal(effRatio([...Array(40).keys()], 35), 1);

const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
function toDays(bars) {
  const days = new Map();
  for (const b of bars) {
    const x = Object.fromEntries(fmt.formatToParts(b.time).map((p) => [p.type, p.value]));
    const m = x.hour * 60 + +x.minute - 570; // minutes since 9:30
    if (m < 0 || m >= 390) continue;
    const d = `${x.year}-${x.month}-${x.day}`;
    if (!days.has(d)) days.set(d, []);
    days.get(d)[m] = b;
  }
  // full sessions only (drops half days); forward-fill rare missing minutes
  return [...days].filter(([, a]) => a.length >= 385 && a[0] && Object.keys(a).length >= 370).map(([date, a]) => {
    const o = [], c = [];
    for (let m = 0; m < 390; m++) {
      c[m] = a[m]?.close ?? c[m - 1];
      o[m] = a[m]?.open ?? c[m - 1];
    }
    return { date, o, c };
  });
}

// resample 1-min sessions to tf-minute bars; straightness always spans 30 minutes
function atTf(days1m, tf) {
  return days1m.map(({ date, o: o1, c: c1 }) => {
    const o = [], c = [];
    for (let k = 0; k < 390 / tf; k++) { o[k] = o1[k * tf]; c[k] = c1[k * tf + tf - 1]; }
    const er = c.map((_, i) => effRatio(c, i, 30 / tf));
    return { date, o, c, er, s: superSmoother(c), move: c.map((x) => Math.abs(x / o[0] - 1)) };
  });
}

function run(days, { every = 30, gate = true, smooth = true, gap = false, cost = COST }) {
  const trades = [], daily = [];
  for (let t = N; t < days.length; t++) {
    const d = days[t], n = d.c.length, tf = 390 / n, step = Math.max(every / tf, 1), past = days.slice(t - N, t), open = d.o[0], prev = days[t - 1].c.at(-1);
    const refUp = gap ? Math.max(open, prev) : open, refDn = gap ? Math.min(open, prev) : open;
    let pos = null, pnl = 0;
    const close = (px, m) => {
      const ret = pos.side * (px / pos.px - 1) - 2 * cost;
      trades.push({ date: d.date, side: pos.side, ret, in: pos.m, out: m });
      pnl += ret; pos = null;
    };
    // decide on the close of bar m, fill at the next bar's open
    for (let m = Math.ceil(30 / tf) - 1; m < n - 1; m++) {
      if ((m + 1) % step) continue;
      const sig = past.reduce((a, p) => a + p.move[m], 0) / N;
      const px = smooth ? d.s[m] : d.c[m];
      const side = px > refUp * (1 + sig) ? 1 : px < refDn * (1 - sig) ? -1 : 0;
      if (pos && side !== pos.side) close(d.o[m + 1], (m + 1) * tf);
      if (!pos && side && (!gate || d.er[m] >= past.reduce((a, p) => a + p.er[m], 0) / N))
        pos = { side, px: d.o[m + 1], m: (m + 1) * tf };
    }
    if (pos) close(d.c.at(-1), 389);
    daily.push({ date: d.date, pnl });
  }
  return { trades, daily };
}

function stats({ trades, daily }, keep = () => true) {
  const t = trades.filter(keep), d = daily.filter(keep).map((x) => x.pnl);
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const mean = sum(d) / d.length, sd = Math.sqrt(sum(d.map((x) => (x - mean) ** 2)) / (d.length - 1));
  let eq = 0, peak = 0, dd = 0;
  for (const x of d) { eq += x; peak = Math.max(peak, eq); dd = Math.min(dd, eq - peak); }
  const win = sum(t.filter((x) => x.ret > 0).map((x) => x.ret)), loss = -sum(t.filter((x) => x.ret <= 0).map((x) => x.ret));
  return {
    trades: t.length,
    "win%": +((100 * t.filter((x) => x.ret > 0).length) / t.length).toFixed(1),
    "avg bps": +((1e4 * sum(t.map((x) => x.ret))) / t.length).toFixed(2),
    PF: +(win / loss).toFixed(2),
    "total%": +(100 * sum(d)).toFixed(1),
    "maxDD%": +(100 * dd).toFixed(1),
    sharpe: +((mean / sd) * Math.sqrt(252)).toFixed(2),
  };
}

const symbol = process.argv[2] || "QQQ";
const cache = `data/${symbol}-1m.json`;
const bars = existsSync(cache) ? JSON.parse(readFileSync(cache, "utf8")) : await fetchStockBars(symbol, "1m", 3900);
if (!existsSync(cache)) writeFileSync(cache, JSON.stringify(bars));
const days1m = toDays(bars), days = atTf(days1m, 1);
console.log(`${symbol}: ${days.length} sessions ${days[0].date} → ${days.at(-1).date}, N=${N}, cost ${COST * 1e4}bp/side`);

const variants = {
  "video (30m checks)": {},
  "gap-adjusted band": { gap: true },
  "no straightness gate": { gate: false },
  "no smoother": { smooth: false },
  "check every minute": { every: 1 },
  "video, zero cost": { cost: 0 },
};
console.table(Object.fromEntries(Object.entries(variants).map(([k, v]) => [k, stats(run(days, v))])));

const base = run(days, {});
console.log("video rules by year / side");
const rows = {};
for (const y of [...new Set(base.daily.map((x) => x.date.slice(0, 4)))]) rows[y] = stats(base, (x) => x.date.startsWith(y));
rows["long only (all)"] = stats({ trades: base.trades.filter((x) => x.side === 1), daily: base.daily.map((d) => ({ date: d.date, pnl: base.trades.filter((x) => x.side === 1 && x.date === d.date).reduce((a, x) => a + x.ret, 0) })) });
rows["short only (all)"] = stats({ trades: base.trades.filter((x) => x.side === -1), daily: base.daily.map((d) => ({ date: d.date, pnl: base.trades.filter((x) => x.side === -1 && x.date === d.date).reduce((a, x) => a + x.ret, 0) })) });
console.table(rows);

const grid = {};
for (const tf of [1, 2, 3, 5, 15]) {
  const ds = atTf(days1m, tf);
  for (const [label, opt] of [["30m checks", {}], ["check every bar", { every: tf }]]) {
    const r = run(ds, opt), recent = stats(r, (x) => x.date >= "2024");
    grid[`${tf}m, ${label}`] = { ...stats(r), "sharpe 2024+": recent.sharpe, "zero-cost sharpe": stats(run(ds, { ...opt, cost: 0 })).sharpe };
  }
}
console.log("bar timeframes");
console.table(grid);

const bh = days.slice(N).map((d, i) => d.c[389] / days[N + i - 1].c[389] - 1);
console.log(`buy & hold total (sum of daily): ${(100 * bh.reduce((a, b) => a + b, 0)).toFixed(0)}%`);
const hm = (m) => `${Math.floor((m + 570) / 60)}:${String((m + 570) % 60).padStart(2, "0")}`;
console.log("video's example days (to check the reconstruction):");
for (const md of ["09-21", "11-04", "11-05", "09-28"])
  console.log(md, base.trades.filter((x) => x.date === `2026-${md}`).map((x) => `${x.side > 0 ? "BUY" : "SELL"} ${hm(x.in)}→${hm(x.out)} ${(100 * x.ret).toFixed(2)}%`).join(" | ") || "no trade");
