# Tradex — local trading dashboard

A dashboard for the paper-trading bots. It runs on the Raspberry Pi. **Read-only** — it only
ever issues `GET` requests to Alpaca and reads files on disk. It cannot place,
cancel, or modify an order.

The live cards track Bots B, C and N (N runs on its own new paper account since
2026-12-02). Bot A and the Coinbase crypto bot are retired; their code and history live under
`archive/` on the old Windows machine (not on the Pi), and Bot D was deleted without trading.
Bots E and F are retired too and, like them, deliberately absent from the live cards: this is
a live monitor, and a retired strategy's frozen account is noise. Bot E's code and trade log are in `archive/swing/`;
both E's and F's fill history are fetched live from F's still-existing paper account (`bot f/.env`)
and shown in the Retired row (see below).

## What it shows

A header roll-up (combined equity across the Alpaca paper accounts with a
30-day equity curve, day P&L, total open positions, market clock) and one card
per bot:

- **Health pill** — LIVE / STALE TICK / MARKET CLOSED / API DOWN, from log
  freshness + the market clock.
- **Equity / Day P&L / Cash** — live from each bot's own Alpaca paper account.
- **Equity curve** — 30-day daily equity sparkline from Alpaca's
  `portfolio/history` (real history, not just since the dashboard started).
- **Performance** — realized P&L, win rate, and 30-day P&L. Realized P&L and win
  rate are computed by pairing ENTRY→EXIT round-trips in `stock-trades.csv`
  (respects the `Side` column when present; falls back to each bot's configured
  side for legacy rows — C=short). Shown alongside **Net (broker)**, which is
  equity minus starting capital and cannot drift; when the two disagree, the
  broker figure is the true one.
- **Open positions** — live, with unrealized P&L per position.
- **Today's trades** — entries/exits parsed from `stock-trades.csv`. The last column is P/L from broker fills: realized on exits, unrealized on entries still open (tagged "open"); "partial" marks an exit that closed no full trip yet. Right after a restart the column shows "—" for up to a minute, until the first fill sync.
- **Watchlist** — the latest pre-market scan from `watchlist.csv`.

Top-right **Fullscreen** button toggles a borderless full-screen view.

## Run it

On the Pi it is the systemd service `trading-dashboard.service`
(`WorkingDirectory` `/home/admin/trading/bot/dashboard`, `HOST=127.0.0.1 PORT=4000`),
reachable over Tailscale. Restart it with `sudo systemctl restart trading-dashboard`.

The Windows steps below are the old Windows setup.

```powershell
cd "<Trading>\dashboard"
& "C:\Program Files\nodejs\node.exe" server.js
```

Then open <http://localhost:4000>. Or just double-click **`run-dashboard.cmd`**,
which starts the server and opens the browser for you.

The page auto-refreshes every 5 s (the P&L-by-time-of-day data every 60 s). Use a different port with
`PORT=4100 node server.js`.

## How it gets data

- **Live (Alpaca paper API):** for each bot it reads that bot's own
  `APCA_API_KEY_ID` / `APCA_API_SECRET_KEY` from its `.env` and calls
  `/v2/account`, `/v2/positions`, `/v2/orders`, `/v2/clock`. Each account is
  independent, so one set of bad keys only greys out that one card.
- **Account numbers:** `/api/state` no longer sends them; the live card shows "paper" only.
- **Local files:** `stock-trades.csv`, `watchlist.csv`, and the `*.log` mtimes
  for the health pill.

No dependencies — pure Node (needs Node 18+ for global `fetch`).

## P&L by time of day (3D)

Each live bot card (B, C, N) shows its "P&L by time of day" surface,
stats and broker reconciliation directly under its 30-day equity curve. Below the cards:
notes, the combined realized-P&L curve, and a "Retired" row (Bot F and Bot E surfaces, Bot A
postmortem totals). The page fetches `/api/perf` on load and every 60 s.

- **Data:** fills come from Alpaca `/v2/account/activities`. Fills are the source of
  truth, not `stock-trades.csv`. Activities are cached in `dashboard/.cache/`
  (gitignored) and refreshed incrementally, at most every 60 s.
- **Pairing:** a signed position walk per symbol, using each fill's own qty. P&L
  comes from cash flows, so reverse splits do not distort it. A reversal in one fill
  is split in two. Corporate-action activities (SSP, SSO, REORG, NC, MA, SC) adjust
  an open position. Bad fills are counted and listed in the notes, never silently dropped.
- **Surface:** X = 30-min ET buckets by exit time, 09:30–15:30 (exits outside
  09:30–16:00 are counted separately). Y = trading weeks that had exits. Height =
  cumulative realized P&L for that bucket, on a height/colour scale shared across
  bots. Empty cells are dashed outlines; carried cells (no trade that week) are
  faded. Nothing is interpolated. Drag to rotate; auto-rotate stops on interaction;
  hover or tap for values.
- **Stats and reconciliation:** gap = (equity − starting equity) − realized −
  unrealized − other cash. The notes explain any gap. Deposits and journals (e.g. the
  $100,000 initial JNLC funding) are treated as starting capital, not P&L. Measured on 2026-12-02 (about 14:20 ET), the gap was $0.00 for B, C, E and F. Gaps are recomputed live on every refresh; F's now use its live account equity. Broker net = realized fills + open-position P&L + other cash (regulatory fees); each bot's notes list those items.
- **Accounts:**
  - Bot E and Bot F share one account. It is split at 2026-11-23 by position open
    date. E's end equity is the 99,728.17 handover, which is F's starting equity.
    archive/swing keys are revoked, so the E/F shared account comes from config.
  - Bot F retired 2026-12-02, when Bot N went live on its own new paper account. F's
    account was not reset, so F's history is still fetched live from `bot f/.env`. F
    ends at the account's live equity (it still owns the account; E does not).
  - F's unrealized excludes any live position in a symbol E still had open at the
    handover (matched by symbol). This is a known limit.
  - Bot A's fills are not on the Pi (its keys are with `archive/bot-a-orb` on
    Windows), so it shows only the POSTMORTEM totals.
  - Bot N runs on its own new paper account since 2026-12-02, so it has no shared-account split.
- **Tests:** `node dashboard/fills.selftest.js` (offline).

## Always-on display (old Windows setup, kiosk)

Double-click **`run-dashboard-kiosk.cmd`** to start the server and open the
dashboard in a dedicated, borderless **fullscreen** Brave window (no tabs or
address bar) — ideal for leaving on a spare monitor. Alt+F4 closes the window.
Edit the `brave.exe` path on the last line if you prefer a different browser.

## Launch on login (old Windows setup, already set up)

A shortcut **`TradingDashboard.lnk`** has been placed in your Startup folder:

```
%AppData%\Microsoft\Windows\Start Menu\Programs\Startup\TradingDashboard.lnk
```

On login it runs `run-dashboard.cmd` (server window minimized) and opens the
dashboard in your browser.

- **To use the kiosk fullscreen window on login instead:** edit the shortcut's
  *Target* to point at `run-dashboard-kiosk.cmd`.
- **To disable auto-launch:** delete that `.lnk`, or turn it off under
  Settings → Apps → Startup.

