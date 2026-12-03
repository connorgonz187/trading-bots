---
name: trading-bot-conventions
description: Conventions for the Alpaca paper-trading ORB bots in this repo (bot b, bot c, bot f). Use before editing scan.js, stockbot.js, alpaca.js, strategy.js, notify.js, flatten.js, regime.js, newsContext.js, any .env.example, or the scheduler.
---

# Trading bot conventions

## Layout
- `bot b/`, `bot c/`, `bot f/` are **runtime clones of one codebase**. Only `.env`
  (and a few behaviour flags in it) differ between them.
- `bot n/` (noise band on QQQ, live since 2026-12-02 on its own paper account) is
  a different bot, but its `alpaca.js`, `notify.js` and `flatten.js` must stay
  byte-identical to the ORB clones' (`cmp`). Bot F is retired since 2026-12-02:
  `pi-cron.sh` skips F automatically whenever `bot n/.env` has keys.
- `regime.js` (repo root) writes `regime.json`, the day's direction call, which
  the bots read via `regime-gate.js`.
- `watchdog.js` is a dead-man alert that must stay independent of the bots'
  code. Do not make it import from the bot folders.
- `archive/` is retired work kept as evidence. Do not edit it.

## Keep the clones identical
- Shared files: `stockbot.js`, `scan.js`, `alpaca.js`, `strategy.js`,
  `notify.js`, `flatten.js`, `regime-gate.js`, `newsContext.js`.
- Any change to one goes to all three folders. Afterwards prove it with `cmp`.
  Behaviour differences belong in `.env` flags, never in forked code.
- Runtime flags are NOT fixed per bot — they live in `.env` and have changed
  without a README update (B: `ORB_LONGS` and `ORB_NEWS_REGIME` off since
  2026-11-23 14:40 ET). To learn what a bot actually ran with, read its
  `stockbot.log` cycle header instead of `.env`: `[date hh:mm ET] TAG market
  OPEN|closed | shorts= trailing= regime= newsRegime= cfg=`, where TAG is the
  letters L/S/T (stockbot.js `TAG` constant; `?` when none).

## Safety
- Everything is **paper** (`paper-api.alpaca.markets`). Do not add anything that
  can send a live order, and do not loosen the live-order latches.
- Never read, edit, print or copy `.env` files (live keys). `.env.example` is
  fine. Never write a real key or secret into any file.
- `.env.example` is NOT ignored by git (`!.env.example` in `.gitignore`): keys
  pasted there get committed when it is added. Key lines in it stay empty
  (`APCA_API_KEY_ID=`); new keys go only into `.env`, created with `chmod 600`.
- New env knobs: read with `process.env.X || "default"`, pick a safe default,
  and document it in each bot's `.env.example`.
- New risk-affecting behaviour ships in **log-only** mode first (print what it
  would do, trade anyway) and gets switched on only after the logs look right.
  This applies to anything that SKIPS, RESIZES or REDIRECTS a trade (filters,
  guards, budgets, level sources): give it an `off|log|enforce` knob defaulting
  to `log`. Pure protection and plumbing (GTC exit legs, stops attached at
  entry, per-symbol cancel-then-close, atomic state writes, parse fixes) ships
  ON, behind a knob that can restore the old behaviour where one makes sense.
- Fail **open** for optional enrichment (news, extras): an error must degrade to
  the old behaviour, never kill a trading cycle. Fail **closed** for anything
  that sizes or risks money when its input is unknown.
- Check `.env.example` values against how the code parses them: before
  2026-12-01 `ORB_LAST_ENTRY=15:30` parsed as 15 (00:15) and never entered.

## Code style
- Node >= 18, ES modules (`"type": "module"`), `import "dotenv/config"` first.
- Plain `fetch`, no new dependencies unless unavoidable (only `dotenv` today).
- Comments explain WHY, often with the incident or date that caused the rule.
  Keep that habit; do not delete the history in existing comments.
- All market times are **America/New_York** (ET). The Pi's clock is UTC.
- The session end is NOT always 16:00: early-close days (e.g. the day after
  Thanksgiving, 13:00 ET) exist. Do not add new hardcoded session-end times;
  prefer Alpaca `/v2/clock` `next_close` / `/v2/calendar`. (History: a fixed
  `FLATTEN = 950` (15:50 ET) in stockbot.js stranded C/F positions over the
  2026-11-27 weekend. Now the EOD flatten is `next_close` minus
  `ORB_FLATTEN_LEAD_MIN` (stockbot.js `flattenAt`), with 15:50 only as a cap.)
- Files may carry a UTF-8 BOM and odd characters in comments. Do not rewrite
  whole files to "fix" encoding; make small targeted edits or append.

## Verifying changes
- There is no test suite. The check is `node --check <file>` on every touched
  `.js` file, plus `cmp` across the three clones for shared files.
- `stockbot.js` and the top-level `README.md` use CRLF line endings; preserve
  them (check `grep -c $'\r$' f` equals `wc -l < f`). Pure helper logic can be
  tested by copying it into a standalone `node -e` — never by importing a bot
  file, which runs `main()`.
- Never run `stockbot.js`, `scan.js`, `flatten.js` or `regime.js` to "test":
  they call the broker.
- Runtime state (`stock-state*.json`, `*.log`, `.bar-cache/`, `.news-cache/`,
  `regime.json`, `stock-signals.jsonl`, `stock-state.json.prev`) is generated.
  Do not edit or commit it.

## Analysing performance
- Broker truth without touching `.env`: if the dashboard is running (port 4000),
  `curl -s http://localhost:4000/api/perf` (read-only) gives fill-based round
  trips and reconciliation to broker equity (see Dashboard below). For live
  equity and recent orders per bot use `curl -s http://localhost:4000/api/state`
  (read-only); it only lists orders since 00:00 ET today (`dashboard/server.js`).
- `stock-trades.csv` is the bots' own log, not broker truth: it can miss or misprice exits (unpriced exits are logged with an empty Price and a `-unpriced` reason). Reconcile against broker fills (`/api/perf`) and label figures [broker] / [log] / [implied].
- `.bar-cache/` snapshots overlap and often stop mid-morning; dedupe by
  timestamp and state the cutoff.

## Dashboard (`dashboard/`)
- `trading-dashboard.service` serves `public/*` (index.html, surface.js) from
  disk on every request but loads `server.js` only at start: a page change that
  needs a new server route breaks the live page until the service restarts.
  Ship server.js first (restart, with the user's OK), or test on a temp port
  (`HOST=127.0.0.1 PORT=4100 node server.js`) before touching `public/`.
- Broker truth: Alpaca `/v2/account/activities` fills, paired by
  `dashboard/fills.js` (`node dashboard/fills.selftest.js`). Deposits/journals
  (JNLC, CSD, …) are capital, not P&L; with that, B/C/E/F reconciled to $0.00 on
  2026-12-02. Bot E and Bot F share one account, split at 2026-11-23 by
  position open date.
