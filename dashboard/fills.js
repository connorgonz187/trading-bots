/**
 * Trade-history helpers for the dashboard (LOCAL, READ-ONLY).
 *
 * Pure functions over Alpaca account activities, plus one cached GET fetch.
 * Every Alpaca call here is a GET. P&L is summed from cash flows, never from
 * entry vs exit price, so reverse splits and partial fills stay correct.
 */
import { readFileSync, writeFileSync, renameSync, mkdirSync } from "fs";
import { dirname } from "path";

const ET = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
// Corporate actions change the position size; they are not cash trades.
const CORP = new Set(["SSP", "SSO", "REORG", "NC", "MA", "SC"]);
// Deposits, withdrawals and journals: capital, not P&L.
const CAPITAL = new Set(["JNLC", "JNLS", "JNL", "CSD", "CSW", "ACATC", "ACATS"]);
const RTH_OPEN = 570; // 09:30 ET in minutes after midnight
const RTH_CLOSE = 960; // 16:00 ET
const pad = (n) => String(n).padStart(2, "0");
// Date-only activities carry no time; noon UTC keeps the same ET date.
const atOf = (a) => a.transaction_time || `${a.date}T12:00:00Z`;

export function etParts(iso) {
  const p = Object.fromEntries(ET.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

export function weekOf(date) {
  // UTC math on a noon stamp: the Pi's local clock or zone cannot shift the date.
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

async function getJson(url, { keyId, secret }) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: { "APCA-API-KEY-ID": keyId, "APCA-API-SECRET-KEY": secret },
      signal: ac.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (!Array.isArray(json)) throw new Error("unexpected response");
    return json;
  } finally {
    clearTimeout(timer);
  }
}

export async function loadActivities({ base, keyId, secret }, cacheFile) {
  let cache = { fetchedAt: 0, activities: [] };
  try {
    cache = JSON.parse(readFileSync(cacheFile, "utf8"));
  } catch {
    // No cache yet: first run fetches everything.
  }
  const cached = Array.isArray(cache.activities) ? cache.activities : [];
  const age = Date.now() - (cache.fetchedAt || 0);
  if (age >= 0 && age < 60_000) return { activities: cached, error: null };

  let activities;
  let capped = true; // stays true only if the page cap ends the loop
  try {
    // Re-read 2 days before the newest cached item: date-only activities can sort late.
    const times = cached.map((a) => Date.parse(atOf(a))).filter(Number.isFinite);
    const after = times.length ? new Date(Math.max(...times) - 2 * 864e5).toISOString() : null;
    const fresh = [];
    let token = null;
    for (let page = 0; page < 500; page++) {
      let url = `${base}/v2/account/activities?direction=asc&page_size=100`;
      if (after) url += `&after=${encodeURIComponent(after)}`;
      if (token) url += `&page_token=${encodeURIComponent(token)}`;
      const items = await getJson(url, { keyId, secret });
      fresh.push(...items);
      if (items.length < 100) { capped = false; break; }
      token = items[items.length - 1].id;
    }
    const byId = new Map();
    for (const a of [...cached, ...fresh]) byId.set(a.id, a);
    activities = [...byId.values()].sort((a, b) => {
      const ka = atOf(a), kb = atOf(b);
      if (ka !== kb) return ka < kb ? -1 : 1;
      return String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0;
    });
  } catch (e) {
    // Degrade to the cache so the dashboard keeps rendering when Alpaca is down.
    return { activities: cached, error: String(e?.message || e) };
  }
  // Fresh data is already merged: a failed cache write must not throw it away.
  let writeErr = null;
  try {
    mkdirSync(dirname(cacheFile), { recursive: true });
    // Write-then-rename so a crash mid-write never leaves a half-written cache.
    writeFileSync(`${cacheFile}.tmp`, JSON.stringify({ fetchedAt: Date.now(), activities }));
    renameSync(`${cacheFile}.tmp`, cacheFile);
  } catch (e) {
    writeErr = `cache write failed: ${e?.message || e}`;
  }
  const capMsg = capped ? "page cap hit, history may be truncated" : null;
  const error = [writeErr, capMsg].filter(Boolean).join("; ") || null;
  return { activities, error };
}

export function roundTrips(activities) {
  const trips = [];
  const open = new Map();
  const skipped = { n: 0, byReason: { badSide: 0, badQtyOrPrice: 0 } };
  const close = (ep, time, closeOrderId = null) => {
    trips.push({
      symbol: ep.symbol,
      side: ep.side,
      openTime: ep.openTime,
      closeTime: time,
      pnl: ep.cash,
      maxQty: ep.maxQty,
      fills: ep.fills,
      corpAction: ep.corpAction,
      openOrderId: ep.openOrderId,
      closeOrderId,
    });
    open.delete(ep.symbol);
  };

  for (const a of activities) {
    const t = atOf(a);
    if (a.activity_type === "FILL") {
      const sign = a.side === "buy" ? 1 : a.side === "sell" || a.side === "sell_short" ? -1 : 0;
      const price = Number(a.price);
      const qty = Number(a.qty);
      // Bad rows are counted, never guessed at, and never touch an episode.
      if (!sign) { skipped.n++; skipped.byReason.badSide++; continue; }
      if (!(Number.isFinite(price) && price > 0 && Number.isFinite(qty) && qty > 0)) { skipped.n++; skipped.byReason.badQtyOrPrice++; continue; }
      let q = sign * qty; // qty is this slice only; cum_qty/leftover_qty are ignored
      while (Math.abs(q) > 1e-9) {
        let ep = open.get(a.symbol);
        if (!ep) {
          ep = { symbol: a.symbol, side: q > 0 ? "long" : "short", pos: 0, cash: 0, openTime: t, openOrderId: a.order_id ?? null, fills: 0, maxQty: 0, corpAction: false };
          open.set(a.symbol, ep);
        }
        // A fill that carries past zero closes the episode first; the rest opens a new one.
        const crosses = ep.pos !== 0 && Math.sign(q) !== Math.sign(ep.pos) && Math.abs(q) > Math.abs(ep.pos);
        const part = crosses ? -ep.pos : q;
        ep.pos += part;
        ep.cash -= part * price;
        ep.fills++;
        ep.maxQty = Math.max(ep.maxQty, Math.abs(ep.pos));
        q -= part;
        if (Math.abs(ep.pos) < 1e-9) close(ep, t, a.order_id ?? null);
      }
    } else if (CORP.has(a.activity_type) && a.symbol && a.qty != null && Number.isFinite(Number(a.qty))) {
      const ep = open.get(a.symbol);
      if (!ep) continue; // no episode to adjust
      ep.pos += Number(a.qty);
      ep.cash += Number(a.net_amount || 0); // cash in lieu of fractional shares
      ep.corpAction = true;
      ep.maxQty = Math.max(ep.maxQty, Math.abs(ep.pos));
      if (Math.abs(ep.pos) < 1e-9) close(ep, t);
    }
  }

  return {
    trips,
    open: [...open.values()].map(({ symbol, side, pos, cash, openTime, corpAction }) => ({ symbol, side, pos, cash, openTime, corpAction })),
    skipped,
  };
}

export function otherCash(activities, { from, to } = {}) {
  let total = 0;
  let capital = 0;
  const byType = {};
  for (const a of activities) {
    if (a.activity_type === "FILL" || CORP.has(a.activity_type)) continue;
    const d = etParts(atOf(a)).date;
    if (from && d < from) continue;
    if (to && d >= to) continue;
    const v = Number(a.net_amount || 0);
    // The starting equity already counts deposits and journals, so they are not P&L.
    if (CAPITAL.has(a.activity_type)) {
      capital += v;
      continue;
    }
    total += v;
    byType[a.activity_type] = (byType[a.activity_type] || 0) + v;
  }
  return { total, byType, capital };
}

export function surface(trips) {
  const buckets = Array.from({ length: 13 }, (_, i) => {
    const m = RTH_OPEN + 30 * i;
    return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  });
  const outsideRth = { n: 0, pnl: 0 };
  const inRth = [];
  for (const t of trips) {
    const { date, minutes } = etParts(t.closeTime);
    if (minutes < RTH_OPEN || minutes >= RTH_CLOSE) {
      outsideRth.n++;
      outsideRth.pnl += t.pnl;
      continue;
    }
    inRth.push({ week: weekOf(date), b: Math.floor((minutes - RTH_OPEN) / 30), pnl: t.pnl });
  }
  const weeks = [...new Set(inRth.map((x) => x.week))].sort();
  // A bucket stays null until its first trade; after that it carries cum forward.
  const seen = Array(13).fill(false);
  const cum = Array(13).fill(0);
  const cells = weeks.map((w) =>
    buckets.map((_, b) => {
      const hits = inRth.filter((x) => x.week === w && x.b === b);
      if (hits.length) seen[b] = true;
      if (!seen[b]) return null;
      const pnl = hits.reduce((s, x) => s + x.pnl, 0);
      cum[b] += pnl;
      return { pnl, n: hits.length, cum: cum[b] };
    })
  );
  return { buckets, weeks, cells, outsideRth };
}

export function tripStats(trips) {
  const byClose = [...trips].sort((a, b) => Date.parse(a.closeTime) - Date.parse(b.closeTime));
  const byOpen = [...trips].sort((a, b) => Date.parse(a.openTime) - Date.parse(b.openTime));
  let wins = 0, losses = 0, grossWin = 0, grossLoss = 0, net = 0, cum = 0, peak = 0, maxDD = 0;
  for (const t of byClose) {
    net += t.pnl;
    cum += t.pnl;
    peak = Math.max(peak, cum);
    maxDD = Math.max(maxDD, peak - cum);
    if (t.pnl > 0) { wins++; grossWin += t.pnl; }
    else if (t.pnl < 0) { losses++; grossLoss += t.pnl; }
  }
  const trades = trips.length;
  return {
    trades,
    wins,
    losses,
    winRate: trades ? (wins * 100) / trades : null,
    pf: grossLoss === 0 ? null : grossWin / Math.abs(grossLoss),
    net,
    maxDD,
    first: byOpen.length ? etParts(byOpen[0].openTime).date : null,
    last: byClose.length ? etParts(byClose[byClose.length - 1].closeTime).date : null,
    fewTrades: trades < 30,
  };
}

export function dailyCum(trips) {
  const byDay = new Map();
  for (const t of trips) {
    const d = etParts(t.closeTime).date;
    byDay.set(d, (byDay.get(d) || 0) + t.pnl);
  }
  let c = 0;
  return [...byDay.keys()].sort().map((d) => {
    c += byDay.get(d);
    return [d, c];
  });
}
