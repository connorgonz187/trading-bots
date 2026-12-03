/**
 * Offline self-test for dashboard/fills.js. Synthetic data only; the loader
 * test uses a local 127.0.0.1 stub server, never Alpaca.
 *   node dashboard/fills.selftest.js
 */
import assert from "node:assert/strict";
import http from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { etParts, weekOf, loadActivities, roundTrips, otherCash, surface, tripStats, dailyCum } from "./fills.js";

const fill = (id, symbol, side, qty, price, t, extra = {}) => ({
  id, activity_type: "FILL", symbol, side, qty: String(qty), price: String(price), transaction_time: t, ...extra,
});
const corp = (id, type, symbol, qty, t, net = "0") => ({ id, activity_type: type, symbol, qty, net_amount: net, transaction_time: t });
const trip = (pnl, closeTime, openTime = "2026-06-08T14:00:00Z") => ({ pnl, openTime, closeTime });

// ET clock (June = EDT, December = EST) and week math
assert.deepEqual(etParts("2026-06-08T13:30:00Z"), { date: "2026-06-08", minutes: 570 });
assert.deepEqual(etParts("2026-12-01T14:30:00Z"), { date: "2026-12-01", minutes: 570 });
assert.equal(weekOf("2026-06-10"), "2026-06-08");
assert.equal(weekOf("2026-06-07"), "2026-06-01"); // Sunday belongs to the week before
assert.equal(weekOf("2026-12-01"), "2026-11-30");

// Simple long and simple short
let rt = roundTrips([
  fill("1", "LG", "buy", 10, 10, "2026-06-08T14:00:00Z"),
  fill("2", "LG", "sell", 10, 12, "2026-06-08T15:00:00Z"),
  fill("3", "SH", "sell_short", 5, 20, "2026-06-08T14:00:00Z"),
  fill("4", "SH", "buy", 5, 18, "2026-06-08T15:00:00Z"),
]);
assert.deepEqual(rt.trips.map((t) => [t.symbol, t.side, t.pnl]), [["LG", "long", 20], ["SH", "short", 10]]);
assert.deepEqual(rt.open, []);

// Partial fills: qty is per slice; the misleading cum_qty/leftover_qty must be ignored
const pe = (id, side, qty, price, t) => fill(id, "PA", side, qty, price, t, { cum_qty: "999", leftover_qty: "999" });
rt = roundTrips([
  pe("5", "buy", 4, 10, "2026-06-08T14:00:00Z"),
  pe("6", "buy", 3, 11, "2026-06-08T14:01:00Z"),
  pe("7", "buy", 3, 12, "2026-06-08T14:02:00Z"),
  pe("8", "sell", 6, 13, "2026-06-08T15:00:00Z"),
  pe("9", "sell", 4, 14, "2026-06-08T15:01:00Z"),
]);
assert.equal(rt.trips.length, 1);
assert.equal(rt.trips[0].pnl, 25); // -109 + 134
assert.equal(rt.trips[0].fills, 5);
assert.equal(rt.trips[0].maxQty, 10);

// Reversal in one fill: long 10, sell 15 closes the long and opens a 5-share short
rt = roundTrips([
  fill("r1", "RV", "buy", 10, 10, "2026-06-08T14:00:00Z"),
  fill("r2", "RV", "sell", 15, 12, "2026-06-08T15:00:00Z"),
  fill("r3", "RV", "buy", 5, 11, "2026-06-08T16:00:00Z"),
]);
assert.deepEqual(rt.trips.map((t) => [t.side, t.pnl]), [["long", 20], ["short", 5]]);

// Order ids: each trip carries the order that opened it and the order that closed it
rt = roundTrips([
  fill("oi1", "OI", "buy", 10, 10, "2026-06-08T14:00:00Z", { order_id: "A" }),
  fill("oi2", "OI", "sell", 4, 11, "2026-06-08T14:30:00Z", { order_id: "B" }),
  fill("oi3", "OI", "sell", 6, 12, "2026-06-08T15:00:00Z", { order_id: "C" }),
  fill("oi4", "RX", "buy", 2, 10, "2026-06-08T16:00:00Z", { order_id: "D" }),
  fill("oi5", "RX", "sell", 5, 11, "2026-06-08T16:30:00Z", { order_id: "E" }), // closes long, opens short
  fill("oi6", "RX", "buy", 3, 9, "2026-06-08T17:00:00Z", { order_id: "F" }),
]);
assert.deepEqual(rt.trips.map((t) => [t.symbol, t.openOrderId, t.closeOrderId]), [["OI", "A", "C"], ["RX", "D", "E"], ["RX", "E", "F"]]);

// Overnight: opened Fri 06-05, closed Tue 06-09 10:05 ET (bucket 10:00, week of 06-08)
rt = roundTrips([
  fill("n1", "ON", "buy", 10, 10, "2026-06-05T19:00:00Z"),
  fill("n2", "ON", "sell", 10, 11, "2026-06-09T14:05:00Z"),
]);
assert.equal(rt.trips[0].openTime, "2026-06-05T19:00:00Z");
const overnight = surface(rt.trips);
assert.deepEqual(overnight.weeks, ["2026-06-08"]);
assert.equal(overnight.cells[0][1].n, 1);
assert.equal(overnight.buckets[1], "10:00");

// 1:10 reverse split mid-episode: buy 100 @ 2, SSP -90, sell 10 @ 21 → +10
rt = roundTrips([
  fill("s1", "RS", "buy", 100, 2, "2026-06-08T14:00:00Z"),
  corp("s2", "SSP", "RS", "-90", "2026-06-08T14:30:00Z"),
  fill("s3", "RS", "sell", 10, 21, "2026-06-08T15:00:00Z"),
]);
assert.equal(rt.trips.length, 1);
assert.equal(rt.trips[0].pnl, 10);
assert.equal(rt.trips[0].corpAction, true);
assert.equal(rt.trips[0].maxQty, 100);

// Episode still open at the end
rt = roundTrips([fill("o1", "OP", "buy", 3, 5, "2026-06-08T14:00:00Z")]);
assert.deepEqual(rt.trips, []);
assert.deepEqual(rt.open, [{ symbol: "OP", side: "long", pos: 3, cash: -15, openTime: "2026-06-08T14:00:00Z", corpAction: false }]);

// Bad rows: counted in skipped, never touch an episode (BP stays open, GP still closes)
const bad = roundTrips([
  fill("b1", "BP", "buy", 10, 10, "2026-06-08T14:00:00Z"),
  { ...fill("b2", "BP", "sell", 10, 12, "2026-06-08T14:30:00Z"), price: undefined },
  fill("b3", "GP", "buy", 2, 5, "2026-06-08T14:00:00Z"),
  fill("b4", "GP", "buy_to_cover", 2, 6, "2026-06-08T14:30:00Z"),
  fill("b5", "GP", "sell", 2, 6, "2026-06-08T15:00:00Z"),
]);
assert.equal(bad.skipped.n, 2);
assert.equal(bad.skipped.byReason.badQtyOrPrice, 1);
assert.equal(bad.skipped.byReason.badSide, 1);
assert.deepEqual(bad.trips.map((t) => [t.symbol, t.pnl]), [["GP", 2]]);
assert.deepEqual(bad.open.map((o) => [o.symbol, o.pos]), [["BP", 10]]);
assert.ok(Number.isFinite(tripStats(bad.trips).net));

// Bucket edges, June (EDT): 09:30 → 0, 15:59 → 12, 16:00 and 09:29 outside RTH
const jun = surface([
  trip(1, "2026-06-08T13:30:00Z"),
  trip(2, "2026-06-08T19:59:00Z"),
  trip(4, "2026-06-08T20:00:00Z"),
  trip(8, "2026-06-08T13:29:00Z"),
]);
assert.equal(jun.buckets[0], "09:30");
assert.equal(jun.buckets[12], "15:30");
assert.equal(jun.cells[0][0].pnl, 1);
assert.equal(jun.cells[0][12].pnl, 2);
assert.equal(jun.cells[0][1], null);
assert.deepEqual(jun.outsideRth, { n: 2, pnl: 12 });

// Bucket edges, December (EST)
const dec = surface([
  trip(1, "2026-12-01T14:30:00Z"), // 09:30 EST
  trip(2, "2026-12-01T20:59:00Z"), // 15:59 EST
  trip(4, "2026-12-01T21:00:00Z"), // 16:00 EST
]);
assert.deepEqual(dec.weeks, ["2026-11-30"]);
assert.equal(dec.cells[0][0].pnl, 1);
assert.equal(dec.cells[0][12].pnl, 2);
assert.deepEqual(dec.outsideRth, { n: 1, pnl: 4 });

// Empty cell before the first trade is null; a later empty week carries cum with n 0
const sf = surface([trip(5, "2026-06-01T13:30:00Z"), trip(3, "2026-06-08T14:30:00Z")]);
assert.deepEqual(sf.weeks, ["2026-06-01", "2026-06-08"]);
assert.equal(sf.cells[0][1], null);
assert.equal(sf.cells[1][1], null);
assert.deepEqual(sf.cells[1][0], { pnl: 0, n: 0, cum: 5 });
assert.deepEqual(sf.cells[1][2], { pnl: 3, n: 1, cum: 3 });

// tripStats on a known sequence (given out of order; sorted by closeTime inside)
const ts = tripStats([
  trip(2, "2026-06-08T15:04:00Z"),
  trip(-8, "2026-06-08T15:03:00Z"),
  trip(6, "2026-06-08T15:02:00Z"),
  trip(-4, "2026-06-08T15:01:00Z"),
  trip(10, "2026-06-08T15:00:00Z"),
]);
assert.deepEqual(ts, { trades: 5, wins: 3, losses: 2, winRate: 60, pf: 1.5, net: 6, maxDD: 8, first: "2026-06-08", last: "2026-06-08", fewTrades: true });
assert.equal(tripStats([trip(5, "2026-06-08T15:00:00Z")]).pf, null);

assert.deepEqual(
  dailyCum([trip(5, "2026-06-08T15:00:00Z"), trip(-2, "2026-06-08T16:00:00Z"), trip(4, "2026-06-09T14:00:00Z")]),
  [["2026-06-08", 3], ["2026-06-09", 7]],
);

// otherCash: DIV and FEE counted; FILL and SSP excluded; from/to by ET date
const acts = [
  { id: "d1", activity_type: "DIV", net_amount: "3.5", date: "2026-06-10" },
  { id: "f1", activity_type: "FEE", net_amount: "-1", transaction_time: "2026-06-12T15:00:00Z" },
  { id: "i1", activity_type: "INT", net_amount: "0.25", date: "2026-07-01" },
  fill("x1", "XX", "buy", 1, 1, "2026-06-10T14:00:00Z", { net_amount: "999" }),
  corp("x2", "SSP", "XX", "-1", "2026-06-10T14:00:00Z", "50"),
];
assert.deepEqual(otherCash(acts), { total: 2.75, byType: { DIV: 3.5, FEE: -1, INT: 0.25 }, capital: 0 });
assert.deepEqual(otherCash(acts, { from: "2026-06-01", to: "2026-07-01" }), { total: 2.5, byType: { DIV: 3.5, FEE: -1 }, capital: 0 });

// capital: JNLC funding and a CSD deposit leave total/byType and sum into capital
const capActs = [
  { id: "c1", activity_type: "JNLC", net_amount: "100000", date: "2026-06-01" },
  { id: "c2", activity_type: "CSD", net_amount: "500", date: "2026-06-02" },
  { id: "c3", activity_type: "FEE", net_amount: "-2", date: "2026-06-02" },
];
assert.deepEqual(otherCash(capActs), { total: -2, byType: { FEE: -2 }, capital: 100500 });

// loadActivities against a local stub: 250 items, pages of 100, cache, stale refresh, error fallback
const seen = [];
let maxId = 250; // raised below to serve new items
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://stub");
  seen.push({ url: req.url, key: req.headers["apca-api-key-id"], secret: req.headers["apca-api-secret-key"] });
  const start = Number(u.searchParams.get("page_token") || 0);
  const items = [];
  for (let i = start + 1; i <= maxId && items.length < 100; i++) {
    items.push({ id: String(i), activity_type: "FILL", symbol: "X", side: "buy", qty: "1", price: "1", transaction_time: new Date(Date.UTC(2026, 5, 1) + i * 60000).toISOString() });
  }
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(items));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const creds = { base: `http://127.0.0.1:${server.address().port}`, keyId: "TEST_KEY", secret: "TEST_SECRET" };
const dir = mkdtempSync(join(tmpdir(), "fills-selftest-"));
const cacheFile = join(dir, "sub", "activities.json");
const expire = () => {
  const c = JSON.parse(readFileSync(cacheFile, "utf8"));
  c.fetchedAt = 0;
  writeFileSync(cacheFile, JSON.stringify(c));
};

const r1 = await loadActivities(creds, cacheFile);
assert.equal(r1.error, null);
assert.equal(r1.activities.length, 250);
assert.equal(seen.length, 3); // 100 + 100 + 50 → stop
assert.match(seen[1].url, /page_token=100/);
assert.equal(seen[0].key, "TEST_KEY");
assert.equal(seen[0].secret, "TEST_SECRET");
assert.doesNotMatch(seen[0].url, /after=/);

const before = seen.length;
const r2 = await loadActivities(creds, cacheFile); // fresh cache: no request
assert.equal(seen.length, before);
assert.equal(r2.activities.length, 250);

expire();
const r3 = await loadActivities(creds, cacheFile); // incremental: after= added, merged by id
assert.match(seen[before].url, /after=/);
assert.equal(r3.activities.length, 250);

expire();
const r4 = await loadActivities({ ...creds, base: "http://127.0.0.1:9" }, cacheFile); // refused: degrade to cache
assert.equal(typeof r4.error, "string");
assert.equal(r4.activities.length, 250);

// Cache write failure: a directory at the tmp path breaks writeFileSync; fresh merge still returned
mkdirSync(`${cacheFile}.tmp`);
maxId = 260;
expire();
const r5 = await loadActivities(creds, cacheFile);
assert.equal(r5.activities.length, 260); // 250 cached + 10 fresh, merged
assert.match(r5.error, /^cache write failed/);

server.close();
server.closeAllConnections();
rmSync(dir, { recursive: true, force: true });

console.log("fills selftest OK");
