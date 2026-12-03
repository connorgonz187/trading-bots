// ORB entry-time analysis (local, read-only). Uses cached broker fills only; no Alpaca calls.
// Run from repo root: node "reports/orb-entry-time-2026-12-02.mjs"
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { roundTrips, etParts, tripStats } from "../dashboard/fills.js";

const CACHE = fileURLToPath(new URL("../dashboard/.cache", import.meta.url));
const pad = (n) => String(n).padStart(2, "0");
const load = (bot) => JSON.parse(readFileSync(`${CACHE}/activities-bot-${bot}.json`, "utf8")).activities;
const eraOf = (d) => (d < "2026-11-23" ? "A pre-11-23 (B long+short)" : d < "2026-12-01" ? "B 11-23..11-30 (short-only)" : "12-01+ (repaired program)");
const bucketOf = (m) => {
  if (m < 570) return "pre-open";
  const s = 570 + 30 * Math.floor((m - 570) / 30);
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

function trips(bot) {
  const acts = load(bot);
  const rt = roundTrips(acts);
  const t = rt.trips.map((x) => {
    const o = etParts(x.openTime), c = etParts(x.closeTime);
    return {
      ...x,
      oDate: o.date, oMin: o.minutes, eBucket: bucketOf(o.minutes),
      cMin: c.minutes, xBucket: bucketOf(c.minutes),
      hold: (Date.parse(x.closeTime) - Date.parse(x.openTime)) / 60000,
      era: eraOf(o.date),
    };
  });
  return { t, acts, open: rt.open.length, skipped: rt.skipped.n };
}

const fmt = (v, d = 2) => (v === null || v === undefined || Number.isNaN(v) ? "n/a" : v.toFixed(d));
function group(list, keyFn) {
  const m = new Map();
  for (const x of list) {
    const k = keyFn(x);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  return [...m.keys()].sort().map((k) => {
    const g = m.get(k);
    const s = tripStats(g);
    const holds = g.map((x) => x.hold).sort((a, b) => a - b);
    const mid = holds.length >> 1;
    // standard median: average of the two middle values when n is even
    const medHold = holds.length % 2 ? holds[mid] : (holds[mid - 1] + holds[mid]) / 2;
    return { k, n: s.trades, net: s.net, win: s.winRate, pf: s.pf, avg: s.trades ? s.net / s.trades : 0, medHold };
  });
}
function table(title, rows, keyLabel) {
  console.log(`\n## ${title}`);
  console.log(`${keyLabel.padEnd(30)} n     net        win%   PF     avg/trade  median hold (min)`);
  for (const r of rows) {
    console.log(`${String(r.k).padEnd(30)} ${String(r.n).padStart(4)} ${fmt(r.net).padStart(10)} ${fmt(r.win, 1).padStart(7)} ${fmt(r.pf).padStart(6)} ${fmt(r.avg).padStart(10)}  ${fmt(r.medHold, 0)}`);
  }
  const sumN = rows.reduce((s, r) => s + r.n, 0);
  const sumNet = rows.reduce((s, r) => s + r.net, 0);
  console.log(`${"SUM of rows".padEnd(30)} ${String(sumN).padStart(4)} ${fmt(sumNet).padStart(10)}`);
  return { sumN, sumNet };
}
function totals(label, list) {
  const s = tripStats(list);
  console.log(`${label}: n=${s.trades} wins=${s.wins} losses=${s.losses} net=${fmt(s.net)} win%=${fmt(s.winRate, 1)} PF=${fmt(s.pf)} maxDD=${fmt(s.maxDD)} first=${s.first} last=${s.last}`);
  return s;
}
function cf(label, list, keep) {
  const g = list.filter(keep);
  const s = tripStats(g);
  console.log(`${label.padEnd(60)} n=${String(s.trades).padStart(4)}  net=${fmt(s.net).padStart(10)}  PF=${fmt(s.pf)}  avg=${fmt(s.trades ? s.net / s.trades : 0)}`);
}

// ── Bot B, C (all history), F (account from 2026-11-23 only; earlier = Bot E) ──
const B = trips("b");
const C = trips("c");
const Fall = trips("f");
const F = Fall.t.filter((x) => x.oDate >= "2026-11-23");
const E = Fall.t.filter((x) => x.oDate < "2026-11-23");

console.log("# Totals (roundTrips cash-flow P&L; FEE rows are NOT in trip P&L)");
for (const [name, bot] of [["B", B], ["C", C], ["F (opened >=11-23)", { t: F }], ["E (opened <11-23, same F account)", { t: E }]]) {
  totals(name, bot.t);
}
for (const bot of ["b", "c", "f"]) {
  const r = roundTrips(load(bot));
  const fees = load(bot).filter((a) => a.activity_type === "FEE").reduce((s, a) => s + Number(a.net_amount || 0), 0);
  console.log(`bot ${bot}: open-at-end positions=${r.open.length} skipped bad fills=${r.skipped.n} FEE rows total=${fees.toFixed(2)} (not in trip P&L)`);
}

for (const [name, list] of [["B", B.t], ["C", C.t], ["F (>=11-23)", F], ["E (<11-23)", E]]) {
  const e = table(`${name}: by ENTRY bucket (ET)`, group(list, (x) => x.eBucket), "entry bucket");
  console.log(`check ${name} entry: sum=${fmt(e.sumNet)} total=${fmt(tripStats(list).net)} n=${e.sumN}/${list.length}`);
  const x = table(`${name}: by EXIT bucket (ET)`, group(list, (t) => t.xBucket), "exit bucket");
  console.log(`check ${name} exit: sum=${fmt(x.sumNet)} total=${fmt(tripStats(list).net)} n=${x.sumN}/${list.length}`);
}

// ── Bot B by side x entry bucket ──
table("B: side x ENTRY bucket", group(B.t, (x) => `${x.side} ${x.eBucket}`), "side entry-bucket");
table("B: by side", group(B.t, (x) => x.side), "side");

// ── Bot B by era x entry bucket ──
table("B: era x ENTRY bucket", group(B.t, (x) => `${x.era} | ${x.eBucket}`), "era | entry bucket");
table("B: by era", group(B.t, (x) => x.era), "era");

// ── Bot B holding pattern ──
const held = (x) => x.cMin >= 930 ? "exit>=15:30 (held to close)" : "exit<15:30 (stopped/intraday)";
table("B: holding pattern x ENTRY bucket", group(B.t, (x) => `${held(x)} | entry ${x.eBucket}`), "holding | entry");
table("B: holding pattern", group(B.t, (x) => held(x)), "holding");

// ── Counterfactuals (in-sample hindsight, ignores interaction effects) ──
console.log("\n## B counterfactuals (in-sample hindsight: subtract existing trades; no interaction effects)");
cf("baseline: all B trips", B.t, () => true);
cf("entry >= 12:00 (literal request)", B.t, (x) => x.oMin >= 720);
cf("entry >= 11:00", B.t, (x) => x.oMin >= 660);
cf("entry >= 10:30 (skip before 10:30)", B.t, (x) => x.oMin >= 630);
cf("skip 10:00-10:30 only", B.t, (x) => !(x.oMin >= 600 && x.oMin < 630));
cf("longs only from 10:30 (drop longs before 10:30)", B.t, (x) => !(x.side === "long" && x.oMin < 630));
cf("shorts only (drop all longs)", B.t, (x) => x.side === "short");
cf("shorts only, entry >= 10:30", B.t, (x) => x.side === "short" && x.oMin >= 630);

console.log("\n## B trips with ENTRY >= 12:00 (the 'from 12:00' set)");
for (const x of B.t.filter((x) => x.oMin >= 720)) {
  console.log(`  ${x.symbol} ${x.side} open ${x.openTime} close ${x.closeTime} pnl ${fmt(x.pnl)} era ${x.era}`);
}

// Same counterfactual on C for comparison (pooled eras)
console.log("\n## C counterfactuals (pooled eras, same hindsight caveat)");
cf("C baseline", C.t, () => true);
cf("C entry >= 10:30", C.t, (x) => x.oMin >= 630);
cf("C skip 10:00-10:30 only", C.t, (x) => !(x.oMin >= 600 && x.oMin < 630));
