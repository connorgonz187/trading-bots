# Strategy at a glance

One row per parameter. **Effective** values = what the bots actually ran 2026-11-24..11-30. `.env` files were NOT read (rule); per-bot values come from `stockbot.log` cycle headers / ENTER / target-cap lines and the shared bar cache, cross-checked with READMEs. Tags: **[log]** proven from log output, **[calc]** back-solved from logged prices, **[cache]** verified in `.bar-cache/`, **[default]** code default with no evidence of override, **[doc]** README only. File:line refs are to `bot b/` (all shared `.js` files are byte-identical across b/c/f, verified with `cmp`; the three `.env.example` files are identical, md5 8cc4355d…).

| parameter | bot b | bot c | bot f | file:line |
|---|---|---|---|---|
| Shared code | identical | identical | identical | `cmp` of stockbot/scan/alpaca/strategy/notify/flatten/regime-gate/newsContext/selftest — all SAME |
| Runtime tag (L/S/T) | `ST` since 2026-11-23 14:40 ET (was `LST`) [log] | `S` [log] | `S` (started 11-23 15:35) [log] | stockbot.js:215, 385-387 |
| ORB_LONGS | **false** since 11-23 14:40 ET [log] (bot b/README.md:13 still says true) | false [log] | false [log] | stockbot.js:115, 646, 698 |
| ORB_SHORTS | true [log] | true [log] | true [log] | stockbot.js:113, 647, 701 |
| ORB_TRAILING (exit mode) | **true** — trailing stop only; no OR stop, no target [log] | false — bracket [log] | false — bracket [log] | stockbot.js:114, 827-924 |
| Universe source | Alpaca screener most-actives(40) + movers(40) gainers+losers, ≤100 candidates, IEX snapshots | same | same | scan.js:75-86; alpaca.js:212-217 |
| Scanner filters | price $5–500; ref-session **IEX** volume ≥ 1,000,000; ref-session (H−L)/O ≥ 3 %; abs(prior move) ≤ 15 % | same | same | scan.js:15-22, 89-107 |
| Scanner ranking / count | top 3 by range % + top 3 by abs(move), dedup → ≤ 6 names (SCAN_TOP=8 never binds); identical lists in all bots every day [log] | same | same | scan.js:114-131 |
| Scanner time | 09:00 ET | 09:00 ET | 09:00 ET (only if F has keys) | pi-cron.sh:35-37 |
| Bar data | 5-min bars, `feed=iex`, `adjustment=raw`, start = now−24 h; **includes IEX extended hours** (pre-market from 08:00, after-hours to ~16:30) [cache]; shared per-5-min cache | same | same | alpaca.js:220-225; stockbot.js:361-380, 413-414 |
| Data latency | effectively real-time: fetch at hh:mm:01–02 returns the bar that just closed, never an in-progress bar (300/300 cached snapshots) [cache]. Code comments claiming "~15 min delayed" are wrong for `feed=iex` | same | same | stockbot.js:54; alpaca.js:219 |
| ORB_MINUTES (opening range) | 15 [log: entry block first runs 09:45 daily] | 15 | 15 | stockbot.js:104, 547, 680-683 |
| OR high / low | max high / min low of the 09:30, 09:35, 09:40 IEX 5-min bars; RTH only (pre-market excluded) | same | same | stockbot.js:680-686 |
| Range-width filter | **none** | none | none | — |
| Entry trigger (short) | close of the last **completed** 5-min IEX bar < OR low; strict, **no buffer**, no "first break" requirement, no max-extension limit | same | same | stockbot.js:687, 701 |
| First possible entry | 09:50 (the 09:45 cycle only sees the 09:40 OR bar, whose close is inside the range) | same | same | stockbot.js:547, 680-687 |
| Confirmation filters | SPY-vs-VWAP regime only; no volume / rel-volume / stock VWAP / EMA / RSI / candle filter | same | same | stockbot.js:693-704 |
| Entry window | cycles 09:45–11:30 ET (22 evaluations/day) [log] | same [log] | same [log] | stockbot.js:200-201, 547 |
| ORB_LAST_ENTRY | 690 (=11:30) effective [log]; `.env.example` says `15:30`, which `parseInt` reads as 15 → would silently block every entry | same | same | stockbot.js:201; .env.example:65 |
| Entries per symbol per day | 1 (no re-entry) | 1 | 1 | stockbot.js:667 |
| Polling | node run every 5 min 09:30–16:00 ET (79 runs/day); cron every minute, ET matched in script | same | same | pi-cron.sh:8, 19-20, 51-55 |
| Entry order | market TIF day; then separate `trailing_stop` TIF day after the fill (up to ~15 s later) | market TIF day **bracket** (TP limit + SL stop) | market TIF day bracket | alpaca.js:153-188; stockbot.js:833-863, 901-903 |
| Stop-loss | **none at OR**; trailing stop is the only protection | OR high, plain stop (not stop-limit), no buffer | OR high, plain stop, no buffer | stockbot.js:703, 903; alpaca.js:162 |
| ORB_R | n/a (unused in trailing mode) | **1.25** [log "target 1.25R"] | **5** [calc; bot f/README.md:21] | stockbot.js:105 (default 2), 893; .env.example:60 (=1) |
| ORB_TARGET_ATR_MULT | n/a | **2** [log "capped to 2×ATR" on all 9 entries] | **0** = off [calc/doc] | stockbot.js:185 (default 2), 893-899 |
| Effective target | none | signal px − min(1.25 × (OR high − signal px), 2 × ATR14_5m) → 0.38–0.99 R observed | signal px − 5 × (OR high − signal px) — never reached | stockbot.js:893-900 |
| ORB_TRAIL_ATR_MULT | 2 [calc: B trail = C's 2×ATR on SNDK, SMCI, ANT, SOXL] | n/a | n/a | stockbot.js:186, 850-853 |
| ORB_TRAIL_MIN_PCT | **2 %** of fill [calc: SOXX 2.57, NVDA 2.92, RIG 0.10, TQQQ 0.99 = 2 % × entry] (README says 1) | n/a | n/a | stockbot.js:187, 850-853 |
| Trail distance | max(2 × ATR14_5m, 2 % × entry fill), fixed $ for the trade | n/a | n/a | stockbot.js:850-853 |
| ATR definition | simple mean of last 14 true ranges of the fetched 5-min IEX bars; at 09:50–10:30 the window mixes opening and pre-market bars [cache] | same (target cap) | computed, unused | stockbot.js:334-344, 797 |
| Breakeven / partial exits / time stop | none | none | none | — |
| EOD flatten | 15:50 ET (code edited 11-30 evening: min(15:50, broker next_close − 10)); market close via DELETE /v2/positions | same | same | stockbot.js:202, 207-210, 392-398, 489-504 |
| Backup flatten | `flatten.js --near-close` 12:57, 12:59, 15:57, 15:59 ET (acts only if close ≤ 15 min away) | same | same | pi-cron.sh:44-46; flatten.js:34-35, 124-130 |
| STOCK_RISK_USD | 50 [log: risk $46–50] | 50 | 50 | stockbot.js:106 |
| Sizing formula | qty = floor(50 / trail distance) → 1.0–2.7× C/F's shares (TQQQ 50 vs 52; SNDK 19 vs 7) | qty = floor(50 / (OR high − signal px)) | same as C | stockbot.js:785-804 |
| Min qty | 1 share (even if risk/share > $50) | same | same | stockbot.js:804 |
| STOCK_MAX_NOTIONAL | $5,000 [log "min(fixed $5000, 7.0%…)"] | $5,000 [log] | $5,000 [log] | stockbot.js:107 (default 2000); .env.example:67 |
| STOCK_MAX_NOTIONAL_PCT | 7 % of live equity [log] | 7 % | 7 % | stockbot.js:112, 573-595 |
| STOCK_MIN_RISK_FRAC | 0.5 [default; never fired] | 0.5 | 0.5 | stockbot.js:179, 816-820 |
| ORB_MAX_POSITIONS | 4 [default; never hit] | 4 | 4 | stockbot.js:176, 669 |
| ORB_MAX_PER_SECTOR | 2 [default; never hit] | 2 | 2 | stockbot.js:177, 229-238, 674 |
| ORB_MAX_DAILY_LOSS | $150, realized P/L only [default; never hit] | $150 | $150 | stockbot.js:178, 553-557 |
| ORB_REGIME (intraday SPY gate) | on: short vetoed when SPY last 5-min close ≥ "session" VWAP | on | on | stockbot.js:127-128, 598-641, 693-695 |
| ORB_REGIME_BAND_PCT | 0 % [log "band ±0.00%"] | 0 % | 0 % | stockbot.js:161 |
| VWAP anchor | UTC midnight → in practice today's IEX pre-market (08:00+) + RTH; pre-market weight negligible for SPY [cache] | same | same | strategy.js:46-59 |
| Shadow gate (band 0.10 %, 2 bars) | log-only; added 11-30 evening, never run live [log: 0 lines] | same | same | stockbot.js:162-175, 720-726 |
| Beta-cluster cap (2/day) | log-only; added 11-30 evening, never run live [log: 0 lines] | same | same | stockbot.js:240-257, 730-739 |
| ORB_NEWS_REGIME (day stance) | **off** since 11-23 14:40 ET [log] | off since 14:40 [log] | off [log] | stockbot.js:123, 645-648; regime-gate.js:41 |
| ORB_NEWS_GATE (per-symbol LLM score) | default `log`; **never ran live** (no `.news-cache/`, watchlist has no NewsScore column, 0 log lines) | same | same | stockbot.js:221-224, 741-752; newsContext.js |
| ORB_SKIP_INVERSE | true [default] | true | true | stockbot.js:264-276, 668 |
| Short check | `asset.shortable && tradable`, cached per day; no `easy_to_borrow`, no SSR | same | same | stockbot.js:766-783 |
| ORB_PROTECT_STOP | `log` (no order), 3 % [default] | same | same | stockbot.js:189-198, 1020-1044 |
| Day-stance script | regime.js 08:55 ET (written, not applied) | same | same | pi-cron.sh:34; regime.js |

"signal px" = close of the last completed 5-min IEX bar at the cycle (not the fill); targets and C/F sizing use it, P/L uses the fill.

---

**Caveat — code version.** `stockbot.js` (mtime 2026-11-30 22:50), `alpaca.js`/`flatten.js` (22:33–22:35) and `scan.js`/`newsContext.js` (19:55) were edited **after** the last session (11-30 close). Broker-clock flatten, carried-position tracking, per-symbol cancels, shadow gate, beta-cluster cap, protect stop and the news scoring never ran live; the 27 post-migration trades (9 signals × 3 bots) came from an earlier version. Logs confirm: no "SHADOW", "CLUSTER", "PROTECT", "early close today" or news lines, and 11-27 (13:00 close) still flattened at a fixed 15:50.

## 1. Layout and schedule

- Folders: `bot b/`, `bot c/`, `bot f/` (runtime clones); repo root `regime.js` (day stance → `regime.json`, `regime-history.csv`), `watchdog.js` (dead-man alert), `pi-cron.sh` (scheduler), `dashboard/` (read-only monitor, systemd `trading-dashboard.service`, 127.0.0.1:4000), `.bar-cache/` (shared bars), `archive/swing/` (retired Bot E), `ict-research/` (unrelated Python ICT backtests).
- Per bot: `scan.js` (pre-market universe → `watchlist.csv`), `stockbot.js` (one 5-min cycle per run), `alpaca.js` (REST wrapper, retries 3× linear 0.8 s on network/429/5xx, 15 s timeout; alpaca.js:20-70), `strategy.js` (only `sessionVWAP` used; EMA/RSI/entrySignal are dead code from an older bot), `regime-gate.js`, `newsContext.js`, `flatten.js`, `notify.js` (Telegram, never throws), `selftest-regime.js`; bot b also has `test-alpaca.js` (connection test).
- Host: Raspberry Pi, clock **UTC**. No systemd timers or pm2 for the bots. User crontab `* * * * 1-5 /home/admin/trading/bot/pi-cron.sh` (pi-cron.sh:8); the script computes ET wall time with `TZ=America/New_York` (pi-cron.sh:19-20), so it is DST-proof. `1-5` is UTC weekday; all ET jobs fall within the same UTC date, so that is fine.
- `run()` = `flock -n .<log>.lock timeout 600 node …` in background (pi-cron.sh:24-27): overlapping cycle silently skipped; cycle killed after 10 min. B, C, F launched in parallel each tick.

| ET time | job |
|---|---|
| 08:55 | `regime.js` (refuses to write after 09:25, skips non-trading days; regime.js:459-489) |
| 09:00 | `scan.js` in b, c, f |
| 09:30, 09:35 … 16:00 (79 runs) | `stockbot.js` in b, c, f |
| 09:40 / 16:05 | `watchdog.js open` / `close` (checks a cycle ran and the account is flat) |
| 12:57, 12:59, 15:57, 15:59 | `flatten.js --near-close` in b, c, f |

- Not holiday-aware: cron fires on exchange holidays; `scan.js` still writes a watchlist (11-26 did); `stockbot.js` exits on `!clock.is_open` (506-510) but only after its EOD-flatten branch (489).

## 2. Universe and scanner (scan.js)

- Candidates: `GET data.alpaca.markets/v1beta1/screener/stocks/most-actives?top=40` + `/movers?top=40` (gainers + losers), first 100 (scan.js:75-81; alpaca.js:212-215).
- `GET /v2/stocks/snapshots?symbols=…&feed=iex` (alpaca.js:216-217) — IEX-only snapshot.
- Reference bar (scan.js:35-38): `dailyBar` if its volume ≥ 1M (at 09:00 it still holds the prior session), else `prevDailyBar`.
- Filters (scan.js:93-105): price = `dailyBar.c` in [$5, $500]; reference-bar volume ≥ 1,000,000 (**IEX volume** — a small fraction of consolidated, so this keeps only very high-volume names and leveraged ETFs); (H−L)/O ≥ 3 %; abs(prior move) ≤ 15 % (close-to-close, or open→close of the fallback bar).
- **Not used:** pre-market gap %, pre-market volume, relative volume, float, market cap, daily ATR, spread, catalyst, shortability/SSR status.
- Ranking (scan.js:114-131): top 3 by range %, then top 3 by abs(move), dedup, ≤ 6 names. "Most Active" and "Mid-Priced" lists removed 2026-11-23 (scan.js:125-129).
- Output: append `Date,Symbol,Category,Price,PctChange,Volatility%,Volume` (+ `NewsScore,NewsWhy` in the 11-30-evening code) to `watchlist.csv` (scan.js:134-141). stockbot uses rows dated today ET, in file order (stockbot.js:310-320); inverse ETFs (e.g. SOXS) are skipped at trade time.
- Observed: B, C, F watchlists are identical for every date [log]. Lists were dominated by semis / AI / 3× ETFs (SNDK, SMCI, SOXX, SOXL, TQQQ, NVDA, KORU).
- Staleness example: on 11-30 (after the 11-27 half-day) SOXS used the **11-25** session's range and volume (19.63 %, 4,312,641 — identical to the 11-26 row) with the 11-27 price, because the half-day's IEX volume was < 1M.

## 3. Opening range

- 15 minutes (ORB_MINUTES=15; stockbot.js:104); entry block first runs 09:45 [log].
- Bars whose start time is in [09:30, 09:45) ET → 09:30, 09:35, 09:40 (stockbot.js:680-683); pre-market excluded. OR high = max(high), OR low = min(low) (685-686), **IEX prints only** — the IEX high/low is at most equal to, and usually inside, the consolidated range.
- No minimum bar count (only zero bars is rejected, 684). No range-width filter (OR vs ATR or price). Example: SNDK 11-24 OR 78.89–83.82 = 3.87 × ATR5m; the code's own audit cites a median OR stop of 3.48 × ATR vs median favourable excursion 1.88 × ATR (stockbot.js:888-892).

## 4. Entry

- Trigger (stockbot.js:687, 698-704): `price` = close of the last bar returned, which is always the **last completed** 5-min bar (verified: every cached snapshot fetched at hh:mm:01–02 ends at the bar that closed at hh:mm). Short if `price < orLow` (long `price > orHigh` is disabled in all bots). Strict inequality, no buffer, no requirement that this be the first close beyond the range, no maximum distance from the level. A break that is vetoed can be taken at any later cycle up to 11:30 while price is still below the OR low (11-24: SNDK/SMCI/SOXX vetoed 10:10–10:15, entered 10:20).
- Filter order (stockbot.js:666-820): one trade per symbol/day (667) → skip inverse ETFs (668) → max 4 positions (669) → sector cap 2 (673-677) → SPY regime (693-704) → day stance (off) → shadow gate / beta-cluster cap (log only) → news gate (log only, not yet live) → no opposing exposure in the same sector (756-760) → shortable && tradable (766-783) → sizing checks (785-820).
- Window: cycles 09:45…11:30 ET (`now.min < 585 || now.min > 690` returns; 547). The 09:45 cycle cannot trigger (its last bar is the 09:40 OR bar), so the effective first entry is 09:50.
- Orders: C/F one bracket order `type: market, time_in_force: day, order_class: bracket, take_profit.limit_price, stop_loss.stop_price` (alpaca.js:153-164), TP/SL computed from the signal price (893-903). B: market day order (alpaca.js:167-175), poll up to 25 × 600 ms for the fill (1056-1068), then `trailing_stop` day order with `trail_price` in $ (alpaca.js:179-188; stockbot.js:850-863). Client order id `orb-<date>-<sym>-entry|trail` blocks duplicate submissions (alpaca.js:92-98; stockbot.js:1124-1139).
- Polling, not streaming; one shared snapshot per symbol per 5-min bucket (stockbot.js:361-380, 414).
- Observed 11-24..11-30: 9 entries per bot, identical names/times in B, C, F, all shorts, 09:50–10:30 ET; 4 short breaks vetoed by a "bull" SPY call (11-24 10:10, 10:15).

## 5. Exits

- **C:** stop = OR high (plain stop → market on trigger); target limit = signal px − min(1.25 × (OR high − signal px), 2 × ATR14_5m). The ATR cap bound on all 9 entries → targets 0.38–0.99 R.
- **F:** stop = OR high; target = signal px − 5 × (OR high − signal px) (ORB_R=5, cap off). In practice exit = OR-high stop or EOD flatten.
- **B:** no OR stop, no target; only a broker trailing stop of max(2 × ATR14_5m, 2 % × fill), plus the EOD flatten. B's trail is usually much tighter than the OR distance (SOXX 2.57 vs 5.66; NVDA 2.92 vs 5.69), so B is a tighter-stop, larger-size variant, not just a different exit; all 9 B exits were trail-stops.
- No breakeven move, partial exit, scale-out or time stop (all bots).
- EOD flatten (stockbot.js:489-504, 965-1016): first cycle with `now.min >= flattenAt` (15:50; new code min(15:50, next_close − 10)); per position: cancel that symbol's orders, wait until cleared (≤ 10 × 500 ms), `DELETE /v2/positions/{sym}` (market), wait for the fill (≤ 6 tries). Unconfirmed → "FLATTEN FAILED" alert, retried at 15:55, 16:00; carried positions are retried every cycle of the next session (512-535). Backup `flatten.js` at 15:57/15:59 cancels **all** account orders then closes everything (flatten.js:138-159).
- Bracket legs and trailing stops are TIF **day** → expire at the close; protective GTC stop (3 %) is log-only. 11-27→11-30: C and F carried NVDA −8 and RIG −249 unprotected over a weekend.

## 6. Position sizing and risk

- Risk per trade $50 (stockbot.js:106). Per-share risk: C/F `abs(signal px − OR high)`, B trail distance (785-802). qty = floor(50 / per-share risk), minimum 1 (803-804).
- Notional cap: qty × px ≤ min($5,000, 7 % × live equity) (573-595, 808); at ~$99k equity the fixed $5,000 binds. Equity unreadable → no new entries (fails closed). Skip if capped risk < $25 (816-820).
- Max 4 concurrent positions; max 2 per hand-written sector cluster (176-177, 229-238); unknown symbols are their own sector (SNDK, SMCI, SOXX, ANT all separate).
- Daily kill switch: no new entries once **realized** P/L ≤ −$150 (553-557); unrealized ignored; only matters 09:45–11:30.
- Shorting: `GET /v2/assets/{sym}` → `shortable && tradable`, cached per day; broker refusals latched per symbol, "account is not allowed to short" latched for the day (766-783, 940-957). No `easy_to_borrow`, borrow fee, locate or SSR handling; paper ignores borrow (comment 55-56).
- No PDT / day-trade-count check (paper equity ~$100k > $25k, so not binding on paper). Max gross exposure ≈ 4 × $5,000 per bot.

## 7. Regime filters

### 7a. Intraday SPY gate — ACTIVE in all bots
- SPY 5-min IEX bars (stockbot.js:602); `vwap = sessionVWAP(spy)` = Σ(typical × vol)/Σvol over bars since **UTC midnight** of the last bar (strategy.js:46-59) = 19:00 ET (EST) / 20:00 ET (EDT) of the prior day. IEX bars end ~16:30 ET, so in practice the VWAP covers today's IEX pre-market (08:00–09:30) + RTH; for SPY on 11-30 at 09:50 pre-market was 940 of 124,297 shares (VWAP 731.878 vs RTH-only 731.885) — negligible.
- `px` = last completed bar close; dev = (px − vwap)/vwap; band 0 → "bull" if dev ≥ 0 else "bear" (612-617). Shorts allowed only when not bull (695). Error or no bars → no filtering (fails open, 638-640). Blocks trades only; does not size or set direction. Logged once per entry-window cycle (22/day).

### 7b. Shadow gate — log-only, new
- Last 2 bars must both be beyond a ±0.10 % band in the trade's direction (162-175, 618-631, 720-726).

### 7c. Day-level stance (regime.js → regime.json) — NOT APPLIED (ORB_NEWS_REGIME=false in all bots since 11-23 14:40)
- 08:55 ET. Inputs (Alpaca): news last 18 h (≤ 200), SPY daily close vs SMA20, VIXY vs SMA10, USO 5-day % (regime.js:66-68, 184-206).
- Components (regime.js:226-303): news = clamp(−(riskOff − riskOn)/2, ±3) from keyword lists on "macro" headlines (no ticker, ≥ 5 tickers or index/macro ticker; analyst/earnings boilerplate dropped); trend ±1.5; vol −1.5 if VIXY > SMA10 by >10 %, +0.5 if < −10 %; oil −1 if USO 5d > +5 %, +0.5 if < −5 %.
- Stance (306): ≥ +2 long_only, ≤ −2 short_only, else both; never "flat" automatically. Gate can only narrow env flags; stale/missing file → both (regime-gate.js:38-69).
- News component has been 0 since 11-18 (0 of 200 headlines pass the filter); 11-30: both, score −1.5. Comment says news is "damped by /3" (regime.js:224) but the code divides by 2 (257). Weights are explicitly "NOT VALIDATED" (regime.js:33-38).

## 8. News context (newsContext.js) — built, never run live

- Source: Alpaca news API (Benzinga) `GET /v1beta1/news?symbols=SYM&start=now−24h&limit=15&sort=desc` (newsContext.js:12, 17-34).
- Scoring: **LLM** — Anthropic Messages API, `model = NEWS_MODEL || "claude-haiku-5-5"` (a valid current model ID, Claude Haiku 5.5, per the Claude API reference), `max_tokens: 100`, `anthropic-version: 2023-06-01`; prompt asks for the net company-specific catalyst as an integer −2..+2 + ≤ 12-word reason, JSON only (newsContext.js:13, 36-73). No keyword sentiment here (keywords are only in regime.js).
- Fails open: no `ANTHROPIC_API_KEY` or any error → score 0 (37-39, 76-88).
- Used by: `scan.js` (writes NewsScore/NewsWhy) and `stockbot.js` at signal time via `liveNewsScore()` (per-symbol per-day cache `../.news-cache`, refreshed if > 15 min old, re-rated only on a new headline; 102-124; stockbot.js:741-752).
- Affects only entry vetoes: default `ORB_NEWS_GATE=log` → prints "would veto" and trades; `veto` blocks when econDir × score ≤ −2 (e.g. shorting into a +2 catalyst). Never sizes or sets direction.
- Status: no `.news-cache/`, the watchlist has the old 7-column header and rows, 0 news lines in any log → the code has never run in a session.

## 9. Logging (what can and cannot be measured)

- **`bot X/stock-trades.csv`** (env `STOCK_TRADELOG`): `Date,Time(ET),Symbol,Side,Action,Qty,Price,Notional,Reason,OrderID` (stockbot.js:304-308).
  - ENTRY (929-933): cycle time (not fill time), fill qty, fill avg price, notional, reason `ORB short stop<OR high> tgt<target>` (C/F) or `… trail<dist>` (B), parent order id — **empty for B** (`orderId` is only set in the bracket branch, 824/909). For B the logged "stop" is the OR high, which was never sent.
  - EXIT (476, 992): qty, VWAP of exit-side fills in the last 12 h, reason from the filled order type (`target`/`stop`/`trail-stop`/`exit`, `-partial`, `eod-flatten`, `stranded-flatten`; flatten.js writes `manual-flatten`), no notional, no order id, no P/L column, no fees.
  - Known gaps: exits missing when a flatten found the position "already closed by another exit" (C SMCI 11-24; F SNDK, ANT 11-24) and for overnight covers (C RIG; F NVDA, RIG); a partial exit with no fill record is booked at the entry price (F SMCI 11-24 "exit-partial 34 sh @ 22.58, P/L $0.00"). Broker fills are the source of truth (README.md:94-104).
- **`bot X/stockbot.log`**: per cycle header (time ET, tag, open/closed, flags; 385-387); equity/cap line (592-594); SPY regime line with px, VWAP, dev %, band and call (633-637, 09:45–11:30 only); day stance (648); vetoes (705-715); target-cap line with R and ATR distances (897); ENTER (qty, fill, stop, tgt/trail, risk, sector; 934-936); EXIT with P/L and running day P/L; flatten/stranded failures; new log-only gates.
- **`bot X/stock-state.json`** (env `STOCK_STATE`): today's `entered` {side, qty, entry fill, stop, target or trail, risk, exitedQty, carried}, `exited`, `realizedPnl`, `shortable`, `equity` — overwritten each day, no history.
- **`watchlist.csv`**, **`scan.log`** (printed list), **`flatten.log`**, root **`regime.log`**, **`regime-history.csv`** (one row per regime run: stance, score, components, inputs), **`regime.json`**, **`watchdog.log`**.
- **`.bar-cache/<SYM>-5Min-<date>-<bucket>.json`**: raw IEX bars as each cycle saw them (300 files); written only inside the entry window, so price paths stop at ~11:25 ET — no post-11:30 path for MFE/MAE or vetoed-signal counterfactuals.
- **Dashboard** (`dashboard/server.js`): broker equity, positions, orders (today only), 1-month daily portfolio history; pairs CSV rows into round trips.
- Not recorded anywhere: signal (bar-close) price vs fill, fill timestamps, OR low/width (recomputable from the cache), ATR at entry for B/F, slippage on stops/targets, MFE/MAE, fees, which filter vetoed what as structured data.

## 10. Differences between bot b, bot c and bot f

- Code identical (`cmp` SAME on all shared files); `.env.example` identical in all three (md5 8cc4355d9c724b8c48ea5dc1cb242991). Differences live only in `.env` (not read), READMEs, logs/state and `bot b/test-alpaca.js`.

| parameter | bot b | bot c | bot f |
|---|---|---|---|
| ORB_TRAILING | true | false | false |
| Stop | trailing max(2×ATR5m, 2 %) | OR high | OR high |
| Target | none | min(1.25R, 2×ATR5m) | 5R (no cap) |
| ORB_R / ORB_TARGET_ATR_MULT | unused | 1.25 / 2 | 5 / 0 |
| ORB_TRAIL_ATR_MULT / MIN_PCT | 2 / 2 % | — | — |
| Shares per signal | 1.0–2.7× C/F, median 2× (sized on trail) | base | base (same as C) |
| Flag history | longs + day stance on until 11-23 14:40 | day stance on until 11-23 14:40 | started 11-23 15:35, already off |

- Same everywhere (proven by logs): short-only, 15-min OR, 09:45–11:30 window, $50 risk, min($5,000, 7 % equity) cap, SPY band 0, day stance off, identical watchlists and identical 9 entries.
- Intentional A/B: yes — "three exit variants of one short-only entry" (README.md:37). **C vs F is clean** (same signal, qty and stop; target only). **B is confounded**: it changes stop width, target and position size at once.
- Doc drift: bot b/README.md:13-17 (ORB_LONGS true, trail min 1 %), bot c/README.md ("fixed 2R"), bot f/README.md:20 ("15:55 flatten"; code is 15:50), README.md:144 ("R × range"; code uses R × (signal px − stop)), stockbot.js:18-20 (target cap "default 1"; code 2).

## 11. Weaknesses

### 11.1 Logic bugs and config traps
1. **`ORB_LAST_ENTRY=15:30` in `.env.example:65` parses to 15** (`parseInt`, stockbot.js:201) → `now.min > 15` always → a bot set up from the example never enters, with no log line (547-550). Running bots use the default 690.
2. **No fresh-break or extension limit** (698-704): entries can come long after the break and far below the OR low; risk/share grows (SNDK 11-24: 6.63 = 1.34 × OR width), which is why C's ATR-capped targets shrank to 0.38–0.99 R.
3. **B unmanaged-position paths** (827-868): if the trailing-stop submit throws after the market entry filled, the position has no stop and is never written to `state.entered`, so only the 15:50 flatten closes it; if `waitFill` times out unfilled, a trailing buy-stop is still sent with no position behind it.
4. **Exit P/L reconciliation** (461-471): VWAP over all exit fills in 12 h (mixes earlier partials); no fill found → exit = entry → P/L 0. `realizedPnl` feeds the kill switch, so misbooked losses weaken it.
5. **Kill switch counts realized P/L only** (553) and only gates entries; 4 × $50 nominal risk already exceeds $150.
6. **Min 1 share** (804) lets risk exceed $50 when risk/share > $50.
7. **Sector map is hand-written** (229-238): 7 of 9 shorts were one semis/Nasdaq-beta bet and `ORB_MAX_PER_SECTOR` never fired; the wider beta-cluster cap is log-only.
8. **State file written non-atomically** (302); a corrupt file loads as a fresh day (294-300), resetting one-trade-per-symbol and the kill switch (the caches use tmp+rename, state does not).
9. **False "ANOTHER INSTANCE" alert** after 3 dead order ids (1138, 1143-1153) when the real cause is repeated broker rejections.
10. **ATR mixes sessions** (334-344): last 14 TRs of a 24 h IEX window, so at 09:50–10:30 it blends opening bars with thin pre-market bars (SNDK 11-24 10:20: 10 RTH + 4 pre-market TRs, ATR 1.27 vs 1.42 RTH-only). B's stop and C's target depend on IEX pre-market sparsity.
11. **News module (not yet live)**: `max_tokens: 100` with a model that runs adaptive thinking by default, and no `stop_reason` check → a truncated reply silently becomes score 0 (newsContext.js:63-72); the intraday call is awaited inside the entry loop (stockbot.js:743, up to 10 s + 20 s per breaking name) before the order; the watchlist header is not rewritten when rows grow to 9 columns (scan.js:134-136).

### 11.2 Stale data and look-ahead
- Live path: no look-ahead found — decisions use completed bars only [cache]. No staleness check on the last bar's timestamp (687); did not occur in the 300 cached files.
- Shared cache: the first fetch in each 5-min bucket is reused by all bots (361-380); an empty or short response is cached for everyone.
- Scanner: falls back to `prevDailyBar` when the latest session's IEX volume < 1M (scan.js:35-38) → stale metrics after half-days (SOXS 11-30 used 11-25 data); runs on holidays.
- Research-level look-ahead/overfitting: the 2×ATR cap (63 in-sample entries; stockbot.js:876-886), scanner list removals (143 trades; scan.js:125-129), SKIP_INVERSE (38 trades; 273-276) and F's design (in-sample backtest over a falling-SPY window; bot f/README.md:28-40) were all tuned on the same forward-test data. **F's live rule ≠ its backtest**: backtest = first 5-min close below the OR, stop = entry + 1 range height; live = any close below 09:50–11:30, stop = OR high (wider by OR low − entry), plus SPY gate and caps.

### 11.3 Races and error handling that can leave positions unmanaged
- TIF-day protection (alpaca.js:144, 159, 173, 185): anything that survives the flatten is naked overnight; the GTC protect stop is log-only.
- The EOD branch runs before the `is_open` check (489 vs 506) and `flattenAt` is only computed while open (393): after a failed early-close flatten the next attempt is 15:50 on a closed market (as on 11-27 15:50/15:55/16:00). After-hours closes can leave queued orders that the next session's per-symbol cancel removes (a plausible contributor to the "canceled" 11-30 09:30 sweep).
- `main()` aborts the whole cycle on an un-retried error (1197-1200); a network failure at 15:50 skips that flatten (backups 15:55, 15:57, 15:59, 16:00, all on the same Pi). `timeout 600` can kill a cycle mid-flatten; `flock -n` silently skips overlaps.
- `flatten.js` cancels all account orders first (flatten.js:138); if a close then fails, the remaining positions have lost their stops.
- B has a ~15 s unprotected window between entry fill and trailing-stop submit (839-863).

### 11.4 Timezone, DST, calendar
- Good: all session logic uses `Intl` America/New_York (stockbot.js:278-291; scan.js:26-28; regime.js:93-109; flatten.js:46-55); pi-cron.sh matches ET wall time.
- `sessionVWAP` anchors at UTC midnight (strategy.js:49-51) — DST-dependent and not an RTH VWAP; harmless today only because IEX bars stop ~16:30 ET.
- Holidays and half-days: early-close handling exists only in untested 11-30-evening code; scan.js and flatten.js run on holidays.

### 11.5 Stops that gaps can skip
- C/F stop is a plain stop → market (alpaca.js:162) at the exact IEX OR high, no buffer; slippage on jumps, and overnight there is no stop at all (11-27→11-30: NVDA closed 1.64 (C) / 2.41 (F) per share beyond the stop, per REPORT-PI-2026-11-30.md §6).
- B's trail is tight (typically 0.4–0.6 of the OR stop distance; 8 of 9 entries) and its share count up to 2.7× larger (median 2×), so any gap past the trail costs more.
- The universe includes 3× leveraged ETFs (SOXL, TQQQ, KORU) that gap about 3× their underlying.

### 11.6 Paper fills vs live fills
- Market, stop and trailing fills at simulated quotes with no impact or queue; take-profit limits fill at touch, so C's target fills are optimistic.
- No borrow model: `shortable` only, no `easy_to_borrow`/HTB/locate/fees.
- **SSR (Rule 201) not handled**: 2 of 9 signals were market short sells in a stock already ≥ 10 % below its prior close (SNDK 11-24: 77.19 vs 87.45 = −11.7 %; SNDK 11-25: 69.06 vs 77.91 = −11.4 %; prior close = watchlist Price, an IEX close). Live, short sales would then be allowed only above the national best bid, so these fills are not reproducible.
- Paper partial fills on close orders (40/41, 10/11, 6/8) produced the P/L artifacts above. No regulatory fees on paper sells. No PDT check (would bind live below $25k). IEX-only signals: SIP data would give different OR levels, breaks and SPY VWAP.

### 11.7 Magic numbers without stated rationale
11:30 last entry (201); 15:50 flatten (202); 15-min OR (104); $50 risk (106); 4 positions (176); 2 per sector (177); $150 daily loss (178); 0.5 min-risk fraction (179); 2×ATR trail and B's 2 % floor (186-187 + .env); C's R = 1.25 (only in .env; READMEs say 2R); F's R = 5; ATR period 14 on 5-min bars (334); 3 % protect stop (197); 0.10 % / 2-bar shadow gate (169-174); cluster max 2 (256); news veto 2 / 15 min / 24 h / 15 headlines (222-223; newsContext.js:12, 21); scanner $5–500, 1M IEX volume, 3 % range, 15 % prior move, top 3+3 (scan.js:15-23, 123-124); regime weights and ±2 threshold (regime.js:68, 257-306); waitFill 25 × 600 ms; retries 3 × 0.8 s. Values with a stated rationale (2×ATR cap, $5,000 notional, inverse skip, list removals) rest on small in-sample samples.

### 11.8 Measurement validity
- B, C and F trade the same signals → 9 independent observations, not 27; their P/Ls are highly correlated, so compare them paired per signal.
- Runtime flags changed with no code or README trace (11-23 14:40), and the code changed after the last session (11-30 22:50) → the next sample runs a different program.
- The CSV misses exits; use broker fills.
