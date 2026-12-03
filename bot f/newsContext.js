/**
 * Per-symbol news context for scan.js. For each watchlist name, pull the last
 * NEWS_LOOKBACK_H hours of headlines from Alpaca's news API and have a small
 * Claude model rate the NET company-specific catalyst from -2 to +2, with a
 * short reason. stockbot.js reads the score to veto trades that fight the news
 * (e.g. shorting NVDA on a technical break while a big bullish catalyst is out).
 *
 * Fails OPEN: any error -> score 0, which means "no veto" downstream, i.e. the
 * bot behaves exactly as it did before this file existed.
 */
import { existsSync as _ex, readFileSync as _rd, writeFileSync as _wr, mkdirSync as _mk, renameSync as _mv } from "fs";
const LOOKBACK_H = Number(process.env.NEWS_LOOKBACK_H || "24");
const MODEL = process.env.NEWS_MODEL || "claude-haiku-5-5";
const KEY_ID = process.env.APCA_API_KEY_ID || process.env.APCA_KEY_ID;
const SECRET = process.env.APCA_API_SECRET_KEY || process.env.APCA_SECRET_KEY;

async function headlines(sym) {
  const start = new Date(Date.now() - LOOKBACK_H * 3600e3).toISOString();
  const url =
    `https://data.alpaca.markets/v1beta1/news?symbols=${encodeURIComponent(sym)}` +
    `&start=${start}&limit=15&sort=desc`;
  const r = await fetch(url, {
    headers: { "APCA-API-KEY-ID": KEY_ID, "APCA-API-SECRET-KEY": SECRET },
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error(`news HTTP ${r.status}`);
  const j = await r.json();
  return (j.news || []).map((n) => ({
    t: n.created_at,
    h: n.headline || "",
    s: (n.summary || "").slice(0, 200),
    nSyms: (n.symbols || []).length, // roundups tag many tickers -> weak signal
  }));
}

async function rate(sym, items) {
  if (!items.length) return { score: 0, why: "no news" };
  if (!process.env.ANTHROPIC_API_KEY)
    return { score: 0, why: `${items.length} headlines; no ANTHROPIC_API_KEY` };
  const list = items
    .map(
      (n, i) =>
        `${i + 1}. [${n.t}] ${n.h}` +
        (n.nSyms > 3 ? ` (roundup, ${n.nSyms} tickers)` : "") +
        (n.s ? ` | ${n.s}` : ""),
    )
    .join("\n");
  const prompt =
    `Rate today's news catalyst for ${sym} for an intraday trader choosing long vs short.\n` +
    `Headlines, last ${LOOKBACK_H}h, newest first:\n${list}\n\n` +
    `Score the NET company-specific catalyst: -2 strong negative (guidance cut, fraud, ` +
    `key exec exit, big downgrade), -1 mild negative, 0 none/mixed/market-wide only, ` +
    `+1 mild positive, +2 strong positive (beat-and-raise, major deal, leader returns, ` +
    `big upgrade). Ignore roundups and generic market commentary.\n` +
    `Reply with JSON only: {"score": <int -2..2>, "why": "<max 12 words>"}`;
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 100, messages: [{ role: "user", content: prompt }] }),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`claude HTTP ${r.status}`);
  const j = await r.json();
  const text = (j.content || []).map((c) => c.text || "").join("");
  const m = text.match(/\{[\s\S]*\}/);
  const out = m ? JSON.parse(m[0]) : {};
  const score = Math.max(-2, Math.min(2, Math.round(Number(out.score) || 0)));
  return { score, why: String(out.why || "").slice(0, 120) };
}

/** Returns Map(sym -> { score, why }). Never throws. */
export async function newsContext(syms) {
  const res = new Map();
  await Promise.all(
    syms.map(async (sym) => {
      try {
        res.set(sym, await rate(sym, await headlines(sym)));
      } catch (e) {
        res.set(sym, { score: 0, why: `news check failed: ${e.message}` });
      }
    }),
  );
  return res;
}

// CSV-safe one-liner (no commas, quotes or newlines).
export const csvSafe = (s) => String(s || "").replace(/[,"\r\n]+/g, " ").trim();

// ── Intraday refresh (used by stockbot.js at signal time) ──
// Called ONLY when a break has already picked a side, so it costs nothing on
// quiet cycles. Cached per symbol per day in a file shared by all accounts
// (same idea as the shared bar cache), so A/B/C in one cycle see one score.
//   - cache younger than maxAgeMin          -> reuse, no API calls
//   - newest headline unchanged since rating -> reuse score, no Claude call
//   - new headline since last rating         -> re-rate with Claude
// Fails OPEN to the fallback (the scanner's pre-market score, or 0).

export async function liveNewsScore(sym, date, { cacheDir = "../.news-cache", maxAgeMin = 15, fallback = 0 } = {}) {
  const f = `${cacheDir}/${sym}-${date}.json`;
  let c = null;
  try { if (_ex(f)) c = JSON.parse(_rd(f, "utf8")); } catch { c = null; }
  if (c && Date.now() - c.checkedAt < maxAgeMin * 60e3) return { ...c, cached: true };
  try {
    const items = await headlines(sym);
    const newest = items[0]?.t || null;
    const out =
      c && c.newest === newest
        ? { ...c, checkedAt: Date.now() }
        : { ...(await rate(sym, items)), newest, checkedAt: Date.now() };
    try {
      if (!_ex(cacheDir)) _mk(cacheDir, { recursive: true });
      const tmp = `${f}.${process.pid}.tmp`;
      _wr(tmp, JSON.stringify(out));
      _mv(tmp, f);
    } catch { /* cache is best-effort */ }
    return { ...out, cached: false };
  } catch (e) {
    return c ? { ...c, stale: true } : { score: fallback, why: `live check failed: ${e.message}`, stale: true };
  }
}
