# ORB bots: measured performance and loss sources (B, C, F)

Status: complete as of 2026-11-30. Built from local files only: no API calls, no `.env` read, no bot runs.
Scripts and raw outputs: `/tmp/claude-1000/-home-admin-trading-bot/9763a86b-c7ce-4dea-9d26-11d63f354438/scratchpad/perf/`
(`parse_bots.py`, `build_trades.py`, `analyze.py`, `drivers_ops.py`; the scratch folder can be wiped on reboot, so the
trade list and full tables are also copied into the appendices below).

Labels: **[broker]** = Alpaca figures (saved dashboard snapshot of 2026-11-30 21:57 UTC, or figures quoted from earlier
broker-reconciled reports: README, POSTMORTEM-2026-07-28, REPORT-PI-2026-11-30). **[log]** = `stock-trades.csv` +
`stockbot.log`. **[derived]** = arithmetic on those. R = P/L ÷ initial risk, where initial risk = qty × distance from the
entry fill to the protective order at entry (C/F: the opening-range stop; B: the trailing-stop distance).

## Headline metrics

Resolved trades = every entered share has a logged exit with a price. P/L per exit is the bot's own logged figure
(computed from broker fills). Win = P/L > 0.

| Bot | Broker net since start [broker] | Resolved trades [log] | Win rate (95% Wilson) | Avg win | Avg loss | Payoff | Win rate needed to break even | Profit factor | Expectancy | Logged P/L (resolved) | Max drawdown [log] | Longest losing streak | Trades per active day | Days traded / days the bot ran |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| B (trailing stop; long+short to 11-23, then short only) | **−$1,157.14** | 283 (101 W / 179 L / 3 flat) | 35.7% (30.3–41.4%) | $24.64 | −$21.58 | 1.14 | 46.7% | 0.64 | −$4.86 / −0.10R | −$1,374.37 | −$1,515.58 | 13 | 2.53 | 82 / 112 (73%) |
| C (bracket: OR stop + target; short only) | **−$877.11** | 135 (64 / 70 / 1) | 47.4% (39.2–55.8%) | $26.39 | −$39.33 | 0.67 | 59.8% | 0.61 | −$7.88 / −0.17R | −$1,063.78 | −$1,063.78 | 7 | 1.21 | 63 / 112 (56%) |
| F (bracket, ~5R target, hold to stop or EOD; short only; Pi only) | **−$265.99** | 5 of 9 (0 / 5 / 0) | 0% (0–43%) | — | −$29.55 | — | — | 0.00 | −$29.55 / −0.61R | −$147.74 | −$147.74 | 5 | 1.0 (1.8 entries) | 4 / 5 |
| **Combined** | **−$2,300.24** | 423 (165 / 254 / 4) | **39.0% (34.5–43.7%)** | $25.32 | −$26.63 | 0.95 | 51.3% | **0.62** | **−$6.11 / −0.13R** | −$2,585.89 | −$2,698.84 | 16 | 3.78 | 82 / 112 (73%) |

Period: B and C 2026-06-08 → 11-30 (112 market days on which the bot ran at least one open cycle); F 11-24 → 11-30.
Broker net per logged entry: B −$3.81 (304 entries), C −$5.38 (163), F −$29.55 (9). On $100k accounts the drawdowns are
1.1–1.5%; the money at stake is small, but every view of the data is negative.

## Bottom line

1. **No configuration has shown an edge.** Both long-running bots lose about 0.1–0.17R per trade, and the 95% intervals
   on expectancy just exclude zero (B −0.10R ± 0.10, C −0.17R ± 0.16). B wins 36% but needs 47%; C wins 47% but needs 60%.
2. **B (trailing stop) bleeds through fast stop-outs.** Trades that ended within 30 minutes (all bots, mostly B):
   89 trades, 15 winners (17%), −$1,578. Trades held more than 4 hours: 122 trades, 57% winners, profit factor 1.91, +$712 (all bots combined).
   B's long sleeve alone lost −$1,127 (139 trades, PF 0.43) against −$248 for its shorts (PF 0.87).
3. **C's losses are dominated by positions left open overnight.** 18 logged multi-day holds lost −$857, which is 81% of
   C's logged resolved loss. 10 of them were closed by the next-session sweep at an average of −1.82R (worst SOXS
   10-29 → 10-30, −$282.80 = −5.65R). Not in the log: SMCI 06-16 → 06-22, −$355.67 [broker, README]. Intraday, the bracket
   stops held: only 1 intraday loss in the whole history was worse than −1.25R.
4. **C's target geometry cannot pay.** From 08-26 the target is 1.25R capped at 2×ATR (5-min). In Jul 29–Nov 19 C won
   58% of trades with a payoff of 0.43, so it needed about 70% to break even.
5. **Losses cluster by day and by sector.** B had 33 days with 3 or more losing trades, which account for 66% of its red-day
   losses. Semis / Nasdaq-beta names: 179 trades, PF 0.54, −$1,534. Inverse ETFs: 36 trades, PF 0.29, −$640 (now skipped).
6. **Execution slippage is not the problem in paper.** Bracket stop fills landed on average +0.001R beyond the stop
   (−$0.44 in total over 34 fills). Entry fills averaged +0.02R worse than the signal price (−$77 over 86 entries).
   Paper fills are simulated, so live slippage would be worse.
7. **The logs are not the source of truth.** 54 of 476 entries have missing or partial exits, and 21 have exits logged at
   $0.00 because no fill was found. The logged total differs from the broker by +$212 (B), +$119 (C) and −$118 (F).
   From August onward the log reconciles with broker daily equity to within cents; June and July are the weak period.

---

## 1. Sources (step 1)

| Path | Date range | Contents and quality |
|---|---|---|
| `bot b/stock-trades.csv` | 2026-06-08 .. 11-30 | 628 rows: 304 ENTRY (150 long, 154 short), 324 EXIT (trail-stop 245, eod-flatten 41, trail-stop-partial 35, stranded-flatten 3). Mixed CRLF/LF line endings. Order ids are empty for B |
| `bot c/stock-trades.csv` | 2026-06-08 .. 11-30 | 325 rows: 163 ENTRY (all short), 162 EXIT (eod-flatten 44, target 34, stop 30, exit 28, exit-partial 16, stranded-flatten 10). Has the bracket order id |
| `bot f/stock-trades.csv` | 2026-11-24 .. 11-30 | 15 rows: 9 ENTRY, 6 EXIT (stop 3, eod-flatten 2, exit-partial 1) |
| `bot b/stockbot.log` | 2026-06-05 .. 11-30 | 19,583 lines, 6,506 cycles. Each 5-min cycle has a header with the time and flags, then ENTER lines (qty, fill, stop, trail or target, risk $, sector), EXIT and flatten lines (qty, price, P/L, running day P/L), the SPY-vs-VWAP regime line, the day-stance line, vetoes, skips and errors. One line per CSV row (304 / 324 match exactly). Contains a 135-byte NUL block at 2026-09-09 ~13:25 ET |
| `bot c/stockbot.log` | 2026-06-05 .. 11-30 | 18,546 lines, 6,510 cycles, same format. 134-byte NUL block at the same moment |
| `bot f/stockbot.log` | 2026-11-23 .. 11-30 | 1,110 lines, 401 cycles |
| `bot */watchlist.csv`, `bot */scan.log` | B/C 06-08 .. 11-30, F 11-24 .. 11-30 | Daily scan: category, price, prior-day % move (close-to-close), prior-day range % of open, prior-day volume. No news-score column was ever written. No gap %, no relative volume, no opening-range values |
| `bot */flatten.log` | undated | `flatten.js` backup-flatten output (Pi era plus one older C entry: MRVL(-2) still open). No fills |
| `bot */stock-state.json` | today only | today's entered/exited state |
| `regime-history.csv`, `regime.log`, `regime.json` | 2026-07-29 .. 11-30 | daily stance (both / short_only / long_only) and its inputs; applied by B and C from 07-29 to 11-23 14:35 |
| `watchdog.log` | 2026-11-23 .. 11-30 | open/close health checks; flags C/F NVDA and RIG still open after the 11-27 half-day close |
| `.bar-cache/*.json` | 2026-11-24 .. 11-30 | 5-min bar snapshots, often ending mid-morning; too short for MFE/MAE work |
| `…/fb0435be-…/scratchpad/state_snap.json` (earlier session) | snapshot 2026-11-30 21:57 UTC | saved dashboard state: per-account equity, net since start, daily equity 10-31 .. 11-27, today's orders and fills. The only broker data on this machine |
| README, `POSTMORTEM-2026-07-28.md`, `POSTMORTEM-BOT-A.md`, `BOT-REPORT.md`, `REPORT-PI-2026-11-30.md` | — | earlier write-ups; their broker-reconciled figures are quoted here where marked |
| `archive/swing/` | to 2026-10-28 | retired swing bot (Bot E, −$271.83, which is why F starts at $99,728.17). Not ORB; not analysed |
| `~/.pm2/logs`, `/var/mail` | — | do not exist / empty |
| `journalctl --user`, `journalctl -u cron`, `-u trading-dashboard` | Pi era | only sshd, crontab, sudo and the dashboard start banner. Bots log to their own files |
| Claude session transcripts (`~/.claude/projects/…`) | 11-30 only | mention fill fields only in code discussions; no broker fill ledger |

Not on this machine (per README): `archive/bot-a-orb/`, `backtest/`, and the Windows-era broker fill reconstructions.

## 2. Trade list reconstruction (step 2)

Method: every CSV row was matched to its log line (same day, symbol, action; all matched except one). Entries and exits
were then walked per symbol in time order, so partial exits and multi-day holds stay attached to their entry. Per-exit
P/L is the bot's logged figure where the line has one, otherwise (exit − entry) × qty × side. Context fields joined per
trade: SPY-vs-VWAP deviation and call at the entry cycle, the day stance (log line and regime-history.csv), equity, the
target-cap line, scanner category, prior-day move, prior-day range, price, OR-stop distance (as a % of price), sector
and beta-cluster membership, and an inverse-ETF flag. Gap %, relative volume, the opening-range high and low, and a
news flag were never logged (proxies used: prior-day move, prior-day range, OR-stop distance).

| Bot | Entries | Resolved | Partially exited | No exit logged | Orphan exit (no entry line) | Trades with a $0.00 "no fill found" exit | Logged P/L, all exits | Broker net | Gap (broker − log) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| B | 304 | 282 | 9 | 13 | 1 (ONDS 09-02, +$16.50) | 7 | −$1,368.94 | −$1,157.14 | +$211.80 |
| C | 163 | 135 | 13 | 15 | 0 | 13 | −$995.64 | −$877.11 | +$118.53 |
| F | 9 | 5 | 0 | 4 | 0 | 1 | −$147.74 | −$265.99 | −$118.25 |

Reconciliation by era (E1 06-08..07-27 on Windows; E2 07-28, the duplicate-order day; E3 07-29..11-19 on the laptop with
the day-stance gate; E4 11-23..11-30 on the Pi):

| Bot, era | Entries | Incomplete | $0.00 exits | Logged P/L | Broker | Gap | Note |
|---|---:|---:|---:|---:|---:|---:|---|
| B E1 | 150 | 5 | 6 | +$61.33 | −$52.84 [README] | −$114.17 | log win rate 37.9% vs broker 38.0%: good agreement |
| B E2 | 7 | 0 | 0 | −$84.56 | −$162.74 [postmortem] | −$78.18 | two schedulers doubled every order; this log holds one instance's half |
| B E3+E4 | 148 | 17 | 1 | −$1,362.21 | −$941.56 [derived] | +$420.65 | 17 trades with no exit logged (laptop asleep); November matches daily equity to within $0.40 per day |
| C E1 | 80 | 18 | 11 | −$176.29 | −$36.42 [README] | +$139.87 | weakest period: entry logged at the signal price, exits missing, SMCI −$355.67 not logged |
| C E2 | 4 | 0 | 0 | −$139.32 | −$286.68 [postmortem] | −$147.36 | doubled orders |
| C E3+E4 | 79 | 10 | 2 | −$680.03 | −$554.01 [derived] | +$126.02 | includes the unlogged SMCI 11-24 (−$7.90 implied) and RIG 11-30 (−$32.37) |
| F E4 | 9 | 4 | 1 | −$147.74 | −$265.99 | −$118.25 | SNDK + ANT 11-24 (−$37.79 implied), NVDA −$47.93 and RIG −$32.37 11-27 → 11-30 [broker] |

So the trade-level statistics below are close to the broker for B in every era and for C from August on. For C in June
and July they are rough.

The full per-trade list (476 entries plus the orphan exit) is in Appendix B.

## 3. Metrics by era (step 3)

| Sample | Trades | Win rate (95% CI) | Payoff | Break-even WR | PF | Expectancy | Total [log] |
|---|---:|---|---:|---:|---:|---:|---:|
| B E1 Jun 08–Jul 27 (long+short, trail sized off the OR stop) | 145 | 37.9% (30.4–46.0%) | 1.62 | 38.1% | 1.03 | +$0.23 / +0.01R | +$33.54 |
| B E2 Jul 28 | 7 | 28.6% | 0.45 | 69.1% | 0.18 | −0.43R | −$84.56 |
| B E3 Jul 29–Nov 19 (day stance on; trail-based sizing from 08-26) | 122 | 34.4% (26.6–43.2%) | 0.93 | 51.9% | 0.49 | −$9.42 / −0.20R | −$1,149.57 |
| B E4 Nov 23–30 (short only) | 9 | 22.2% | 0.49 | 67.2% | 0.14 | −0.39R | −$173.78 |
| C E1 (2R target) | 62 | 41.9% (30.5–54.3%) | 1.06 | 48.5% | 0.77 | −0.08R | −$234.31 |
| C E2 | 4 | 0% | — | — | 0.00 | −0.68R | −$139.32 |
| C E3 (1.25R capped at 2×ATR from 08-26) | 62 | 58.1% (45.7–69.5%) | 0.43 | 69.9% | 0.62 | −$8.72 / −0.19R | −$540.49 |
| C E4 | 7 | 28.6% | 0.59 | 63.1% | 0.23 | −0.45R | −$149.66 |
| F E4 | 5 | 0% | — | — | 0.00 | −0.61R | −$147.74 |

The only roughly break-even block is B in June–July (both sides, trail initially sized off the OR stop). Everything since
the 08-26 changes has been worse. Sensitivity check: dropping trades with a $0.00 exit changes nothing material
(combined 404 trades, 38.9% win rate, PF 0.60, −0.14R).

## 4. Where the results come from (step 4)

Combined resolved trades (n = 423) unless stated; per-bot tables are in Appendix A.

| Cut | Best group | Worst group | Reading |
|---|---|---|---|
| Exit class | targets: 33 trades, +$1,123 (+0.74R); EOD flatten: 73, PF 1.73, +$314 | trail-stop: 259, PF 0.55, −$1,664; stop: 33, −$1,509 (−1.00R); stranded sweep: 13, −$995 (−1.58R) | the money is made by trades that survive to a target or to the close |
| Long vs short | short: 284, PF 0.70, −$1,459 | long (B only): 139, 29% WR, PF 0.43, −$1,127 | longs were the worst sleeve; switched off on 11-23 |
| Entry time | 11:00–11:30: 35, PF 1.57, +$169; 09:45–09:59: 145, PF 0.92, −$153 | **10:00–10:29: 183, 33% WR, PF 0.40, −$2,086** | the 10:00–10:30 entries account for 81% of the combined logged net loss (the 09:30–09:45 bucket is empty because the OR is 15 minutes) |
| Day of week | Tue: PF 1.05, +$49 | Fri: PF 0.39, −$1,087; Thu −$742; Mon −$653 | probably noise at this n |
| Entry price | $50–100: PF 0.97; <$10: PF 0.88 | $25–50: 67 trades, PF 0.31, −$1,192; $10–25: −$955 | — |
| OR-stop distance (range-width proxy) | 1–2% of price: PF 0.81 | 3–5%: 145 trades, PF 0.56, −$1,181 | wide ranges lose most in $; no bucket is positive |
| Prior-day move (gap proxy) | 7–12%: PF 0.70 | <7%: PF ~0.58 | flat across buckets |
| Side vs the prior-day move | against it (fading yesterday's move): 213, PF 0.79, −$630 | **with it (continuation): 209, PF 0.48, −$1,972** | shorting yesterday's losers (and buying yesterday's winners) did worst |
| Prior-day range | 5–10%: PF 0.70 | ≥20%: 12 trades, 1 winner, −$387 | extreme-range names are toxic |
| SPY vs VWAP at entry (in the trade's favour) | ≥0.25%: 67, PF 1.13, +$92 | 0.10–0.25%: 157, PF 0.38, −$2,131 | not monotonic; the shadow gate (≥0.10% for 2 bars) is untested on this split |
| Day stance (regime-history.csv) | none / before 07-29: PF 0.83 | short_only days: 54 trades, 30% WR, PF 0.21, −$1,116 | the stance did not pick good days; short_only days were the worst |
| Scanner category | High Volatility: PF 0.73 | Most Active: PF 0.45 | — |
| Inverse ETF | — | 36 trades, 28% WR, PF 0.29, −$640 | now skipped by default (`ORB_SKIP_INVERSE`) |
| Beta cluster | other: 243, PF 0.69 | semis / Nasdaq-beta: 179, PF 0.54, −$1,534 | concentration in one factor |
| Holding time | >240 min: 122, 57% WR, PF 1.91, +$712 | ≤15 min: 39, 1 winner, −$906; 16–30 min: 50, PF 0.27, −$672; overnight: 24, −$844 | fast stop-outs and overnight holds are the two loss pools |
| Symbols | B best: ITUB +$53, KEEL +$51 (5 trades) | B worst: INTC −$186 (25 trades), NVD −$104, SOXS −$100, IBIT −$96; C worst: INTC, SOXS, MRNA, SOXL | dominated by semis and inverse ETFs |
| Month | B Jul +$101 (its only positive month); C Jul +$58, C Oct +$17 | B Aug −$462, Sep −$292, Oct −$315, Nov −$329; C Jun −$361 | B degraded after the 08-26 sizing change |

News flag: not available. The per-symbol news gate never logged a "fights news" line, and the watchlist has no score column.

## 5. Loss drivers, quantified (step 5)

Gross loss of resolved trades: B −$3,863, C −$2,753, F −$148, combined −$6,764.

| Driver | Evidence | $ (share of that bot's gross loss) |
|---|---|---:|
| **Fast stop-outs (false breakouts), B** | B losers stopped within 15 min of entry: 37 trades; within 16–30 min: 33 more | −$905 (23%) + −$787 (20%) |
| **Overnight / stranded holds, C** | 14 C losers held past the close; 10 closed by the next-day sweep at −1.82R on average; loss beyond −1R on all 24 logged overnight holds −$484. Unlogged: SMCI 06-16 → 06-22 −$355.67 [broker], RIG 11-27 → 11-30 −$32.37 [broker] | −$992 (36%) logged, ≈ −$1,380 with the unlogged ones |
| Long sleeve (B, to 11-23) | 139 longs, 29% WR | −$1,127 (29% of B) |
| Stops after 30+ min (normal 1R stops) | B 100, C 26, F 3 | −$3,351 (50% of combined) |
| Losers carried to the EOD flatten | C 25 trades, B 7, F 2 | −$430 (6%); the EOD class overall is profitable (+$314) |
| Inverse ETFs | 36 trades | −$640 (9%) |
| Clustered losing days | B: 33 days with 3+ losers = −$1,836 (66% of its red-day losses); C: 8 days = −$1,097 (45%). Semis/Nasdaq-beta days with 2+ losers: B 20 days −$892, C 7 days −$963 | — |
| Daily loss cap breached | C 10-30 −$282.80, 11-09 −$276.16, 08-25 −$189.73, 06-08 −$153.52. Three of the four were next-session sweeps of stranded positions, which the cap cannot stop | — |
| Oversized positions | 07-28 duplicate schedulers doubled every position (broker loss 1.9–2.1× the logged loss). 5 flattens closed more shares than the bot had recorded (e.g. B WULF 07-15: 38 vs 13). Intraday losses worse than −1.25R: only 1 trade in the whole history | B −$78, C −$147 extra on 07-28 |
| Stop slippage | 34 bracket stop fills: mean +0.001R beyond the stop, worst +0.03R. Paper fills are simulated | −$0.44 |
| Entry slippage | signal price recovered from the bracket geometry (target = signal − R×(stop − signal)) on 86 uncapped C/F entries: mean +0.021R adverse (58 adverse, 28 favourable). The signal itself comes from bars that are about 15 minutes delayed | −$77 |
| Stops gapped through | no intraday case; the overnight sweeps above are the gap risk (SOXS −5.65R, SOXL −2.39R, DRAM −1.78R, MRNA −1.75R, CRWV −1.67R) | in the overnight row |
| C target too close | C targets: 33 fills at +0.74R vs 30 stops at −1.00R. In E3 the 1.25R / 2×ATR target gave a 0.43 payoff against a 58% win rate | structural |

Order of impact: (1) B's quick trail-stop exits and its long sleeve; (2) C's overnight and stranded holds; (3) the
10:00–10:30 entries and the semis cluster, where losses arrive several at a time; (4) C's target geometry.
Slippage is negligible on paper.

## 6. Data-quality and operational problems (step 6)

| Problem | Count | When / example |
|---|---:|---|
| Entries with no exit logged | B 13, C 15, F 4 | B 08-03 NVDA, 08-04 SNAP, 08-05 SNAP/NOK, 08-14 ACHR/NU, 08-17 SNXX/SPCX/DRAM, 09-09 SPCX, 10-29 SPCX, 10-30 AMZN/SOFI (laptop asleep or the next session's state reset). C 06-09 MRVL/NOK/KEEL (close "accepted" after the bell), 06-16 SMCI/ONDS (504 timeouts at the flatten), 07-09 NVDA/DRAM, 08-05 PATH/SNAP/NOK/TQQQ, 08-14 SMCI, 10-23 T, 11-24 SMCI, 11-27 RIG. F 11-24 SNDK/ANT, 11-27 NVDA/RIG |
| Entries only partially exited | B 9, C 13 | e.g. B 06-08 SOXS: 118 entered, 7 logged at the flatten (111 trail-stop shares never logged); C 07-07 OPEN 357 entered, 49 never logged |
| Exits logged at P/L $0.00 (no fill found, price = entry) | 21 trades (B 7, C 13, F 1) | mostly EOD remainders, e.g. C 07-07 JOBY/OPEN, 07-10 MARA/OPEN, 09-23 NOK 224 shares; F SMCI 11-24 |
| Flatten closed more shares than recorded | 5 | B WULF 07-15 (38 vs 13), B INTC 07-31, C BITO 06-25, C KEEL 06-29, C SOFI 07-31 |
| Negative quantity in exit rows | 2 | B 06-08 INTC −1, MRVL −2 (logged the broker's remaining qty) |
| Exit reason mislabelled | 1 found | C MRVL 06-08 logged "target" at −$40.38 (price-inferred reason, since fixed) |
| Exit with no entry line | 1 | B ONDS 09-02 +$16.50 (entry line lost) |
| CSV / log disagreement | 1 | C SOXS 06-08: CSV 18:52 @ 5.72, log 16:00 @ 5.67 |
| CSV write failed (file locked by OneDrive) | 1 | B 09-02 |
| Log corruption | 2 | NUL blocks in the B and C logs at 2026-09-09 ~13:25 ET |
| Cycles killed by network errors | 365 per bot (B, C) | "fetch failed" 213 + clock "fetch failed" 152, 06-17 .. 11-23; plus Alpaca 500 / timeout 10 (B) and 7 (C) |
| Short orders rejected at the broker | B 159, C 151 "cannot be sold short"; B 9, C 19 "account is not allowed to short" | SQQQ ×99 (C) / ×69 (B), TSLL ×52 / ×31, all 06-10 .. 06-12, before the latch; account block on 07-23 |
| Flatten failures | "close not confirmed" B 57, C 87, F 10; 403 held_for_orders B 10, C 23; 404 position not found B 14, C 19; 504 timeouts C 9 (06-16); FLATTEN FAILED alerts B 42, C 43, F 5 | 06-08 .. 11-30 |
| Positions found stranded at the next session | B 8, C 11, F 1 events; still stranded after retry 5 / 5 / 1 | 08-04 .. 11-30. Worst: C SOXS −$282.80 (10-30), C 11-09 trio −$276.16, C 08-25 trio −$189.73, C SMCI −$355.67 (06-22, unlogged) |
| Short or missing sessions | 69 of 112 days with fewer than 70 of the 78 open cycles (B, C); 1,181 cycles off the 5-minute grid; "no watchlist" on 187–188 cycles (scan failed) | the laptop era, Aug–Nov |
| Two schedulers at once | 07-28 (doubled orders, broker-confirmed); days with more than 80 cycles: 08-14, 09-10, 10-16 (two interleaved schedules), 11-03; duplicate timestamps 09-15, 09-16 | — |
| Half-day flatten miss | 11-27 (13:00 close): C and F NVDA + RIG held over the weekend; the 11-30 09:30 sweep orders were cancelled; closed at 15:50 | fixed in code on 11-30 (broker-clock flatten) |
| Entry orders still partially filled after the wait | C 1, F 2 | 11-24 .. 11-30 |
| Telegram alert send failures | B 7, C 3 | 06-11 .. 09-09 |

Risk controls that fired (not errors): daily loss limit (B 7 cycles, C 21), max positions (226 / 276), sector cap
(45 / 33), notional cap shrinking risk (33 / 20), opposite-sector skip (37 / 23).

## 7. How meaningful is the sample (step 7)

- Win-rate precision now: combined ±4.6 pp (n = 423), B ±5.5 pp, C ±8.3 pp, F meaningless (n = 5).
- To pin a win rate near 50% to ±5 pp (95%) needs about **385 trades**.
- To tell a true 55% from a 45% for one strategy (two-sided α = 0.05, 80% power) needs about **195 trades**.
  To compare two strategies at 45% vs 55% needs about **392 trades each**.
- Expectancy: with the observed σ(R) of 0.85 (B) and 0.95 (C), detecting a true +0.10R edge needs about 560–720 trades;
  +0.20R needs about 140–180.
- B (−0.10R ± 0.10, n = 282) and C (−0.17R ± 0.16, n = 135) are just significantly negative. The Pi-era comparison of
  B, C and F rests on 9 shared signals over 4 days and cannot rank the exit styles. Since the three bots take the same
  signals and losses cluster by day, the effective sample is smaller than the trade count.

## 8. Logging needed to measure this properly

One row per trade, written from broker fills and reconciled daily against `equity − last_equity`:
trade_id; bot; config hash (env flags); signal time, bar timestamp used and data delay; signal price; OR high, OR low,
OR width %; ATR(14, 5-min); gap % (open vs prior close); relative volume (first-15-min volume vs 20-day average);
SPY-vs-VWAP deviation and the shadow-gate result; day stance; news score; entry order id, fill price, fill time and
filled qty; stop, target or trail level and the order ids of each leg; exit order id, the actual exit leg type, fill
price, fill time and qty, with every partial; fees; MFE and MAE (from bars); a carried / overnight flag with the number
of sessions held; a reconciliation status. Exits found without a fill must be logged as "unpriced", never as $0.00.

---

## Appendix A — generated tables (analyze.py, drivers_ops.py)

Per-bot breakdown tables for every cut in section 4, the overnight-hold list and the ops census, as generated.

### Generated tables (analyze.py)

Resolved = every entered share has a logged exit. P/L = bot-logged per-exit P/L (from broker fills); exits logged at P/L $0.00 because no fill was found are kept as 0 and flagged.


| Bot | Entries logged | Resolved | Partially exited | No exit logged | Orphan exits | Trades with $0.00 fallback exit | Logged P/L, all exits | Broker net (snapshot) | Unlogged gap |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| B | 304 | 282 | 9 | 13 | 1 | 7 | −$1,368.94 | −$1,157.14 | $211.80 |
| C | 163 | 135 | 13 | 15 | 0 | 13 | −$995.64 | −$877.11 | $118.53 |
| F | 9 | 5 | 0 | 4 | 0 | 1 | −$147.74 | −$265.99 | −$118.25 |

#### Breakdowns — B (resolved trades, n=283)

**Exit class**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| EOD flatten | 18 | 61% | $28.44 | −$5.17 | 8.64 | $15.37 | +0.24 | $276.64 |
| overnight (next-day flatten) | 3 | 100% | $42.36 | $0.00 | inf | $42.36 | +0.92 | $127.07 |
| overnight (stranded sweep) | 3 | 33% | $8.95 | −$61.34 | 0.07 | −$37.91 | -0.76 | −$113.73 |
| trail-stop | 259 | 33% | $23.72 | −$21.79 | 0.55 | −$6.43 | -0.13 | −$1,664.35 |

**Side**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| short | 144 | 42% | $27.37 | −$22.50 | 0.87 | −$1.72 | -0.00 | −$247.84 |
| long | 139 | 29% | $20.65 | −$20.77 | 0.43 | −$8.10 | -0.21 | −$1,126.53 |

**Entry time (cycle time, ET)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 09:45-09:59 | 103 | 38% | $25.44 | −$20.08 | 0.80 | −$2.45 | -0.03 | −$252.74 |
| 10:00-10:29 | 117 | 30% | $21.50 | −$22.27 | 0.41 | −$9.18 | -0.19 | −$1,073.69 |
| 10:30-10:59 | 39 | 38% | $23.75 | −$27.72 | 0.56 | −$7.21 | -0.14 | −$281.25 |
| 11:00-11:30 | 22 | 50% | $33.76 | −$13.31 | 2.54 | $10.22 | +0.13 | $224.93 |
| >11:30 | 1 | 0% | $0.00 | −$8.12 | 0.00 | −$8.12 | -0.76 | −$8.12 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Day of week**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mon | 46 | 39% | $19.63 | −$17.13 | 0.76 | −$2.37 | -0.15 | −$109.00 |
| Tue | 61 | 46% | $27.21 | −$17.28 | 1.34 | $3.14 | +0.21 | $191.54 |
| Wed | 54 | 28% | $31.75 | −$19.90 | 0.61 | −$5.55 | -0.22 | −$299.62 |
| Thu | 63 | 38% | $22.48 | −$27.81 | 0.52 | −$7.77 | -0.14 | −$489.65 |
| Fri | 58 | 26% | $22.75 | −$23.85 | 0.33 | −$11.80 | -0.24 | −$684.14 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Entry price**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <$10 | 56 | 41% | $23.64 | −$20.39 | 0.86 | −$1.58 | +0.06 | −$88.33 |
| $10-25 | 80 | 34% | $23.53 | −$23.91 | 0.51 | −$7.60 | -0.19 | −$607.77 |
| $25-50 | 45 | 31% | $22.71 | −$26.15 | 0.39 | −$10.95 | -0.24 | −$492.71 |
| $50-100 | 49 | 43% | $20.59 | −$17.32 | 0.89 | −$1.07 | -0.03 | −$52.65 |
| $100-200 | 36 | 31% | $33.88 | −$17.93 | 0.83 | −$2.10 | -0.10 | −$75.71 |
| >=$200 | 16 | 25% | $42.56 | −$20.33 | 0.70 | −$4.61 | -0.08 | −$73.70 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Opening-range stop distance |entry−stop| as % of price (range-width proxy)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <1% | 6 | 33% | $2.71 | −$22.62 | 0.08 | −$10.40 | -0.20 | −$62.43 |
| 1-2% | 43 | 35% | $27.83 | −$21.81 | 0.68 | −$4.49 | -0.12 | −$193.15 |
| 2-3% | 65 | 34% | $23.62 | −$21.74 | 0.57 | −$6.05 | -0.10 | −$393.36 |
| 3-5% | 98 | 36% | $27.33 | −$23.42 | 0.65 | −$5.29 | -0.14 | −$518.85 |
| >=5% | 70 | 37% | $22.05 | −$18.52 | 0.72 | −$3.19 | -0.04 | −$223.08 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**|Prior-day move| from scanner (gap proxy; true gap % not logged)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <3% | 74 | 32% | $25.10 | −$21.67 | 0.58 | −$5.92 | -0.16 | −$437.88 |
| 3-7% | 99 | 31% | $23.62 | −$22.81 | 0.48 | −$8.04 | -0.19 | −$796.02 |
| 7-12% | 86 | 43% | $25.14 | −$19.65 | 0.97 | −$0.38 | +0.06 | −$32.74 |
| >=12% | 23 | 35% | $25.91 | −$22.10 | 0.63 | −$5.40 | -0.15 | −$124.23 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Order side vs the symbol's prior-day move**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| against prior-day move | 142 | 39% | $24.76 | −$19.14 | 0.85 | −$1.69 | +0.01 | −$240.38 |
| with prior-day move | 140 | 31% | $24.67 | −$23.79 | 0.49 | −$8.22 | -0.21 | −$1,150.49 |

**Prior-day range % (scanner Volatility%)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <5% | 73 | 29% | $25.95 | −$25.40 | 0.44 | −$9.58 | -0.22 | −$699.38 |
| 5-10% | 116 | 41% | $22.87 | −$20.54 | 0.76 | −$2.95 | -0.04 | −$342.22 |
| 10-20% | 85 | 36% | $27.40 | −$19.04 | 0.83 | −$2.10 | -0.02 | −$178.68 |
| >=20% | 8 | 12% | $2.76 | −$24.76 | 0.02 | −$21.32 | -0.73 | −$170.59 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**SPY vs VWAP at entry, in the trade's economic favour**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| against tape (<0) | 1 | 0% | $0.00 | −$8.12 | 0.00 | −$8.12 | -0.76 | −$8.12 |
| 0-0.10% | 129 | 34% | $22.14 | −$19.02 | 0.61 | −$4.83 | -0.11 | −$623.10 |
| 0.10-0.25% | 101 | 33% | $25.60 | −$25.10 | 0.50 | −$8.53 | -0.18 | −$861.75 |
| >=0.25% | 46 | 46% | $28.32 | −$20.49 | 1.21 | $2.24 | +0.11 | $103.04 |
| no regime line | 5 | 40% | $29.22 | −$29.70 | 0.98 | −$0.19 | -0.13 | −$0.94 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Day stance in regime-history.csv**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| long_only | 7 | 43% | $23.83 | −$30.60 | 0.58 | −$7.27 | -0.14 | −$50.89 |
| no file (pre 07-29) | 152 | 38% | $24.00 | −$15.42 | 0.96 | −$0.34 | -0.01 | −$51.02 |
| short_only | 28 | 25% | $14.01 | −$29.51 | 0.16 | −$18.63 | -0.41 | −$521.65 |
| both | 95 | 35% | $28.33 | −$27.45 | 0.55 | −$8.08 | -0.16 | −$767.31 |

**Scanner category**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| High Volatility | 131 | 38% | $28.08 | −$19.95 | 0.87 | −$1.62 | -0.02 | −$211.99 |
| Most Active | 48 | 31% | $24.49 | −$23.79 | 0.51 | −$7.22 | -0.14 | −$346.40 |
| Big Mover % | 63 | 35% | $23.10 | −$22.51 | 0.55 | −$6.58 | -0.16 | −$414.62 |
| Mid-Priced | 40 | 32% | $14.81 | −$22.61 | 0.32 | −$10.45 | -0.25 | −$417.86 |

**Inverse ETF**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| inverse ETF | 31 | 26% | $29.32 | −$25.07 | 0.43 | −$10.22 | -0.27 | −$316.95 |
| not inverse | 251 | 37% | $24.32 | −$21.09 | 0.68 | −$4.28 | -0.08 | −$1,073.92 |

**Beta cluster**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| semis/Nasdaq-beta cluster | 122 | 34% | $26.24 | −$20.97 | 0.67 | −$4.54 | -0.10 | −$554.33 |
| other | 160 | 36% | $23.63 | −$22.07 | 0.62 | −$5.23 | -0.11 | −$836.54 |

**Holding time (entry cycle to exit cycle)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <=15m | 37 | 0% | $0.00 | −$24.46 | 0.00 | −$24.46 | -0.75 | −$905.20 |
| 16-30m | 41 | 20% | $13.28 | −$23.83 | 0.14 | −$16.59 | -0.39 | −$680.27 |
| 31-60m | 65 | 32% | $22.57 | −$20.95 | 0.51 | −$6.89 | -0.12 | −$447.87 |
| 61-120m | 39 | 33% | $31.05 | −$22.17 | 0.73 | −$3.86 | -0.12 | −$150.61 |
| 121-240m | 32 | 41% | $26.09 | −$20.79 | 0.91 | −$1.10 | +0.14 | −$35.12 |
| >240m | 62 | 66% | $24.71 | −$9.92 | 5.11 | $13.14 | +0.36 | $814.86 |
| overnight | 6 | 67% | $34.01 | −$61.34 | 1.11 | $2.22 | +0.08 | $13.34 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Era**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| E1 Jun08-Jul27 | 145 | 38% | $24.53 | −$15.12 | 1.03 | $0.23 | +0.01 | $33.54 |
| E2 Jul28 dup-orders | 7 | 29% | $9.21 | −$20.60 | 0.18 | −$12.08 | -0.43 | −$84.56 |
| E3 Jul29-Nov19 | 122 | 34% | $26.02 | −$28.03 | 0.49 | −$9.42 | -0.20 | −$1,149.57 |
| E4 Nov23-30 Pi | 9 | 22% | $14.04 | −$28.84 | 0.14 | −$19.31 | -0.39 | −$173.78 |

**Month**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-06 | 67 | 39% | $22.84 | −$17.19 | 0.89 | −$1.14 | -0.01 | −$76.47 |
| 2026-07 | 98 | 42% | $21.77 | −$14.13 | 1.13 | $1.03 | +0.03 | $101.19 |
| 2026-08 | 32 | 19% | $14.16 | −$21.06 | 0.16 | −$14.45 | -0.40 | −$462.49 |
| 2026-09 | 26 | 27% | $41.48 | −$30.67 | 0.50 | −$11.24 | -0.26 | −$292.32 |
| 2026-10 | 39 | 38% | $31.32 | −$32.70 | 0.60 | −$8.08 | -0.15 | −$315.00 |
| 2026-11 | 21 | 29% | $26.17 | −$32.42 | 0.32 | −$15.68 | -0.32 | −$329.28 |

**Worst 6 and best 6 symbols by total P/L**

| Symbol | n | Win % | Total $ | Exp R |
|---|---:|---:|---:|---:|
| INTC | 25 | 32% | −$185.94 | -0.13 |
| NVD | 6 | 17% | −$104.02 | -0.58 |
| SOXS | 17 | 29% | −$100.34 | -0.18 |
| IBIT | 5 | 20% | −$96.18 | -0.50 |
| CIFR | 3 | 0% | −$89.61 | -0.66 |
| NU | 7 | 29% | −$87.58 | -0.40 |
| … | | | | |
| KEEL | 5 | 80% | $50.53 | +0.50 |
| ITUB | 1 | 100% | $53.19 | +1.12 |
| AUR | 2 | 50% | $55.68 | +0.50 |
| SKHY | 3 | 67% | $60.75 | +0.52 |
| JOBY | 3 | 67% | $61.24 | +0.84 |
| IREN | 5 | 80% | $98.60 | +0.52 |

#### Breakdowns — C (resolved trades, n=135)

**Exit class**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| target | 33 | 100% | $34.03 | $0.00 | inf | $34.03 | +0.74 | $1,123.04 |
| EOD flatten | 53 | 51% | $15.98 | −$15.62 | 1.10 | $0.77 | +0.02 | $40.94 |
| overnight (next-day flatten) | 8 | 50% | $33.64 | −$27.64 | 1.22 | $3.00 | +0.08 | $24.00 |
| other | 1 | 0% | $0.00 | −$5.73 | 0.00 | −$5.73 | -0.11 | −$5.73 |
| overnight (stranded sweep) | 10 | 0% | $0.00 | −$88.14 | 0.00 | −$88.14 | -1.82 | −$881.35 |
| stop | 30 | 0% | $0.00 | −$45.49 | 0.00 | −$45.49 | -1.00 | −$1,364.68 |

**Entry time (cycle time, ET)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 09:45-09:59 | 41 | 54% | $36.69 | −$34.62 | 1.23 | $3.64 | +0.07 | $149.28 |
| 10:00-10:29 | 62 | 40% | $24.68 | −$41.36 | 0.40 | −$14.73 | -0.30 | −$913.31 |
| 10:30-10:59 | 17 | 53% | $18.60 | −$58.73 | 0.41 | −$14.34 | -0.32 | −$243.77 |
| 11:00-11:30 | 13 | 54% | $13.58 | −$25.18 | 0.63 | −$4.31 | -0.11 | −$56.00 |
| >11:30 | 2 | 50% | $2.60 | −$2.58 | 1.01 | $0.01 | +0.00 | $0.02 |

**Day of week**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mon | 26 | 31% | $12.63 | −$33.21 | 0.17 | −$19.10 | -0.43 | −$496.72 |
| Tue | 22 | 36% | $41.44 | −$33.59 | 0.71 | −$6.30 | -0.08 | −$138.69 |
| Wed | 26 | 69% | $23.81 | −$31.28 | 1.71 | $6.86 | +0.13 | $178.30 |
| Thu | 31 | 48% | $31.63 | −$48.48 | 0.65 | −$8.15 | -0.17 | −$252.68 |
| Fri | 30 | 50% | $23.57 | −$47.17 | 0.50 | −$11.80 | -0.25 | −$353.99 |

**Entry price**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <$10 | 25 | 52% | $23.94 | −$28.07 | 0.92 | −$1.03 | -0.03 | −$25.64 |
| $10-25 | 39 | 41% | $20.98 | −$31.03 | 0.49 | −$8.90 | -0.21 | −$347.04 |
| $25-50 | 20 | 40% | $26.58 | −$67.93 | 0.26 | −$30.13 | -0.62 | −$602.54 |
| $50-100 | 29 | 55% | $30.58 | −$31.73 | 1.19 | $2.65 | +0.07 | $76.71 |
| $100-200 | 15 | 47% | $35.59 | −$48.53 | 0.64 | −$9.27 | -0.16 | −$139.08 |
| >=$200 | 7 | 57% | $22.82 | −$39.16 | 0.78 | −$3.74 | -0.13 | −$26.19 |

**Opening-range stop distance |entry−stop| as % of price (range-width proxy)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <1% | 3 | 67% | $19.52 | −$28.26 | 1.38 | $3.59 | -0.04 | $10.78 |
| 1-2% | 21 | 52% | $34.98 | −$36.51 | 1.17 | $2.67 | +0.11 | $56.10 |
| 2-3% | 33 | 45% | $29.84 | −$35.03 | 0.71 | −$5.55 | -0.11 | −$183.05 |
| 3-5% | 45 | 47% | $26.13 | −$48.34 | 0.47 | −$13.59 | -0.30 | −$611.41 |
| >=5% | 33 | 45% | $17.93 | −$33.62 | 0.44 | −$10.19 | -0.22 | −$336.20 |

**|Prior-day move| from scanner (gap proxy; true gap % not logged)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <3% | 36 | 47% | $23.81 | −$36.81 | 0.61 | −$7.16 | -0.15 | −$257.85 |
| 3-7% | 42 | 57% | $27.50 | −$45.53 | 0.81 | −$3.80 | -0.08 | −$159.57 |
| 7-12% | 43 | 40% | $25.77 | −$34.85 | 0.48 | −$10.88 | -0.23 | −$467.91 |
| >=12% | 14 | 43% | $31.03 | −$45.58 | 0.51 | −$12.75 | -0.28 | −$178.45 |

**Order side vs the symbol's prior-day move**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| against prior-day move | 68 | 46% | $30.36 | −$34.59 | 0.74 | −$4.98 | -0.10 | −$338.67 |
| with prior-day move | 67 | 49% | $22.67 | −$44.64 | 0.51 | −$10.82 | -0.24 | −$725.11 |

**Prior-day range % (scanner Volatility%)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <5% | 38 | 50% | $29.35 | −$39.08 | 0.79 | −$3.83 | -0.08 | −$145.71 |
| 5-10% | 53 | 51% | $25.04 | −$41.96 | 0.62 | −$7.83 | -0.16 | −$414.83 |
| 10-20% | 41 | 44% | $25.29 | −$34.38 | 0.58 | −$8.18 | -0.18 | −$335.51 |
| >=20% | 3 | 0% | $0.00 | −$55.91 | 0.00 | −$55.91 | -1.25 | −$167.73 |

**SPY vs VWAP at entry, in the trade's economic favour**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 0-0.10% | 57 | 56% | $31.22 | −$32.21 | 1.29 | $3.96 | +0.11 | $225.94 |
| 0.10-0.25% | 53 | 36% | $25.51 | −$47.34 | 0.30 | −$21.23 | -0.47 | −$1,125.08 |
| >=0.25% | 21 | 62% | $15.81 | −$27.08 | 0.95 | −$0.53 | -0.02 | −$11.12 |
| no regime line | 4 | 0% | $0.00 | −$38.38 | 0.00 | −$38.38 | -0.86 | −$153.52 |

**Day stance in regime-history.csv**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| both | 45 | 64% | $24.98 | −$54.95 | 0.88 | −$2.22 | -0.05 | −$99.86 |
| no file (pre 07-29) | 66 | 39% | $29.45 | −$28.48 | 0.67 | −$5.66 | -0.12 | −$373.63 |
| short_only | 24 | 38% | $22.12 | −$52.62 | 0.25 | −$24.60 | -0.52 | −$590.29 |

**Scanner category**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mid-Priced | 24 | 50% | $28.32 | −$39.56 | 0.78 | −$3.97 | -0.05 | −$95.31 |
| Big Mover % | 30 | 53% | $27.99 | −$43.89 | 0.73 | −$5.55 | -0.15 | −$166.57 |
| Most Active | 23 | 39% | $17.76 | −$32.95 | 0.35 | −$13.11 | -0.29 | −$301.43 |
| High Volatility | 58 | 47% | $27.47 | −$40.07 | 0.60 | −$8.63 | -0.18 | −$500.47 |

**Inverse ETF**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| inverse ETF | 5 | 40% | $16.05 | −$118.43 | 0.09 | −$64.63 | -1.28 | −$323.17 |
| not inverse | 130 | 48% | $26.73 | −$35.79 | 0.69 | −$5.70 | -0.12 | −$740.61 |

**Beta cluster**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| other | 83 | 52% | $23.03 | −$31.34 | 0.81 | −$2.80 | -0.07 | −$232.01 |
| semis/Nasdaq-beta cluster | 52 | 40% | $33.28 | −$49.37 | 0.46 | −$16.00 | -0.32 | −$831.77 |

**Holding time (entry cycle to exit cycle)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <=15m | 2 | 50% | $32.75 | −$33.22 | 0.99 | −$0.23 | -0.19 | −$0.47 |
| 16-30m | 9 | 67% | $24.20 | −$45.80 | 1.06 | $0.87 | -0.00 | $7.84 |
| 31-60m | 20 | 60% | $40.90 | −$43.91 | 1.40 | $6.98 | +0.17 | $139.53 |
| 61-120m | 13 | 38% | $21.18 | −$40.70 | 0.33 | −$16.90 | -0.38 | −$219.68 |
| 121-240m | 15 | 53% | $37.70 | −$47.99 | 0.90 | −$2.29 | -0.05 | −$34.33 |
| >240m | 58 | 48% | $17.08 | −$19.92 | 0.83 | −$1.71 | -0.04 | −$99.32 |
| overnight | 18 | 22% | $33.64 | −$70.85 | 0.14 | −$47.63 | -0.98 | −$857.35 |

**Era**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| E1 Jun08-Jul27 | 62 | 42% | $29.45 | −$27.78 | 0.77 | −$3.78 | -0.08 | −$234.31 |
| E2 Jul28 dup-orders | 4 | 0% | $0.00 | −$34.83 | 0.00 | −$34.83 | -0.68 | −$139.32 |
| E3 Jul29-Nov19 | 62 | 58% | $24.38 | −$56.72 | 0.62 | −$8.72 | -0.19 | −$540.49 |
| E4 Nov23-30 Pi | 7 | 29% | $22.91 | −$39.10 | 0.23 | −$21.38 | -0.45 | −$149.66 |

**Month**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-06 | 29 | 28% | $20.88 | −$25.12 | 0.32 | −$12.43 | -0.25 | −$360.50 |
| 2026-07 | 44 | 50% | $32.25 | −$31.04 | 1.09 | $1.31 | +0.02 | $57.53 |
| 2026-08 | 16 | 50% | $18.04 | −$48.54 | 0.37 | −$15.25 | -0.33 | −$244.05 |
| 2026-09 | 17 | 41% | $16.31 | −$38.36 | 0.30 | −$15.85 | -0.33 | −$269.39 |
| 2026-10 | 14 | 86% | $28.93 | −$164.94 | 1.05 | $1.23 | +0.05 | $17.27 |
| 2026-11 | 15 | 47% | $29.57 | −$58.95 | 0.44 | −$17.64 | -0.38 | −$264.64 |

**Worst 6 and best 6 symbols by total P/L**

| Symbol | n | Win % | Total $ | Exp R |
|---|---:|---:|---:|---:|
| INTC | 14 | 36% | −$334.11 | -0.45 |
| SOXS | 5 | 40% | −$323.17 | -1.28 |
| MRNA | 1 | 0% | −$75.86 | -1.75 |
| SOXL | 6 | 50% | −$74.87 | -0.27 |
| MRVL | 2 | 0% | −$74.76 | -1.00 |
| CRWV | 3 | 67% | −$56.04 | -0.38 |
| … | | | | |
| GDX | 1 | 100% | $34.26 | +0.68 |
| NVDA | 5 | 80% | $35.87 | +0.17 |
| DRAM | 9 | 56% | $40.62 | +0.06 |
| TE | 1 | 100% | $60.16 | +1.23 |
| JOBY | 2 | 100% | $66.07 | +0.66 |
| IREN | 3 | 100% | $123.85 | +0.85 |

#### Breakdowns — F (resolved trades, n=5)

**Exit class**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| EOD flatten | 2 | 0% | $0.00 | −$1.81 | 0.00 | −$1.81 | -0.04 | −$3.63 |
| stop | 3 | 0% | $0.00 | −$48.04 | 0.00 | −$48.04 | -0.99 | −$144.11 |

**Entry time (cycle time, ET)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 09:45-09:59 | 1 | 0% | $0.00 | −$49.09 | 0.00 | −$49.09 | -1.00 | −$49.09 |
| 10:00-10:29 | 4 | 0% | $0.00 | −$24.66 | 0.00 | −$24.66 | -0.51 | −$98.65 |

**Day of week**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mon | 1 | 0% | $0.00 | −$47.32 | 0.00 | −$47.32 | -0.97 | −$47.32 |
| Tue | 2 | 0% | $0.00 | −$1.81 | 0.00 | −$1.81 | -0.04 | −$3.63 |
| Wed | 1 | 0% | $0.00 | −$47.70 | 0.00 | −$47.70 | -1.00 | −$47.70 |
| Fri | 1 | 0% | $0.00 | −$49.09 | 0.00 | −$49.09 | -1.00 | −$49.09 |

**Entry price**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| $10-25 | 1 | 0% | $0.00 | −$0.63 | 0.00 | −$0.63 | -0.01 | −$0.63 |
| $25-50 | 2 | 0% | $0.00 | −$48.20 | 0.00 | −$48.20 | -0.99 | −$96.41 |
| $50-100 | 1 | 0% | $0.00 | −$47.70 | 0.00 | −$47.70 | -1.00 | −$47.70 |
| $100-200 | 1 | 0% | $0.00 | −$3.00 | 0.00 | −$3.00 | -0.07 | −$3.00 |

**Opening-range stop distance |entry−stop| as % of price (range-width proxy)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1-2% | 1 | 0% | $0.00 | −$47.32 | 0.00 | −$47.32 | -0.97 | −$47.32 |
| 3-5% | 2 | 0% | $0.00 | −$25.35 | 0.00 | −$25.35 | -0.53 | −$50.70 |
| >=5% | 2 | 0% | $0.00 | −$24.86 | 0.00 | −$24.86 | -0.51 | −$49.72 |

**|Prior-day move| from scanner (gap proxy; true gap % not logged)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <3% | 1 | 0% | $0.00 | −$49.09 | 0.00 | −$49.09 | -1.00 | −$49.09 |
| 7-12% | 2 | 0% | $0.00 | −$47.51 | 0.00 | −$47.51 | -0.98 | −$95.02 |
| >=12% | 2 | 0% | $0.00 | −$1.81 | 0.00 | −$1.81 | -0.04 | −$3.63 |

**Order side vs the symbol's prior-day move**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| against prior-day move | 3 | 0% | $0.00 | −$16.98 | 0.00 | −$16.98 | -0.35 | −$50.95 |
| with prior-day move | 2 | 0% | $0.00 | −$48.40 | 0.00 | −$48.40 | -1.00 | −$96.79 |

**Prior-day range % (scanner Volatility%)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <5% | 1 | 0% | $0.00 | −$3.00 | 0.00 | −$3.00 | -0.07 | −$3.00 |
| 5-10% | 1 | 0% | $0.00 | −$0.63 | 0.00 | −$0.63 | -0.01 | −$0.63 |
| 10-20% | 2 | 0% | $0.00 | −$47.51 | 0.00 | −$47.51 | -0.98 | −$95.02 |
| >=20% | 1 | 0% | $0.00 | −$49.09 | 0.00 | −$49.09 | -1.00 | −$49.09 |

**SPY vs VWAP at entry, in the trade's economic favour**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 0-0.10% | 2 | 0% | $0.00 | −$1.81 | 0.00 | −$1.81 | -0.04 | −$3.63 |
| 0.10-0.25% | 3 | 0% | $0.00 | −$48.04 | 0.00 | −$48.04 | -0.99 | −$144.11 |

**Day stance in regime-history.csv**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| short_only | 2 | 0% | $0.00 | −$1.81 | 0.00 | −$1.81 | -0.04 | −$3.63 |
| both | 3 | 0% | $0.00 | −$48.04 | 0.00 | −$48.04 | -0.99 | −$144.11 |

**Scanner category**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Big Mover % | 2 | 0% | $0.00 | −$25.35 | 0.00 | −$25.35 | -0.53 | −$50.70 |
| High Volatility | 3 | 0% | $0.00 | −$32.35 | 0.00 | −$32.35 | -0.66 | −$97.04 |

**Inverse ETF**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| not inverse | 5 | 0% | $0.00 | −$29.55 | 0.00 | −$29.55 | -0.61 | −$147.74 |

**Beta cluster**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| semis/Nasdaq-beta cluster | 5 | 0% | $0.00 | −$29.55 | 0.00 | −$29.55 | -0.61 | −$147.74 |

**Holding time (entry cycle to exit cycle)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 31-60m | 2 | 0% | $0.00 | −$48.20 | 0.00 | −$48.20 | -0.99 | −$96.41 |
| 121-240m | 1 | 0% | $0.00 | −$47.70 | 0.00 | −$47.70 | -1.00 | −$47.70 |
| >240m | 2 | 0% | $0.00 | −$1.81 | 0.00 | −$1.81 | -0.04 | −$3.63 |

**Era**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| E4 Nov23-30 Pi | 5 | 0% | $0.00 | −$29.55 | 0.00 | −$29.55 | -0.61 | −$147.74 |

**Month**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-11 | 5 | 0% | $0.00 | −$29.55 | 0.00 | −$29.55 | -0.61 | −$147.74 |

**Worst 6 and best 6 symbols by total P/L**

| Symbol | n | Win % | Total $ | Exp R |
|---|---:|---:|---:|---:|
| SOXL | 1 | 0% | −$49.09 | -1.00 |
| SNDK | 1 | 0% | −$47.70 | -1.00 |
| TQQQ | 1 | 0% | −$47.32 | -0.97 |
| SOXX | 1 | 0% | −$3.00 | -0.07 |
| SMCI | 1 | 0% | −$0.63 | -0.01 |
| … | | | | |
| SOXL | 1 | 0% | −$49.09 | -1.00 |
| SNDK | 1 | 0% | −$47.70 | -1.00 |
| TQQQ | 1 | 0% | −$47.32 | -0.97 |
| SOXX | 1 | 0% | −$3.00 | -0.07 |
| SMCI | 1 | 0% | −$0.63 | -0.01 |

#### Breakdowns — Combined (resolved trades, n=423)

**Exit class**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| target | 33 | 100% | $34.03 | $0.00 | inf | $34.03 | +0.74 | $1,123.04 |
| EOD flatten | 73 | 52% | $19.59 | −$12.66 | 1.73 | $4.30 | +0.07 | $313.95 |
| overnight (next-day flatten) | 11 | 64% | $37.37 | −$27.64 | 2.37 | $13.73 | +0.31 | $151.07 |
| other | 1 | 0% | $0.00 | −$5.73 | 0.00 | −$5.73 | -0.11 | −$5.73 |
| overnight (stranded sweep) | 13 | 8% | $8.95 | −$83.67 | 0.01 | −$76.54 | -1.58 | −$995.08 |
| stop | 33 | 0% | $0.00 | −$45.72 | 0.00 | −$45.72 | -1.00 | −$1,508.79 |
| trail-stop | 259 | 33% | $23.72 | −$21.79 | 0.55 | −$6.43 | -0.13 | −$1,664.35 |

**Side**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| long | 139 | 29% | $20.65 | −$20.77 | 0.43 | −$8.10 | -0.21 | −$1,126.53 |
| short | 284 | 44% | $26.86 | −$30.13 | 0.70 | −$5.14 | -0.09 | −$1,459.36 |

**Entry time (cycle time, ET)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 09:45-09:59 | 145 | 42% | $29.50 | −$23.80 | 0.92 | −$1.05 | -0.01 | −$152.55 |
| 10:00-10:29 | 183 | 33% | $22.82 | −$28.09 | 0.40 | −$11.40 | -0.23 | −$2,085.65 |
| 10:30-10:59 | 56 | 43% | $21.82 | −$34.96 | 0.50 | −$9.38 | -0.20 | −$525.02 |
| 11:00-11:30 | 35 | 51% | $25.91 | −$17.50 | 1.57 | $4.83 | +0.04 | $168.93 |
| >11:30 | 3 | 33% | $2.60 | −$5.35 | 0.24 | −$2.70 | -0.25 | −$8.10 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Day of week**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mon | 73 | 36% | $17.48 | −$24.08 | 0.41 | −$8.95 | -0.26 | −$653.04 |
| Tue | 85 | 42% | $30.37 | −$21.31 | 1.05 | $0.58 | +0.13 | $49.22 |
| Wed | 81 | 41% | $27.42 | −$22.37 | 0.84 | −$2.09 | -0.12 | −$169.02 |
| Thu | 94 | 41% | $26.00 | −$33.77 | 0.58 | −$7.90 | -0.15 | −$742.33 |
| Fri | 89 | 34% | $23.16 | −$30.20 | 0.39 | −$12.22 | -0.25 | −$1,087.22 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Entry price**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <$10 | 81 | 44% | $23.75 | −$22.53 | 0.88 | −$1.41 | +0.03 | −$113.97 |
| $10-25 | 120 | 36% | $22.58 | −$25.69 | 0.50 | −$7.96 | -0.19 | −$955.44 |
| $25-50 | 67 | 33% | $24.12 | −$38.27 | 0.31 | −$17.79 | -0.37 | −$1,191.66 |
| $50-100 | 79 | 47% | $24.91 | −$22.50 | 0.97 | −$0.30 | -0.01 | −$23.64 |
| $100-200 | 52 | 35% | $34.54 | −$24.69 | 0.74 | −$4.19 | -0.12 | −$217.79 |
| >=$200 | 23 | 35% | $32.69 | −$24.10 | 0.72 | −$4.34 | -0.09 | −$99.89 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Opening-range stop distance |entry−stop| as % of price (range-width proxy)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <1% | 9 | 44% | $11.12 | −$24.03 | 0.46 | −$5.74 | -0.14 | −$51.65 |
| 1-2% | 65 | 40% | $30.85 | −$25.96 | 0.81 | −$2.84 | -0.06 | −$184.37 |
| 2-3% | 98 | 38% | $26.14 | −$25.73 | 0.63 | −$5.88 | -0.11 | −$576.41 |
| 3-5% | 145 | 39% | $26.88 | −$30.18 | 0.56 | −$8.14 | -0.20 | −$1,180.96 |
| >=5% | 105 | 39% | $20.54 | −$23.03 | 0.58 | −$5.80 | -0.10 | −$609.00 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**|Prior-day move| from scanner (gap proxy; true gap % not logged)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <3% | 111 | 37% | $24.57 | −$26.15 | 0.57 | −$6.71 | -0.17 | −$744.82 |
| 3-7% | 141 | 39% | $25.31 | −$27.62 | 0.59 | −$6.78 | -0.16 | −$955.59 |
| 7-12% | 131 | 41% | $25.34 | −$25.51 | 0.70 | −$4.55 | -0.05 | −$595.67 |
| >=12% | 39 | 36% | $28.11 | −$27.99 | 0.56 | −$7.85 | -0.19 | −$306.31 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Order side vs the symbol's prior-day move**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| against prior-day move | 213 | 41% | $26.76 | −$23.66 | 0.79 | −$2.96 | -0.03 | −$630.00 |
| with prior-day move | 209 | 37% | $23.81 | −$29.50 | 0.48 | −$9.44 | -0.23 | −$1,972.39 |

**Prior-day range % (scanner Volatility%)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <5% | 112 | 36% | $27.57 | −$28.69 | 0.57 | −$7.57 | -0.17 | −$848.09 |
| 5-10% | 170 | 44% | $23.66 | −$26.13 | 0.70 | −$4.46 | -0.08 | −$757.68 |
| 10-20% | 128 | 38% | $26.63 | −$24.23 | 0.68 | −$4.76 | -0.09 | −$609.21 |
| >=20% | 12 | 8% | $2.76 | −$35.47 | 0.01 | −$32.28 | -0.89 | −$387.41 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**SPY vs VWAP at entry, in the trade's economic favour**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| against tape (<0) | 1 | 0% | $0.00 | −$8.12 | 0.00 | −$8.12 | -0.76 | −$8.12 |
| 0-0.10% | 188 | 40% | $25.96 | −$21.58 | 0.83 | −$2.13 | -0.04 | −$400.79 |
| 0.10-0.25% | 157 | 33% | $25.57 | −$32.96 | 0.38 | −$13.57 | -0.29 | −$2,130.94 |
| >=0.25% | 67 | 51% | $23.54 | −$22.14 | 1.13 | $1.37 | +0.07 | $91.92 |
| no regime line | 9 | 22% | $29.22 | −$35.48 | 0.27 | −$17.16 | -0.45 | −$154.46 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Day stance in regime-history.csv**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| long_only | 7 | 43% | $23.83 | −$30.60 | 0.58 | −$7.27 | -0.14 | −$50.89 |
| no file (pre 07-29) | 218 | 38% | $25.70 | −$19.38 | 0.83 | −$1.95 | -0.04 | −$424.65 |
| both | 143 | 43% | $26.76 | −$33.38 | 0.62 | −$7.07 | -0.15 | −$1,011.28 |
| short_only | 54 | 30% | $18.57 | −$37.18 | 0.21 | −$20.66 | -0.45 | −$1,115.57 |

**Scanner category**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| Mid-Priced | 64 | 39% | $21.29 | −$27.51 | 0.51 | −$8.02 | -0.17 | −$513.17 |
| Big Mover % | 95 | 40% | $25.16 | −$27.86 | 0.60 | −$6.65 | -0.16 | −$631.89 |
| Most Active | 71 | 34% | $21.96 | −$26.70 | 0.45 | −$9.12 | -0.19 | −$647.83 |
| High Volatility | 192 | 40% | $27.87 | −$25.70 | 0.73 | −$4.22 | -0.08 | −$809.50 |

**Inverse ETF**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| inverse ETF | 36 | 28% | $26.67 | −$36.27 | 0.29 | −$17.78 | -0.41 | −$640.12 |
| not inverse | 386 | 40% | $25.29 | −$25.58 | 0.66 | −$5.08 | -0.10 | −$1,962.27 |

**Beta cluster**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |
| other | 243 | 42% | $23.37 | −$24.67 | 0.69 | −$4.40 | -0.09 | −$1,068.55 |
| semis/Nasdaq-beta cluster | 179 | 35% | $28.58 | −$29.00 | 0.54 | −$8.57 | -0.18 | −$1,533.84 |

**Holding time (entry cycle to exit cycle)**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| <=15m | 39 | 3% | $32.75 | −$24.70 | 0.03 | −$23.22 | -0.72 | −$905.67 |
| 16-30m | 50 | 28% | $17.96 | −$25.66 | 0.27 | −$13.45 | -0.32 | −$672.43 |
| 31-60m | 87 | 38% | $29.23 | −$25.36 | 0.70 | −$4.65 | -0.07 | −$404.75 |
| 61-120m | 52 | 35% | $28.31 | −$26.66 | 0.58 | −$7.12 | -0.19 | −$370.29 |
| 121-240m | 48 | 44% | $30.51 | −$29.15 | 0.85 | −$2.44 | +0.06 | −$117.15 |
| >240m | 122 | 57% | $21.62 | −$15.29 | 1.91 | $5.84 | +0.16 | $711.91 |
| overnight | 24 | 33% | $33.82 | −$69.66 | 0.24 | −$35.17 | -0.71 | −$844.01 |
| n/a | 1 | 100% | $16.50 | $0.00 | inf | $16.50 | +nan | $16.50 |

**Era**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| E1 Jun08-Jul27 | 207 | 39% | $26.11 | −$18.83 | 0.91 | −$0.97 | -0.01 | −$200.77 |
| E2 Jul28 dup-orders | 11 | 18% | $9.21 | −$26.92 | 0.08 | −$20.35 | -0.52 | −$223.88 |
| E3 Jul29-Nov19 | 184 | 42% | $25.26 | −$34.86 | 0.54 | −$9.19 | -0.20 | −$1,690.06 |
| E4 Nov23-30 Pi | 21 | 19% | $18.48 | −$32.06 | 0.14 | −$22.44 | -0.46 | −$471.18 |

**Month**

| Group | n | Win % | Avg win | Avg loss | PF | Exp $ | Exp R | Total $ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-06 | 96 | 35% | $22.38 | −$19.97 | 0.64 | −$4.55 | -0.08 | −$436.97 |
| 2026-07 | 142 | 44% | $25.43 | −$18.74 | 1.11 | $1.12 | +0.03 | $158.72 |
| 2026-08 | 48 | 29% | $16.38 | −$27.52 | 0.25 | −$14.72 | -0.37 | −$706.54 |
| 2026-09 | 43 | 33% | $28.90 | −$33.32 | 0.42 | −$13.06 | -0.29 | −$561.71 |
| 2026-10 | 53 | 51% | $30.26 | −$42.87 | 0.73 | −$5.62 | -0.10 | −$297.73 |
| 2026-11 | 41 | 32% | $28.00 | −$39.49 | 0.33 | −$18.09 | -0.38 | −$741.66 |

**Worst 6 and best 6 symbols by total P/L**

| Symbol | n | Win % | Total $ | Exp R |
|---|---:|---:|---:|---:|
| INTC | 39 | 33% | −$520.05 | -0.25 |
| SOXS | 22 | 32% | −$423.51 | -0.43 |
| SOXL | 19 | 32% | −$208.34 | -0.28 |
| TQQQ | 13 | 38% | −$147.95 | -0.21 |
| IBIT | 7 | 29% | −$141.38 | -0.48 |
| CIFR | 6 | 17% | −$117.41 | -0.43 |
| … | | | | |
| TSLA | 3 | 67% | $56.71 | +0.79 |
| SKHY | 4 | 50% | $58.59 | +0.38 |
| ITUB | 2 | 100% | $80.43 | +0.83 |
| NVDA | 13 | 54% | $81.49 | +0.05 |
| JOBY | 5 | 80% | $127.31 | +0.77 |
| IREN | 8 | 88% | $222.45 | +0.64 |


### Overnight / multi-day holds (logged)

| Bot | Entry | Symbol | Side | Qty | Entry px | OR stop | Closed | How | P/L | R |
|---|---|---|---|---:|---:|---:|---|---|---:|---:|
| C | 2026-06-16 | NOK | short | 102 | 14.29 | 14.78 | 2026-06-22 15:50 | eod-flatten | −$13.26 | -0.27 |
| C | 2026-07-07 | JOBY | short | 153 | 8.48 | 8.81 | 2026-07-08 15:50 | eod-flatten, exit-partial | $46.87 | +0.93 |
| B | 2026-07-09 | INTC | short | 14 | 113.23 | 116.55 | 2026-07-10 15:50 | eod-flatten | $48.02 | +1.14 |
| C | 2026-07-09 | SMCI | short | 67 | 28.37 | 29.12 | 2026-07-10 15:50 | eod-flatten | −$11.72 | -0.23 |
| C | 2026-07-10 | MARA | short | 50 | 12.69 | 13.68 | 2026-07-13 15:50 | eod-flatten, exit-partial | $13.64 | +0.28 |
| B | 2026-08-06 | TQQQ | long | 23 | 72.08 | 70.17 | 2026-08-10 11:09 | stranded-flatten, trail-stop-partial | $8.95 | +0.37 |
| B | 2026-08-24 | CIFR | short | 67 | 15.15 | 15.85 | 2026-08-25 11:24 | stranded-flatten, trail-stop-partial | −$34.54 | -0.87 |
| C | 2026-08-24 | INTC | short | 15 | 85.72 | 88.9 | 2026-08-25 11:24 | stranded-flatten | −$39.67 | -0.83 |
| C | 2026-08-24 | CIFR | short | 70 | 15.15 | 15.85 | 2026-08-25 11:24 | stranded-flatten | −$74.20 | -1.51 |
| C | 2026-08-24 | MRNA | short | 3 | 130.5 | 144.95 | 2026-08-25 11:24 | stranded-flatten | −$75.86 | -1.75 |
| C | 2026-08-28 | PATH | short | 109 | 18.06 | 18.51 | 2026-08-31 10:05 | stranded-flatten | −$30.52 | -0.62 |
| B | 2026-08-31 | INTC | short | 39 | 89.76 | 91.84 | 2026-09-02 15:50 | eod-flatten | $2.61 | +0.05 |
| C | 2026-08-31 | INTC | short | 24 | 89.75 | 91.84 | 2026-09-02 15:50 | eod-flatten | $1.32 | +0.03 |
| C | 2026-09-01 | PFE | short | 111 | 28.63 | 29.09 | 2026-09-02 15:50 | eod-flatten | −$39.41 | -0.77 |
| C | 2026-09-04 | BMNR | short | 57 | 24.58 | 25.47 | 2026-09-09 09:49 | stranded-flatten | −$31.92 | -0.63 |
| C | 2026-09-10 | INTC | short | 17 | 100.24 | 103.2 | 2026-09-11 09:55 | stranded-flatten | −$70.22 | -1.40 |
| B | 2026-10-09 | NVDA | short | 21 | 230.59 | 233.89 | 2026-10-12 15:50 | eod-flatten | $76.44 | +1.58 |
| C | 2026-10-09 | SOXL | short | 6 | 140.81 | 148.1 | 2026-10-12 15:50 | eod-flatten | $72.72 | +1.66 |
| B | 2026-10-29 | SOFI | long | 227 | 17.47 | 16.88 | 2026-10-30 10:00 | stranded-flatten | −$88.14 | -1.76 |
| C | 2026-10-29 | SOXS | short | 35 | 41.52 | 42.95 | 2026-10-30 10:00 | stranded-flatten | −$282.80 | -5.65 |
| C | 2026-11-06 | CRWV | short | 19 | 44.52 | 47.01 | 2026-11-09 14:35 | stranded-flatten | −$79.15 | -1.67 |
| C | 2026-11-06 | SOXL | short | 10 | 44.08 | 48.71 | 2026-11-09 14:35 | stranded-flatten | −$110.83 | -2.39 |
| C | 2026-11-06 | DRAM | short | 31 | 38.71 | 40.27 | 2026-11-09 14:35 | stranded-flatten | −$86.18 | -1.78 |
| C | 2026-11-27 | NVDA | short | 8 | 146.27 | 151.94 | 2026-11-30 15:50 | eod-flatten | −$46.16 | -1.02 |

Logged overnight holds: 24, total −$844.01; loss beyond −1R on them: −$483.55.

### Loss drivers (resolved trades)

| Driver | Bot | n | P/L of those trades | Share of that bot's gross loss |
|---|---|---:|---:|---:|
| Stopped out within 15 min of entry (loser) | B | 37 | −$905.20 | 23% |
| Stopped out within 15 min of entry (loser) | C | 1 | −$33.22 | 1% |
| Stopped out within 15 min of entry (loser) | all | 38 | −$938.42 | 14% |
| Stopped out within 16–30 min (loser) | B | 33 | −$786.50 | 20% |
| Stopped out within 16–30 min (loser) | C | 3 | −$137.39 | 5% |
| Stopped out within 16–30 min (loser) | all | 36 | −$923.89 | 14% |
| Stopped out after 30 min (loser) | B | 100 | −$2,012.55 | 52% |
| Stopped out after 30 min (loser) | C | 26 | −$1,194.07 | 43% |
| Stopped out after 30 min (loser) | F | 3 | −$144.11 | 98% |
| Stopped out after 30 min (loser) | all | 129 | −$3,350.73 | 50% |
| Loser held to the EOD flatten | B | 7 | −$36.21 | 1% |
| Loser held to the EOD flatten | C | 25 | −$390.57 | 14% |
| Loser held to the EOD flatten | F | 2 | −$3.63 | 2% |
| Loser held to the EOD flatten | all | 34 | −$430.41 | 6% |
| Overnight / stranded loser | B | 2 | −$122.68 | 3% |
| Overnight / stranded loser | C | 14 | −$991.90 | 36% |
| Overnight / stranded loser | all | 16 | −$1,114.58 | 16% |
| Intraday loss worse than −1.25R | B | 1 | −$9.96 | 0% |
| Intraday loss worse than −1.25R | all | 1 | −$9.96 | 0% |
| Long-side trade (B only) | B | 139 | −$1,126.53 | 29% |
| Long-side trade (B only) | all | 139 | −$1,126.53 | 17% |
| Inverse ETF (any side) | B | 31 | −$316.95 | 8% |
| Inverse ETF (any side) | C | 5 | −$323.17 | 12% |
| Inverse ETF (any side) | all | 36 | −$640.12 | 9% |

Gross loss of resolved trades: B −$3,863.14, C −$2,752.88, F −$147.74, all −$6,763.76.

### Stop-fill slippage (C, F bracket stops; exit price vs the OR stop level)

34 stop fills. Mean slippage beyond the stop +0.001R, median +0.000R, worst +0.026R; total cost beyond the stop −$0.44 (14 of 34 filled worse than the stop).
Worst: C 2026-08-31 PURR stop 12.1 filled 12.12 (+0.03R, −$1.30); C 2026-09-03 CNH stop 13.87 filled 13.88 (+0.02R, −$1.13); C 2026-06-11 SOXS stop 6.09 filled 6.1 (+0.02R, −$1.06); C 2026-07-21 DRAM stop 57.55 filled 57.57 (+0.02R, −$0.70); C 2026-09-04 IBIT stop 45.06 filled 45.07 (+0.02R, −$0.95).

### Entry slippage (C/F): signal price recovered from the bracket geometry

112 uncapped bracket entries; 26 log an entry equal to the signal to the cent (early June: fill price not recorded). Of the other 86: mean adverse entry slippage +0.021R (median +0.013R), total −$77.32; 58 adverse, 28 favourable.
Largest: C 2026-06-11 TQQQ signal 70.08 fill 69.93 (+0.14R); C 2026-07-31 INTC signal 93.45 fill 92.82 (+0.14R); C 2026-08-05 NOK signal 9.76 fill 9.74 (+0.13R); C 2026-07-29 DRAM signal 47.02 fill 46.82 (+0.12R); C 2026-07-09 NVDA signal 200.20 fill 199.7 (+0.12R).

### Clustered losing days (several losers on the same day in one bot)

- B: 33 days with 3+ losing trades, net −$1,836.27 on those days (66% of the −$2,766.83 lost on all red days). Worst days: 2026-10-29 −$175.83 (3 trades, 3 losers), 2026-11-27 −$133.84 (3 trades, 3 losers), 2026-11-06 −$132.64 (3 trades, 3 losers), 2026-08-28 −$131.82 (5 trades, 5 losers), 2026-06-10 −$130.69 (6 trades, 6 losers).
  Days with 2+ losers in the semis/Nasdaq-beta cluster: 20, net −$892.27.
- C: 8 days with 3+ losing trades, net −$1,096.78 on those days (45% of the −$2,414.06 lost on all red days). Worst days: 2026-10-29 −$282.80 (1 trades, 1 losers), 2026-11-06 −$276.16 (3 trades, 3 losers), 2026-08-24 −$189.73 (3 trades, 3 losers), 2026-06-08 −$153.52 (4 trades, 4 losers), 2026-07-28 −$139.32 (4 trades, 4 losers).
  Days with 2+ losers in the semis/Nasdaq-beta cluster: 7, net −$962.88.

### Days beyond the −$150 daily loss cap (logged realized P/L)

- B: none
- C: 2026-10-30 −$282.80, 2026-11-09 −$276.16, 2026-08-25 −$189.73, 2026-06-08 −$153.52
- F: none

### Operational census (stockbot.log)

| Event | B | C | F | First seen | Last seen |
|---|---:|---:|---:|---|---|
| cycle killed: network 'fetch failed' | 365 | 365 | 0 | 2026-06-17 | 2026-11-23 |
| cycle killed: Alpaca 5xx / timeout | 10 | 7 | 0 | 2026-08-18 | 2026-11-04 |
| short rejected at order time: 'cannot be sold short' | 159 | 151 | 0 | 2026-06-10 | 2026-06-12 |
| short rejected: 'account is not allowed to short' | 9 | 19 | 0 | 2026-07-23 | 2026-07-23 |
| skip: asset flagged not shortable | 341 | 358 | 0 | 2026-06-15 | 2026-11-19 |
| flatten: close not confirmed | 57 | 87 | 10 | 2026-06-09 | 2026-11-30 |
| flatten: 403 held_for_orders / insufficient qty | 10 | 23 | 0 | 2026-06-08 | 2026-08-03 |
| flatten: 404 position not found | 14 | 19 | 0 | 2026-06-15 | 2026-07-29 |
| flatten/API: 504 request timed out | 0 | 9 | 0 | 2026-06-16 | 2026-06-16 |
| alert: FLATTEN FAILED | 42 | 43 | 5 | 2026-07-28 | 2026-11-30 |
| STRANDED from prior session | 8 | 11 | 1 | 2026-08-04 | 2026-11-30 |
| STILL STRANDED after retry | 5 | 5 | 1 | 2026-08-04 | 2026-11-30 |
| entry order still partial after wait | 0 | 1 | 2 | 2026-11-24 | 2026-11-30 |
| CSV write failed (file locked) | 1 | 0 | 0 | 2026-09-02 | 2026-09-02 |
| no watchlist for today | 187 | 188 | 3 | 2026-06-22 | 2026-11-23 |
| Telegram send failed | 7 | 3 | 0 | 2026-06-11 | 2026-09-09 |
| risk: daily loss limit hit (cycles) | 7 | 21 | 0 | 2026-08-25 | 2026-10-30 |
| risk: max positions reached (cycles) | 226 | 276 | 0 | 2026-06-09 | 2026-11-19 |
| risk: sector cap skip | 45 | 33 | 0 | 2026-06-10 | 2026-11-19 |
| risk: notional cap shrinks risk, skip | 33 | 20 | 0 | 2026-06-16 | 2026-09-16 |
| risk: opposes held sector exposure, skip | 37 | 23 | 0 | 2026-06-10 | 2026-09-09 |

Short rejections by symbol: C:SQQQ×99, B:SQQQ×69, B:TSLL×52, C:TSLL×31, B:SNDQ×21, B:NVD×17, C:SNDQ×14, C:NVD×7.

### Cycle census

- B: 112 days with market-open cycles; 69 of them had <70 open cycles (machine asleep/off or late start; a full day is 78); 4 days had >80 cycles (2026-08-14, 2026-09-10, 2026-10-16, 2026-11-03); 1181 cycles off the 5-minute grid; duplicate cycle timestamps on 2026-09-15, 2026-09-16.
- C: 112 days with market-open cycles; 69 of them had <70 open cycles (machine asleep/off or late start; a full day is 78); 4 days had >80 cycles (2026-08-14, 2026-09-10, 2026-10-16, 2026-11-03); 1181 cycles off the 5-minute grid; duplicate cycle timestamps on 2026-09-15, 2026-09-16.
- F: 5 days with market-open cycles; 2 of them had <70 open cycles (machine asleep/off or late start; a full day is 78); 0 days had >80 cycles (); 0 cycles off the 5-minute grid; duplicate cycle timestamps on none.

### Sample size

- 95% CI half-width of ±5 pp around a ~50% win rate needs n ≈ 385 trades.
- One strategy, H0 45% vs true 55% (two-sided α=0.05, 80% power): n ≈ 195.
- Two strategies, 45% vs 55% (two-sided α=0.05, 80% power): n ≈ 392 trades per strategy.
- B: observed σ(R) = 0.85; to detect a true expectancy of +0.10R vs 0 (α=0.05, 80% power) needs n ≈ 564 trades.
- B: observed σ(R) = 0.85; to detect a true expectancy of +0.20R vs 0 (α=0.05, 80% power) needs n ≈ 141 trades.
- C: observed σ(R) = 0.95; to detect a true expectancy of +0.10R vs 0 (α=0.05, 80% power) needs n ≈ 715 trades.
- C: observed σ(R) = 0.95; to detect a true expectancy of +0.20R vs 0 (α=0.05, 80% power) needs n ≈ 179 trades.

## Appendix B — per-trade list (all 476 logged entries plus the orphan exit)

Columns: bot, era, entry date, symbol, side, qty, entry fill, OR stop, exit kind (trail/tgt) and level, initial risk $, logged risk $, entry cycle (ET), exit date and cycle, minutes held (same day), exit class, P/L $, R, status, unexited qty, unpriced flag, scanner category, prior-day move %, prior-day range %, OR-stop distance %, SPY-VWAP bucket, day stance, stance line, inverse, beta cluster, flags.

```csv
bot,era,date,sym,side,qty,entry,stop,kind,level,R_usd,risk_logged,entry_min,exit_date,exit_min,hold_min,cls,pnl,R,status,missing_qty,unpriced,category,prior_move,prior_range,or_risk_pct,regime_bucket,day_stance,stance_label,inverse,beta,flagset
B,E1 Jun08-Jul27,2026-06-08,TSLL,long,121,13.37,12.96,trail,0.41,49.61,50.0,09:55,2026-06-08,15:55,360,EOD flatten,57.48,1.159,complete,0,False,High Volatility,-13.29,16.86,3.067,no regime line,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-08,BITO,long,230,8.68,8.62,trail,0.07,16.1,16.0,09:55,2026-06-08,11:40,105,trail-stop,0.0,0.0,complete,0,True,Most Active,-5.14,4.97,0.691,no regime line,no file (pre 07-29),n/a,False,False,unpriced-exit
B,E1 Jun08-Jul27,2026-06-08,SOXL,short,4,202.23,212.9,trail,10.64,42.56,43.0,10:00,2026-06-08,10:40,40,trail-stop,-40.67,-0.956,complete,0,False,High Volatility,-30.72,22.23,5.276,no regime line,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-08,SOXS,long,118,6.04,5.62,trail,0.4,47.2,47.0,10:00,2026-06-08,15:55,355,EOD flatten,-2.66,-0.056,partial,111,False,High Volatility,31.48,17.95,6.954,no regime line,no file (pre 07-29),n/a,True,True,superseded-by-new-entry
B,E1 Jun08-Jul27,2026-06-08,MRVL,short,2,282.12,292.18,trail,10.13,20.26,20.0,10:00,2026-06-08,15:55,355,EOD flatten,-18.72,-0.924,complete,0,False,Big Mover %,-16.75,13.12,3.566,no regime line,no file (pre 07-29),n/a,False,True,negative-qty-exit-row
B,E1 Jun08-Jul27,2026-06-08,INTC,short,11,106.89,110.9,trail,4.02,44.22,44.0,10:00,2026-06-08,15:55,355,EOD flatten,-3.05,-0.069,partial,10,False,Mid-Priced,-11.46,7.59,3.752,no regime line,no file (pre 07-29),n/a,False,True,negative-qty-exit-row;superseded-by-new-entry
B,E1 Jun08-Jul27,2026-06-08,IBIT,long,55,36.11,35.85,trail,0.25,13.75,14.0,10:00,2026-06-08,11:40,100,trail-stop,0.97,0.071,complete,0,False,Mid-Priced,-5.17,5.12,0.72,no regime line,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-09,TQQQ,long,25,79.32,77.75,trail,0.87,21.75,39.0,09:50,2026-06-09,09:55,5,trail-stop,-20.9,-0.961,complete,0,False,Mid-Priced,4.51,4.03,1.979,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-09,MRVL,short,2,281.89,302.15,trail,7.7,15.4,40.0,10:00,2026-06-09,13:05,185,trail-stop,59.62,3.871,complete,0,False,High Volatility,9.6,8.15,7.187,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-09,INTC,short,17,111.57,113.99,trail,1.87,31.79,36.0,10:00,2026-06-09,10:25,25,trail-stop,13.32,0.419,complete,0,False,High Volatility,11.33,5.29,2.169,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-09,NOK,short,99,14.1,14.61,trail,0.32,31.68,50.0,10:15,2026-06-09,13:05,170,trail-stop,59.4,1.875,complete,0,False,Most Active,1.71,4.09,3.617,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-09,KEEL,short,83,5.75,6.36,trail,0.21,17.43,50.0,10:50,2026-06-09,13:05,135,trail-stop,30.71,1.762,complete,0,False,High Volatility,10.24,10.21,10.609,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-09,SQQQ,long,13,43.67,39.93,trail,0.82,10.66,48.0,14:10,2026-06-09,14:35,25,trail-stop,-8.12,-0.762,complete,0,False,Mid-Priced,-4.49,4.41,8.564,against tape (<0),no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-06-10,SOXS,short,92,5.73,6.27,trail,0.26,23.92,50.0,09:50,2026-06-10,09:55,5,trail-stop,-23.92,-1.0,complete,0,False,High Volatility,4.68,37.21,9.424,>=0.25%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-06-10,SOXL,long,2,208.25,190.0,trail,8.39,16.78,36.0,09:50,2026-06-10,09:55,5,trail-stop,-17.37,-1.035,complete,0,False,High Volatility,-4.5,32.22,8.764,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-10,NOK,long,113,14.01,13.55,trail,0.21,23.73,50.0,09:50,2026-06-10,09:55,5,trail-stop,-22.6,-0.952,complete,0,False,Big Mover %,-5.04,9.81,3.283,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-10,DRAM,long,18,60.42,57.77,trail,1.35,24.3,48.0,09:50,2026-06-10,10:05,15,trail-stop,-24.36,-1.002,complete,0,False,Mid-Priced,-1.22,12.83,4.386,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-10,MRVL,long,5,269.5,260.58,trail,8.09,40.45,44.0,10:25,2026-06-10,10:50,25,trail-stop,-26.77,-0.662,complete,0,False,Big Mover %,-7.67,19.29,3.31,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-10,SQQQ,long,35,44.29,42.79,trail,0.97,33.95,49.0,11:15,2026-06-10,12:00,45,trail-stop,-15.67,-0.462,complete,0,False,Mid-Priced,3.42,16.9,3.387,>=0.25%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-06-11,TQQQ,long,28,71.48,70.13,trail,1.36,38.08,35.0,09:50,2026-06-11,10:15,25,trail-stop,4.04,0.106,complete,0,False,High Volatility,-5.92,7.94,1.889,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-11,SOXL,long,4,205.63,193.32,trail,8.88,35.52,49.0,09:55,2026-06-11,10:20,25,trail-stop,-19.5,-0.549,complete,0,False,High Volatility,-10.7,18.61,5.986,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-11,SOXS,short,46,5.61,6.09,trail,0.21,9.66,50.0,09:55,2026-06-11,16:00,365,trail-stop,16.18,1.675,complete,0,False,High Volatility,11.05,16.84,8.556,>=0.25%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-06-11,SQQQ,long,44,44.81,44.02,trail,1.15,50.6,31.0,11:00,2026-06-11,11:20,20,trail-stop,-40.92,-0.809,complete,0,False,Mid-Priced,6.07,7.47,1.763,>=0.25%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-06-12,CPNG,short,71,16.39,17.07,trail,0.33,23.43,50.0,09:55,2026-06-12,11:05,70,trail-stop,-25.56,-1.091,complete,0,False,Big Mover %,14.22,9.04,4.149,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-12,NOK,long,75,14.88,14.23,trail,0.27,20.25,50.0,10:05,2026-06-12,10:50,45,trail-stop,-12.48,-0.616,complete,0,False,Most Active,5.38,5.69,4.368,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-12,RDW,long,49,16.32,15.29,trail,0.72,35.28,49.0,10:40,2026-06-12,10:50,10,trail-stop,-31.85,-0.903,complete,0,False,High Volatility,14.93,17.2,6.311,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-12,SMCI,long,30,31.04,29.46,trail,0.89,26.7,49.0,10:40,2026-06-12,11:35,55,trail-stop,-4.21,-0.158,complete,0,False,High Volatility,9.23,11.68,5.09,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-15,NOK,short,119,14.49,14.91,trail,0.21,24.99,50.0,10:15,2026-06-15,10:55,40,trail-stop,1.19,0.048,complete,0,False,Most Active,4.82,5.82,2.899,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-15,SMCI,short,50,31.1,32.07,trail,0.86,43.0,50.0,10:15,2026-06-15,15:50,335,EOD flatten,-1.19,-0.028,complete,0,False,Mid-Priced,-4.72,7.55,3.119,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-15,RDW,short,51,15.01,15.99,trail,0.57,29.07,50.0,10:25,2026-06-15,12:20,115,trail-stop,-14.28,-0.491,complete,0,False,High Volatility,-11.53,10.62,6.529,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-16,MRVL,long,3,313.76,299.24,trail,5.03,15.09,42.0,09:50,2026-06-16,10:05,15,trail-stop,-11.72,-0.777,complete,0,False,High Volatility,10.44,8.27,4.628,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-16,ACHR,short,367,5.43,5.55,trail,0.07,25.69,40.0,10:00,2026-06-16,10:40,40,trail-stop,47.71,1.857,complete,0,False,High Volatility,9.04,5.24,2.21,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-16,NOK,short,102,14.29,14.78,trail,0.25,25.5,50.0,10:15,2026-06-16,14:35,260,trail-stop,27.54,1.08,complete,0,False,Most Active,0.34,4.31,3.429,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-16,SMCI,short,64,29.93,30.7,trail,0.48,30.72,50.0,10:15,2026-06-16,10:55,40,trail-stop,16.0,0.521,complete,0,False,Mid-Priced,1.35,4.23,2.573,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-16,ONDS,short,106,9.25,9.74,trail,0.19,20.14,50.0,10:25,2026-06-16,10:45,20,trail-stop,-8.5,-0.422,complete,0,False,High Volatility,1.93,5.38,5.297,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-16,SQQQ,long,53,37.07,36.38,trail,0.44,23.32,35.0,10:40,2026-06-16,15:50,310,trail-stop,25.91,1.111,complete,0,False,Big Mover %,-9.15,3.25,1.861,0-0.10%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-06-17,MRVL,short,4,283.76,295.16,trail,5.86,23.44,44.0,10:00,2026-06-17,10:15,15,trail-stop,-22.48,-0.959,complete,0,False,Big Mover %,-9.83,12.81,4.017,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-17,INTC,short,12,118.29,122.32,trail,2.63,31.56,50.0,10:00,2026-06-17,10:30,30,trail-stop,-30.5,-0.966,complete,0,False,Big Mover %,-8.45,9.36,3.407,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-17,NOK,short,93,13.84,14.37,trail,0.2,18.6,50.0,10:10,2026-06-17,11:00,50,trail-stop,-8.37,-0.45,complete,0,False,Most Active,-5.77,7.0,3.829,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-23,KEEL,long,114,6.49,6.04,trail,0.26,29.64,50.0,09:50,2026-06-23,10:50,60,trail-stop,13.18,0.445,complete,0,False,High Volatility,6.06,11.66,6.934,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-23,NOK,long,129,13.64,13.22,trail,0.15,19.35,50.0,09:50,2026-06-23,10:35,45,trail-stop,13.51,0.698,complete,0,False,Big Mover %,7.12,5.38,3.079,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-23,MARA,long,52,14.94,13.98,trail,0.29,15.08,49.0,10:00,2026-06-23,10:25,25,trail-stop,12.32,0.817,complete,0,False,High Volatility,4.36,13.19,6.426,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-23,NFLX,short,27,72.84,73.89,trail,0.73,19.71,28.0,11:10,2026-06-23,14:35,205,trail-stop,-17.56,-0.891,complete,0,False,Most Active,-5.75,6.93,1.442,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-23,PLTR,short,16,118.29,120.87,trail,1.2,19.2,41.0,11:20,2026-06-23,15:55,275,trail-stop,24.25,1.263,complete,0,False,Big Mover %,-6.99,7.63,2.181,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-24,T,short,88,22.54,22.89,trail,0.23,20.24,32.0,10:00,2026-06-24,10:20,20,trail-stop,-9.57,-0.473,complete,0,False,Mid-Priced,3.3,3.51,1.553,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-24,KEEL,short,61,6.02,6.88,trail,0.3,18.3,50.0,10:20,2026-06-24,16:00,340,trail-stop,-0.18,-0.01,complete,0,True,High Volatility,-0.98,13.41,14.286,0.10-0.25%,no file (pre 07-29),n/a,False,False,unpriced-exit
B,E1 Jun08-Jul27,2026-06-24,SQQQ,long,49,40.27,39.18,trail,0.68,33.32,49.0,10:20,2026-06-24,10:30,10,trail-stop,-26.46,-0.794,complete,0,False,Big Mover %,9.99,4.17,2.707,0.10-0.25%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-06-24,NVD,long,379,5.29,5.15,trail,0.07,26.53,45.0,10:20,2026-06-24,10:30,10,trail-stop,-22.83,-0.861,complete,0,False,Big Mover %,8.3,3.13,2.647,0.10-0.25%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-06-24,SPCX,long,7,157.69,150.79,trail,4.85,33.95,48.0,10:25,2026-06-24,13:35,190,trail-stop,-20.65,-0.608,complete,0,False,High Volatility,0.97,12.16,4.376,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-24,INTC,long,9,135.17,130.04,trail,2.69,24.21,46.0,10:50,2026-06-24,12:40,110,trail-stop,-16.6,-0.686,complete,0,False,High Volatility,-6.2,7.29,3.795,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-25,KEEL,short,72,5.73,6.41,trail,0.21,15.12,49.0,09:50,2026-06-25,10:15,25,trail-stop,1.47,0.097,complete,0,False,High Volatility,-7.14,14.99,11.867,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-25,ONDS,short,156,7.6,7.93,trail,0.14,21.84,50.0,09:50,2026-06-25,10:10,20,trail-stop,23.34,1.069,complete,0,False,High Volatility,-10.13,9.85,4.342,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-25,BITO,short,233,8.06,8.29,trail,0.08,18.64,50.0,09:50,2026-06-25,15:50,360,trail-stop,23.82,1.278,complete,0,False,Most Active,-4.07,4.9,2.854,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-25,NVD,long,116,5.53,5.19,trail,0.11,12.76,50.0,09:50,2026-06-25,16:00,370,trail-stop,0.0,0.0,complete,0,True,Most Active,1.15,4.79,6.148,>=0.25%,no file (pre 07-29),n/a,True,True,unpriced-exit
B,E1 Jun08-Jul27,2026-06-25,AAL,long,112,17.83,17.48,trail,0.28,31.36,39.0,10:35,2026-06-25,11:10,35,trail-stop,-7.84,-0.25,complete,0,False,Big Mover %,8.09,6.07,1.963,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-25,IBIT,short,39,33.36,34.65,trail,0.47,18.33,50.0,11:15,2026-06-25,12:10,55,trail-stop,-14.82,-0.809,complete,0,False,Mid-Priced,-3.99,4.89,3.867,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-26,BITO,long,246,8.13,7.99,trail,0.08,19.68,32.0,09:55,2026-06-26,10:40,45,trail-stop,-7.38,-0.375,complete,0,False,Most Active,-1.11,4.83,1.722,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-26,IBIT,long,59,33.82,33.27,trail,0.34,20.06,32.0,09:55,2026-06-26,10:40,45,trail-stop,-4.14,-0.206,complete,0,False,Mid-Priced,-1.12,5.22,1.626,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-26,DRAM,long,25,73.28,71.34,trail,1.74,43.5,48.0,10:00,2026-06-26,10:40,40,trail-stop,-6.39,-0.147,complete,0,False,Big Mover %,10.23,7.68,2.647,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-26,INTC,long,10,130.16,125.6,trail,3.53,35.3,46.0,10:05,2026-06-26,11:15,70,trail-stop,-25.1,-0.711,complete,0,False,High Volatility,0.82,10.9,3.503,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-26,AAPL,long,7,279.22,274.25,trail,2.88,20.16,35.0,10:40,2026-06-26,11:45,65,trail-stop,-11.62,-0.576,complete,0,False,Big Mover %,-6.17,5.18,1.78,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-29,WEN,long,121,7.67,7.41,trail,0.36,43.56,50.0,09:50,2026-06-29,15:50,360,trail-stop,12.74,0.292,complete,0,True,High Volatility,6.41,13.91,3.39,0.10-0.25%,no file (pre 07-29),n/a,False,False,unpriced-exit
B,E1 Jun08-Jul27,2026-06-29,NFLX,long,26,75.41,74.09,trail,1.37,35.62,35.0,09:50,2026-06-29,12:45,175,trail-stop,-18.68,-0.524,complete,0,False,Mid-Priced,3.82,5.11,1.75,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-29,KEEL,short,110,5.73,6.19,trail,0.26,28.6,50.0,10:00,2026-06-29,15:50,350,trail-stop,5.35,0.187,complete,0,False,High Volatility,2.22,11.21,8.028,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-29,NOK,short,28,12.45,12.86,trail,0.16,4.48,50.0,10:00,2026-06-29,15:55,355,trail-stop,-9.96,-2.223,complete,0,False,Big Mover %,-6.84,4.63,3.293,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-06-30,SMCI,long,62,28.77,28.18,trail,0.59,36.58,50.0,09:50,2026-06-30,16:00,370,trail-stop,26.41,0.722,complete,0,False,High Volatility,-8.11,11.06,2.051,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-30,INTC,long,11,136.09,131.6,trail,2.02,22.22,46.0,09:55,2026-06-30,14:25,270,trail-stop,46.48,2.092,complete,0,False,High Volatility,3.14,10.53,3.299,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-30,TQQQ,long,25,79.34,77.18,trail,0.88,22.0,49.0,09:55,2026-06-30,10:55,60,trail-stop,1.31,0.06,complete,0,False,Big Mover %,7.88,7.96,2.722,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-06-30,TSLA,long,4,414.1,406.39,trail,4.14,16.56,32.0,10:10,2026-06-30,15:55,345,trail-stop,29.72,1.795,complete,0,False,Big Mover %,8.62,8.88,1.862,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-01,INTC,long,14,135.32,132.49,trail,2.52,35.28,39.0,09:50,2026-07-01,10:05,15,trail-stop,-29.54,-0.837,complete,0,False,High Volatility,5.97,8.11,2.091,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-01,QXO,long,112,17.72,17.25,trail,0.48,53.76,50.0,10:05,2026-07-01,11:40,95,trail-stop,-10.08,-0.188,complete,0,False,High Volatility,-2.97,12.24,2.652,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-01,TSLL,long,96,14.59,14.05,trail,0.27,25.92,50.0,10:10,2026-07-01,11:00,50,trail-stop,-10.56,-0.407,complete,0,False,High Volatility,4.15,9.06,3.701,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-02,SPCX,long,12,160.12,156.84,trail,3.0,36.0,38.0,09:50,2026-07-02,10:45,55,trail-stop,-24.05,-0.668,complete,0,False,High Volatility,-7.62,9.07,2.048,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-02,NKE,long,44,44.97,43.92,trail,0.66,29.04,46.0,09:50,2026-07-02,10:10,20,trail-stop,-26.84,-0.924,complete,0,False,High Volatility,5.07,7.53,2.335,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-02,CRWV,long,21,86.67,84.39,trail,1.92,40.32,48.0,09:50,2026-07-02,10:20,30,trail-stop,-9.87,-0.245,complete,0,False,Big Mover %,-13.88,5.89,2.631,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-02,INTC,long,9,129.66,124.51,trail,2.62,23.58,46.0,09:55,2026-07-02,10:20,25,trail-stop,-13.75,-0.583,complete,0,False,Big Mover %,-8.94,6.67,3.972,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-02,DRAM,short,27,63.78,65.49,trail,1.43,38.61,49.0,10:25,2026-07-02,11:35,70,trail-stop,46.0,1.191,complete,0,False,Big Mover %,-10.69,4.25,2.681,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-02,NVD,long,370,5.4,5.31,trail,0.08,29.6,33.0,10:45,2026-07-02,11:45,60,trail-stop,7.4,0.25,complete,0,False,Most Active,2.3,5.91,1.667,>=0.25%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-07-06,ONDS,long,166,7.62,7.32,trail,0.11,18.26,50.0,09:50,2026-07-06,10:05,15,trail-stop,-1.66,-0.091,complete,0,False,High Volatility,-6.56,13.53,3.937,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-06,IREN,long,15,44.12,41.78,trail,1.81,27.15,48.0,09:50,2026-07-06,16:00,370,trail-stop,-0.24,-0.009,complete,0,True,High Volatility,-10.43,13.43,5.304,0-0.10%,no file (pre 07-29),n/a,False,False,unpriced-exit
B,E1 Jun08-Jul27,2026-07-06,DRAM,long,30,65.41,64.31,trail,0.65,19.5,33.0,09:50,2026-07-06,10:00,10,trail-stop,-10.29,-0.528,complete,0,False,Big Mover %,-7.82,10.62,1.682,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-06,VZ,short,26,42.18,43.12,trail,0.61,15.86,43.0,10:05,2026-07-06,15:50,345,EOD flatten,0.66,0.042,complete,0,False,Mid-Priced,1.3,5.43,2.229,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-06,RIVN,long,47,19.43,18.39,trail,0.53,24.91,49.0,10:10,2026-07-06,15:55,345,trail-stop,22.09,0.887,complete,0,False,High Volatility,8.51,10.96,5.353,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-06,NVDA,long,10,197.09,194.0,trail,1.97,19.7,31.0,10:10,2026-07-06,15:55,345,trail-stop,-6.9,-0.35,complete,0,False,Most Active,-1.53,3.91,1.568,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-07,JOBY,short,153,8.48,8.81,trail,0.13,19.89,50.0,09:50,2026-07-07,11:10,80,trail-stop,45.9,2.308,complete,0,False,High Volatility,5.06,12.07,3.892,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-07,IREN,short,46,41.62,42.67,trail,1.01,46.46,50.0,09:50,2026-07-07,10:50,60,trail-stop,65.78,1.416,complete,0,False,Big Mover %,12.95,7.59,2.523,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-07,WULF,short,45,20.75,21.87,trail,0.53,23.85,50.0,09:55,2026-07-07,10:50,55,trail-stop,50.4,2.113,complete,0,False,High Volatility,4.82,12.52,5.398,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-07,OPEN,short,357,5.05,5.19,trail,0.09,32.13,50.0,09:55,2026-07-07,10:30,35,trail-stop,14.28,0.444,complete,0,False,High Volatility,3.15,9.61,2.772,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-07,TSLA,short,4,409.46,419.51,trail,5.47,21.88,40.0,10:30,2026-07-07,12:55,145,trail-stop,-1.57,-0.072,complete,0,False,Big Mover %,6.87,7.4,2.454,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-09,SMCI,short,67,28.37,29.12,trail,0.58,38.86,50.0,10:20,2026-07-09,10:30,10,trail-stop,-26.5,-0.682,complete,0,False,High Volatility,8.07,8.32,2.644,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-09,NVDA,short,10,199.62,204.46,trail,2.0,20.0,50.0,10:20,2026-07-09,13:10,170,trail-stop,-14.15,-0.708,complete,0,False,Big Mover %,4.53,5.07,2.425,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-09,INTC,short,14,113.23,116.55,trail,3.01,42.14,47.0,10:25,2026-07-10,15:50,,overnight (next-day flatten),48.02,1.14,complete,0,False,High Volatility,1.82,5.58,2.932,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-09,NOK,long,157,12.68,12.39,trail,0.17,26.69,44.0,10:30,2026-07-09,13:10,160,trail-stop,0.0,0.0,complete,0,True,Most Active,2.06,3.3,2.287,0-0.10%,no file (pre 07-29),n/a,False,False,unpriced-exit
B,E1 Jun08-Jul27,2026-07-09,DRAM,short,30,64.76,66.1,trail,0.99,29.7,41.0,10:35,2026-07-09,13:20,165,trail-stop,-21.78,-0.733,complete,0,False,High Volatility,6.09,6.19,2.069,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-10,TQQQ,long,26,76.36,75.25,trail,0.76,19.76,28.0,09:50,2026-07-10,10:25,35,trail-stop,-15.24,-0.771,complete,0,False,Mid-Priced,2.7,4.82,1.454,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-10,RIVN,long,107,18.69,18.25,trail,0.28,29.96,47.0,09:55,2026-07-10,10:00,5,trail-stop,-24.62,-0.822,complete,0,False,High Volatility,8.89,10.96,2.354,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-10,MARA,short,50,12.69,13.68,trail,0.29,14.5,49.0,10:15,2026-07-10,10:50,35,trail-stop,3.18,0.219,complete,0,False,High Volatility,9.91,13.8,7.801,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-10,OPEN,short,121,5.08,5.49,trail,0.14,16.94,50.0,10:15,2026-07-10,15:50,335,trail-stop,20.85,1.231,complete,0,False,High Volatility,10.23,13.42,8.071,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-10,NOK,short,160,12.44,12.62,trail,0.13,20.8,26.0,10:25,2026-07-10,11:30,65,trail-stop,8.0,0.385,complete,0,False,Most Active,8.49,5.91,1.447,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-10,WULF,short,21,22.03,23.64,trail,0.54,11.34,49.0,10:55,2026-07-10,15:55,300,trail-stop,-5.56,-0.49,complete,0,False,Mid-Priced,1.73,6.5,7.308,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-13,NVDA,short,9,207.1,210.54,trail,2.19,19.71,31.0,09:55,2026-07-13,10:05,10,trail-stop,-18.89,-0.958,complete,0,False,Most Active,4.09,4.41,1.661,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-13,FRMI,short,149,6.44,6.78,trail,0.24,35.76,50.0,10:05,2026-07-13,15:45,340,trail-stop,20.86,0.583,complete,0,False,High Volatility,-10.1,11.77,5.28,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-13,MARA,short,104,12.15,12.64,trail,0.25,26.0,50.0,10:20,2026-07-13,10:35,15,trail-stop,-22.88,-0.88,complete,0,False,High Volatility,-4.58,9.92,4.033,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-13,DRAM,long,25,58.23,56.31,trail,0.97,24.25,48.0,10:30,2026-07-13,11:50,80,trail-stop,-17.95,-0.74,complete,0,False,Mid-Priced,-1.97,3.89,3.297,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-14,SOFI,long,59,18.78,18.17,trail,0.24,14.16,50.0,10:00,2026-07-14,15:50,350,trail-stop,-13.48,-0.952,complete,0,False,High Volatility,-3.48,6.24,3.248,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-14,ORCL,short,13,128.88,132.66,trail,2.53,32.89,48.0,10:05,2026-07-14,15:55,350,trail-stop,11.19,0.34,complete,0,False,Big Mover %,-6.39,5.7,2.933,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-14,INTC,short,18,105.34,107.98,trail,2.0,36.0,45.0,10:05,2026-07-14,11:05,60,trail-stop,-4.14,-0.115,complete,0,False,Most Active,-6.21,4.09,2.506,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-14,DRAM,short,30,59.74,61.33,trail,1.0,30.0,50.0,10:10,2026-07-14,10:25,15,trail-stop,-8.49,-0.283,complete,0,False,Big Mover %,-9.28,3.82,2.662,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-14,NOK,short,171,11.69,11.94,trail,0.17,29.07,41.0,10:25,2026-07-14,15:50,325,EOD flatten,0.36,0.012,partial,165,False,Most Active,-6.04,5.16,2.139,0-0.10%,no file (pre 07-29),n/a,False,False,superseded-by-new-entry
B,E1 Jun08-Jul27,2026-07-14,TSLL,long,158,12.63,12.38,trail,0.15,23.7,38.0,11:10,2026-07-14,11:20,10,trail-stop,-9.75,-0.411,complete,0,False,High Volatility,-6.37,6.89,1.979,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-15,PLTR,short,14,133.22,136.78,trail,1.38,19.32,49.0,09:50,2026-07-15,10:15,25,trail-stop,-16.45,-0.851,complete,0,False,High Volatility,2.82,10.57,2.672,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-15,BMNR,short,55,16.1,16.93,trail,0.33,18.15,50.0,09:50,2026-07-15,15:50,360,trail-stop,-8.52,-0.469,complete,0,False,Big Mover %,11.46,6.18,5.155,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-15,NU,short,145,13.76,14.07,trail,0.14,20.3,42.0,09:50,2026-07-15,10:30,40,trail-stop,-21.75,-1.071,complete,0,False,Most Active,2.12,3.82,2.253,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-15,DRAM,short,29,58.99,60.69,trail,0.7,20.3,50.0,09:50,2026-07-15,10:50,60,trail-stop,53.61,2.641,complete,0,False,Mid-Priced,6.98,4.33,2.882,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-15,CLSK,short,37,13.49,14.86,trail,0.66,24.42,50.0,10:25,2026-07-15,13:05,160,trail-stop,-11.08,-0.454,complete,0,False,High Volatility,8.44,15.55,10.156,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-15,WULF,short,13,18.92,19.92,trail,0.51,6.63,49.0,10:40,2026-07-15,15:50,310,EOD flatten,-7.02,-1.059,complete,0,False,High Volatility,-7.13,11.01,5.285,0-0.10%,no file (pre 07-29),n/a,False,False,over-exit(38>13)
B,E1 Jun08-Jul27,2026-07-15,NOK,short,57,11.16,12.04,trail,0.16,9.12,50.0,10:50,2026-07-15,13:30,160,trail-stop,9.12,1.0,complete,0,False,Most Active,0.26,3.76,7.885,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-16,SOXS,long,20,51.45,49.04,trail,0.99,19.8,50.0,09:50,2026-07-16,15:50,360,trail-stop,-17.11,-0.864,complete,0,False,High Volatility,8.04,12.81,4.684,0-0.10%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-07-16,TE,short,188,6.16,6.41,trail,0.17,31.96,50.0,09:50,2026-07-16,10:10,20,trail-stop,-15.04,-0.471,complete,0,False,High Volatility,-2.92,11.72,4.058,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-16,SKHY,short,8,162.01,168.11,trail,6.18,49.44,49.0,09:50,2026-07-16,15:55,365,trail-stop,48.59,0.983,complete,0,False,High Volatility,-9.01,11.68,3.765,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-16,DRAM,short,29,53.2,54.74,trail,1.17,33.93,49.0,09:50,2026-07-16,15:50,360,trail-stop,-26.81,-0.79,complete,0,False,Big Mover %,-6.28,9.39,2.895,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-17,SKHY,long,6,153.09,145.6,trail,3.86,23.16,46.0,09:55,2026-07-17,10:15,20,trail-stop,31.7,1.369,complete,0,False,High Volatility,-13.42,10.08,4.893,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-17,DRAM,long,19,51.14,48.64,trail,0.97,18.43,48.0,10:00,2026-07-17,15:50,350,trail-stop,19.78,1.073,complete,0,False,Big Mover %,-8.64,5.22,4.889,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-17,JOBY,long,178,7.17,6.89,trail,0.11,19.58,50.0,10:05,2026-07-17,10:20,15,trail-stop,-3.56,-0.182,complete,0,False,High Volatility,-2.7,6.78,3.905,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-17,INTC,long,9,95.15,89.67,trail,2.01,18.09,50.0,10:10,2026-07-17,10:35,25,trail-stop,-9.35,-0.517,complete,0,False,High Volatility,-5.81,6.27,5.759,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-17,NOK,long,166,10.13,9.84,trail,0.16,26.56,50.0,10:15,2026-07-17,10:50,35,trail-stop,-13.71,-0.516,complete,0,False,Big Mover %,-7.69,5.89,2.863,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-20,NFLX,short,25,66.75,68.34,trail,1.18,29.5,43.0,10:00,2026-07-20,15:55,355,trail-stop,-27.96,-0.948,complete,0,False,Big Mover %,-7.66,6.71,2.382,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-20,SOXS,long,25,51.34,49.37,trail,1.6,40.0,49.0,10:10,2026-07-20,10:30,20,trail-stop,-0.57,-0.014,complete,0,False,High Volatility,5.54,17.45,3.837,0.10-0.25%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-07-20,DRAM,short,37,53.89,55.19,trail,0.87,32.19,48.0,10:15,2026-07-20,11:25,70,trail-stop,-5.09,-0.158,complete,0,False,Mid-Priced,0.41,13.55,2.412,>=0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-21,MARA,long,130,12.21,11.81,trail,0.19,24.7,50.0,10:00,2026-07-21,15:50,350,trail-stop,46.41,1.879,complete,0,False,Big Mover %,8.97,8.37,3.276,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-21,TSLG,long,140,5.55,5.34,trail,0.07,9.8,50.0,10:00,2026-07-21,15:50,350,EOD flatten,-1.07,-0.109,complete,0,False,Most Active,-5.84,8.52,3.784,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-21,NU,long,141,14.15,13.87,trail,0.15,21.15,39.0,10:05,2026-07-21,11:00,55,trail-stop,-7.05,-0.333,complete,0,False,Most Active,2.94,4.48,1.979,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-21,SOXS,long,16,48.85,45.87,trail,1.36,21.76,47.0,10:10,2026-07-21,10:20,10,trail-stop,-18.16,-0.835,complete,0,False,High Volatility,-6.02,17.45,6.1,0-0.10%,no file (pre 07-29),n/a,True,True,
B,E1 Jun08-Jul27,2026-07-21,DRAM,long,34,57.6,56.68,trail,0.82,27.88,31.0,10:45,2026-07-21,15:30,285,trail-stop,31.28,1.122,complete,0,False,Mid-Priced,0.92,4.17,1.597,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-21,SNXX,long,40,17.17,15.9,trail,0.53,21.2,50.0,11:10,2026-07-21,14:30,200,trail-stop,2.76,0.13,complete,0,False,High Volatility,-1.67,26.23,7.397,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-22,MARA,long,94,12.5,11.94,trail,0.21,19.74,50.0,09:50,2026-07-22,10:20,30,trail-stop,1.26,0.064,complete,0,False,High Volatility,4.93,7.87,4.48,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-22,DRAM,long,28,57.89,56.09,trail,1.08,30.24,50.0,09:55,2026-07-22,15:55,360,trail-stop,5.45,0.18,complete,0,False,Big Mover %,10.73,5.07,3.109,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-22,INTC,long,12,105.78,101.62,trail,1.98,23.76,49.0,09:55,2026-07-22,12:45,170,trail-stop,-11.03,-0.464,complete,0,False,Big Mover %,8.58,4.74,3.933,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-22,NU,short,102,14.02,14.52,trail,0.17,17.34,50.0,10:25,2026-07-22,11:25,60,trail-stop,-4.85,-0.28,complete,0,False,Most Active,2.82,3.93,3.566,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-22,T,short,67,22.87,23.63,trail,0.43,28.81,50.0,10:25,2026-07-22,15:50,325,EOD flatten,-2.31,-0.08,partial,49,False,Most Active,1.3,3.08,3.323,0-0.10%,no file (pre 07-29),n/a,False,False,superseded-by-new-entry
B,E1 Jun08-Jul27,2026-07-23,PATH,long,161,10.92,10.61,trail,0.21,33.81,50.0,09:55,2026-07-23,10:10,15,trail-stop,-31.15,-0.921,complete,0,False,High Volatility,-11.01,13.37,2.839,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-24,CMCSA,long,54,22.22,21.29,trail,0.37,19.98,49.0,09:50,2026-07-24,15:50,360,EOD flatten,-0.54,-0.027,complete,0,False,High Volatility,-6.88,8.7,4.185,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-24,AAL,long,143,13.99,13.68,trail,0.21,30.03,42.0,09:50,2026-07-24,14:20,270,trail-stop,51.48,1.714,complete,0,False,Big Mover %,-8.01,5.93,2.216,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-24,QS,short,200,4.84,5.1,trail,0.11,22.0,50.0,09:55,2026-07-24,10:30,35,trail-stop,-16.0,-0.727,complete,0,False,High Volatility,-12.95,13.64,5.372,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-24,MARA,short,98,12.22,12.71,trail,0.28,27.44,50.0,09:55,2026-07-24,15:55,360,trail-stop,-22.75,-0.829,complete,0,False,High Volatility,2.9,8.48,4.01,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-24,T,long,73,23.65,23.04,trail,0.26,18.98,49.0,10:30,2026-07-24,15:55,325,trail-stop,3.16,0.166,complete,0,False,Most Active,-0.46,3.48,2.579,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-27,INTC,short,16,91.89,94.97,trail,1.69,27.04,50.0,09:55,2026-07-27,10:55,60,trail-stop,51.09,1.889,complete,0,False,High Volatility,-7.68,10.07,3.352,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E1 Jun08-Jul27,2026-07-27,SOXS,long,10,53.18,49.55,trail,1.71,17.1,48.0,10:00,2026-07-27,15:50,350,trail-stop,35.45,2.073,partial,2,False,High Volatility,13.12,13.52,6.826,>=0.25%,no file (pre 07-29),n/a,True,True,superseded-by-new-entry
B,E1 Jun08-Jul27,2026-07-27,NOK,short,110,9.16,9.36,trail,0.11,12.1,44.0,10:00,2026-07-27,15:55,355,trail-stop,18.31,1.513,complete,0,False,Most Active,-6.69,7.0,2.183,>=0.25%,no file (pre 07-29),n/a,False,False,
B,E1 Jun08-Jul27,2026-07-27,CLF,short,112,11.83,12.28,trail,0.2,22.4,50.0,11:15,2026-07-27,14:55,220,trail-stop,16.8,0.75,complete,0,False,Big Mover %,9.05,8.99,3.804,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E2 Jul28 dup-orders,2026-07-28,SKHY,short,6,129.14,136.45,trail,4.09,24.54,43.0,09:55,2026-07-28,10:45,50,trail-stop,-19.54,-0.796,complete,0,False,High Volatility,-7.47,12.76,5.661,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E2 Jul28 dup-orders,2026-07-28,NVD,long,369,5.42,5.31,trail,0.06,22.14,37.0,09:55,2026-07-28,10:05,10,trail-stop,-22.14,-1.0,complete,0,False,Big Mover %,9.85,12.29,2.03,0.10-0.25%,no file (pre 07-29),n/a,True,True,
B,E2 Jul28 dup-orders,2026-07-28,NOK,short,135,8.68,9.05,trail,0.13,17.55,50.0,09:55,2026-07-28,10:35,40,trail-stop,-6.75,-0.385,complete,0,False,Most Active,2.21,5.14,4.263,0.10-0.25%,no file (pre 07-29),n/a,False,False,
B,E2 Jul28 dup-orders,2026-07-28,DRAM,short,32,46.68,48.39,trail,1.44,46.08,49.0,09:55,2026-07-28,10:45,50,trail-stop,-27.94,-0.606,complete,0,False,Mid-Priced,-1.78,8.62,3.663,0.10-0.25%,no file (pre 07-29),n/a,False,True,
B,E2 Jul28 dup-orders,2026-07-28,INTC,short,16,84.85,87.91,trail,1.5,24.0,48.0,10:05,2026-07-28,10:40,35,trail-stop,3.74,0.156,complete,0,False,Mid-Priced,-0.77,8.69,3.606,0-0.10%,no file (pre 07-29),n/a,False,True,
B,E2 Jul28 dup-orders,2026-07-28,SOXS,long,10,65.5,60.81,trail,2.74,27.4,47.0,10:35,2026-07-28,10:55,20,trail-stop,-26.62,-0.972,complete,0,False,High Volatility,6.37,20.12,7.16,0-0.10%,no file (pre 07-29),n/a,True,True,
B,E2 Jul28 dup-orders,2026-07-28,BMNR,long,61,17.24,16.42,trail,0.4,24.4,50.0,10:45,2026-07-28,14:15,210,trail-stop,14.69,0.602,complete,0,False,Big Mover %,13.18,9.7,4.756,0-0.10%,no file (pre 07-29),n/a,False,False,
B,E3 Jul29-Nov19,2026-07-29,INTC,short,15,85.06,88.43,trail,1.73,25.95,47.0,09:55,2026-07-29,12:35,160,trail-stop,22.14,0.853,complete,0,False,Mid-Priced,-5.91,5.96,3.962,0.10-0.25%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-07-29,DRAM,short,25,46.84,48.69,trail,0.98,24.5,50.0,09:55,2026-07-29,15:50,355,trail-stop,2.21,0.09,complete,0,False,Mid-Priced,-8.86,5.76,3.95,0.10-0.25%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-07-30,SNXX,long,44,9.43,8.29,trail,0.42,18.48,49.0,09:50,2026-07-30,10:10,20,trail-stop,-0.96,-0.052,complete,0,False,High Volatility,-14.45,21.72,12.089,0.10-0.25%,both,both,False,True,
B,E3 Jul29-Nov19,2026-07-30,IREN,long,9,36.27,32.35,trail,1.67,15.03,47.0,09:50,2026-07-30,15:55,365,trail-stop,11.31,0.752,complete,0,False,High Volatility,-13.55,15.53,10.808,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-07-30,ONDS,long,126,7.24,6.84,trail,0.14,17.64,50.0,09:50,2026-07-30,10:05,15,trail-stop,-8.82,-0.5,complete,0,False,High Volatility,-13.5,14.1,5.525,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-07-30,DRAM,long,31,49.59,47.95,trail,1.12,34.72,49.0,09:50,2026-07-30,11:00,70,trail-stop,15.04,0.433,complete,0,False,Mid-Priced,-6.26,8.95,3.307,0.10-0.25%,both,both,False,True,
B,E3 Jul29-Nov19,2026-07-30,SOFI,long,102,15.76,15.27,trail,0.18,18.36,50.0,10:05,2026-07-30,10:50,45,trail-stop,2.04,0.111,complete,0,False,Most Active,-8.88,5.71,3.109,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-07-30,T,short,86,23.19,23.62,trail,0.23,19.78,37.0,10:50,2026-07-30,16:00,310,trail-stop,0.02,0.001,complete,0,True,Mid-Priced,-2.94,4.3,1.854,0-0.10%,both,both,False,False,unpriced-exit
B,E3 Jul29-Nov19,2026-07-31,INTC,short,10,92.99,97.83,trail,2.22,22.2,48.0,09:50,2026-07-31,15:50,360,EOD flatten,14.4,0.649,complete,0,False,High Volatility,11.29,9.39,5.205,0.10-0.25%,both,both,False,True,over-exit(11>10)
B,E3 Jul29-Nov19,2026-07-31,SOFI,short,123,16.17,16.49,trail,0.2,24.6,37.0,09:50,2026-07-31,10:25,35,trail-stop,17.22,0.7,complete,0,False,High Volatility,7.98,7.91,1.979,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-07-31,SQQQ,long,29,43.99,42.23,trail,0.58,16.82,49.0,09:50,2026-07-31,10:20,30,trail-stop,18.78,1.117,complete,0,False,Big Mover %,-9.95,5.64,4.001,0.10-0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-07-31,TQQQ,short,20,64.26,66.75,trail,1.1,22.0,49.0,09:50,2026-07-31,10:25,35,trail-stop,15.6,0.709,complete,0,False,Big Mover %,9.75,5.03,3.875,0.10-0.25%,both,both,False,True,
B,E3 Jul29-Nov19,2026-07-31,NVD,long,277,5.26,5.05,trail,0.1,27.7,50.0,10:20,2026-07-31,10:40,20,trail-stop,-33.24,-1.2,complete,0,False,Most Active,-5.19,5.35,3.992,>=0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-07-31,NOK,short,119,9.12,9.54,trail,0.17,20.23,50.0,10:25,2026-07-31,15:50,325,EOD flatten,-1.08,-0.053,partial,11,False,Most Active,8.1,4.48,4.605,>=0.25%,both,both,False,False,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-03,NVDA,long,9,200.25,196.92,trail,2.0,18.0,30.0,09:55,,,,no exit logged,0,0.0,none,9,False,Most Active,2.92,3.51,1.663,0.10-0.25%,both,both,False,True,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-03,SOXL,long,3,112.22,102.09,trail,5.35,16.05,43.0,10:42,2026-08-03,11:54,72,trail-stop,-1.27,-0.079,partial,1,False,High Volatility,-0.3,16.43,9.027,>=0.25%,both,both,False,True,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-04,SOXL,long,8,135.6,129.66,trail,2.47,19.76,48.0,09:55,2026-08-04,10:00,5,trail-stop,-19.67,-0.995,complete,0,False,High Volatility,9.94,15.66,4.381,0.10-0.25%,both,both,False,True,
B,E3 Jul29-Nov19,2026-08-04,SNAP,long,112,5.73,5.28,trail,0.2,22.4,50.0,10:10,,,,no exit logged,0,0.0,none,112,False,Most Active,5.63,6.15,7.853,0.10-0.25%,both,both,False,False,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-05,PATH,short,143,13.92,14.2,trail,0.22,31.46,39.0,09:50,2026-08-05,10:15,25,trail-stop,-11.44,-0.364,complete,0,False,High Volatility,8.05,8.75,2.011,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-05,INTC,long,16,100.92,98.67,trail,1.99,31.84,48.0,10:00,2026-08-05,10:25,25,trail-stop,-26.31,-0.826,partial,3,False,Big Mover %,10.9,7.39,2.229,0-0.10%,both,both,False,True,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-05,SNAP,short,158,5.44,5.76,trail,0.12,18.96,50.0,10:05,,,,no exit logged,0,0.0,none,158,False,High Volatility,14.0,9.94,5.882,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-05,SPCX,long,7,115.85,109.22,trail,3.15,22.05,46.0,10:10,2026-08-05,11:50,100,trail-stop,-10.65,-0.483,complete,0,False,High Volatility,10.06,9.33,5.723,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-05,NOK,short,204,9.74,9.95,trail,0.14,28.56,38.0,10:25,,,,no exit logged,0,0.0,none,204,False,Most Active,6.15,3.96,2.156,0-0.10%,both,both,False,False,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-06,SNXX,long,30,9.8,8.19,trail,0.78,23.4,50.0,09:56,2026-08-06,13:21,205,trail-stop,9.54,0.408,complete,0,False,High Volatility,-6.91,13.13,16.429,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-08-06,SOXL,long,5,130.61,120.82,trail,4.56,22.8,50.0,09:56,2026-08-06,13:21,205,trail-stop,23.7,1.039,complete,0,False,High Volatility,-3.07,10.38,7.496,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-08-06,TQQQ,long,23,72.08,70.17,trail,1.04,23.92,48.0,09:56,2026-08-10,11:09,,overnight (stranded sweep),8.95,0.374,complete,0,False,Big Mover %,-3.75,4.73,2.65,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-08-06,TSLL,long,217,7.69,7.48,trail,0.11,23.87,50.0,09:56,2026-08-06,13:21,205,trail-stop,-0.12,-0.005,complete,0,False,Most Active,-1.15,4.2,2.731,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-10,SNXX,long,69,9.46,8.82,trail,0.36,24.84,49.0,11:09,2026-08-10,15:54,285,EOD flatten,7.59,0.306,complete,0,False,High Volatility,-14.28,18.3,6.765,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-08-10,PLTR,long,6,178.37,170.91,trail,2.05,12.3,47.0,11:09,2026-08-10,12:34,85,trail-stop,-7.89,-0.641,complete,0,False,Big Mover %,7.45,7.74,4.182,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-10,TTD,short,58,12.89,13.71,trail,0.13,7.54,49.0,11:29,2026-08-10,15:54,265,trail-stop,-4.29,-0.569,complete,0,False,High Volatility,7.07,13.43,6.362,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-10,SOXS,long,19,43.9,41.27,trail,0.83,15.77,49.0,11:29,2026-08-10,11:54,25,trail-stop,-10.83,-0.687,complete,0,False,High Volatility,1.19,9.85,5.991,0-0.10%,both,both,True,True,
B,E3 Jul29-Nov19,2026-08-11,ACHR,long,74,6.79,6.14,trail,0.32,23.68,50.0,10:00,2026-08-11,15:50,350,trail-stop,-18.38,-0.776,complete,0,False,High Volatility,12.19,14.43,9.573,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-11,TSLL,long,239,8.36,8.16,trail,0.14,33.46,45.0,10:00,2026-08-11,10:35,35,trail-stop,-9.56,-0.286,complete,0,False,Most Active,1.36,3.36,2.392,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-11,INTC,long,10,97.83,95.36,trail,1.35,13.5,49.0,10:05,2026-08-11,15:50,345,EOD flatten,-1.88,-0.139,complete,0,False,Mid-Priced,-4.02,3.7,2.525,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-08-11,RIG,long,318,5.79,5.67,trail,0.07,22.26,40.0,10:35,2026-08-11,15:55,320,trail-stop,6.3,0.283,partial,3,False,Big Mover %,8.84,6.97,2.073,0-0.10%,both,both,False,False,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-14,ACHR,short,113,6.83,7.29,trail,0.24,27.12,50.0,10:20,,,,no exit logged,0,0.0,none,113,False,High Volatility,12.26,13.95,6.735,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-08-14,NU,short,63,15.43,16.22,trail,0.65,40.95,49.0,10:20,,,,no exit logged,0,0.0,none,63,False,Big Mover %,14.53,4.13,5.12,0-0.10%,short_only,short_only,False,False,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-14,SMCI,short,37,39.16,40.52,trail,0.5,18.5,50.0,11:25,2026-08-14,12:15,50,trail-stop,-2.96,-0.16,complete,0,False,High Volatility,2.19,10.67,3.473,0.10-0.25%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-08-17,SNXX,long,23,19.51,17.39,trail,0.52,11.96,48.0,11:16,,,,no exit logged,0,0.0,none,23,False,High Volatility,-0.71,11.35,10.866,0-0.10%,both,both,False,True,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-17,SPCX,long,5,148.6,139.59,trail,2.2,11.0,45.0,11:16,,,,no exit logged,0,0.0,none,5,False,High Volatility,6.38,7.19,6.063,0-0.10%,both,both,False,False,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-17,DRAM,long,24,61.7,59.69,trail,0.62,14.88,49.0,11:16,,,,no exit logged,0,0.0,none,24,False,Big Mover %,7.96,3.93,3.258,0-0.10%,both,both,False,True,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-08-24,INTC,short,15,85.71,88.9,trail,2.05,30.75,48.0,09:50,2026-08-24,11:45,115,trail-stop,-22.35,-0.727,complete,0,False,Mid-Priced,-2.31,3.09,3.722,0-0.10%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-08-24,CIFR,short,67,15.15,15.85,trail,0.59,39.53,50.0,10:05,2026-08-25,11:24,,overnight (stranded sweep),-34.54,-0.874,complete,0,False,High Volatility,-8.53,15.52,4.62,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-08-24,MRNA,short,3,130.5,144.95,trail,4.27,12.81,43.0,10:25,2026-08-24,11:38,73,trail-stop,-12.11,-0.945,complete,0,False,High Volatility,8.91,20.06,11.073,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-08-25,INTC,short,22,88.33,90.1,trail,0.88,19.36,38.0,11:24,2026-08-25,12:17,53,trail-stop,-7.7,-0.398,complete,0,False,Most Active,-3.08,4.23,2.004,0-0.10%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-08-26,NU,long,324,15.42,15.21,trail,0.15,48.6,50.0,09:54,2026-08-26,10:20,26,trail-stop,-51.21,-1.054,complete,0,False,Most Active,2.61,4.83,1.362,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-26,TSLL,long,338,9.03,8.69,trail,0.15,50.7,50.0,10:00,2026-08-26,10:25,25,trail-stop,-39.88,-0.787,complete,0,False,Most Active,0.66,4.36,3.765,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-26,MARA,long,250,11.62,11.34,trail,0.2,50.0,50.0,10:10,2026-08-26,10:25,15,trail-stop,-25.0,-0.5,complete,0,False,High Volatility,5.86,10.93,2.41,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-26,SMR,short,163,9.53,10.26,trail,0.31,50.53,50.0,10:20,2026-08-26,15:50,330,EOD flatten,32.6,0.645,complete,0,False,High Volatility,8.35,10.15,7.66,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-26,INTC,short,49,85.94,87.32,trail,1.01,49.49,50.0,10:20,2026-08-26,10:55,35,trail-stop,-34.3,-0.693,complete,0,False,Mid-Priced,0.19,3.21,1.606,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-08-27,INTC,short,34,88.9,91.45,trail,1.45,49.3,49.0,10:00,2026-08-27,10:15,15,trail-stop,-45.66,-0.926,complete,0,False,Mid-Priced,0.96,3.03,2.868,0-0.10%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-08-28,NVDA,short,22,225.17,229.25,trail,2.25,49.5,50.0,09:55,2026-08-28,10:45,50,trail-stop,-9.98,-0.202,complete,0,False,Big Mover %,8.77,4.27,1.812,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-08-28,MARA,short,247,11.11,11.6,trail,0.2,49.4,50.0,10:05,2026-08-28,10:25,20,trail-stop,-7.41,-0.15,complete,0,False,High Volatility,5.61,8.91,4.41,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-28,PATH,short,227,18.06,18.51,trail,0.22,49.94,50.0,10:10,2026-08-28,10:20,10,trail-stop,-38.59,-0.773,complete,0,False,High Volatility,9.34,8.12,2.492,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-28,BMNR,short,93,24.87,25.67,trail,0.54,50.22,50.0,10:10,2026-08-28,10:35,25,trail-stop,-30.01,-0.598,complete,0,False,High Volatility,2.87,6.96,3.217,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-08-28,INTC,long,32,92.81,89.97,trail,1.52,48.64,49.0,10:45,2026-08-28,12:03,78,trail-stop,-45.83,-0.942,complete,0,False,Mid-Priced,4.28,4.99,3.06,0.10-0.25%,both,both,False,True,
B,E3 Jul29-Nov19,2026-08-31,PURR,short,116,11.33,12.1,trail,0.43,49.88,50.0,10:10,2026-08-31,11:33,83,trail-stop,-45.24,-0.907,complete,0,False,High Volatility,-8.55,18.04,6.796,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-08-31,INTC,short,39,89.76,91.84,trail,1.27,49.53,50.0,10:25,2026-09-02,15:50,,overnight (next-day flatten),2.61,0.053,complete,0,False,Mid-Priced,-0.86,5.11,2.317,0.10-0.25%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-09-01,PFE,short,174,28.63,29.09,trail,0.29,50.46,50.0,09:55,2026-09-01,11:30,95,trail-stop,-46.98,-0.931,complete,0,False,Most Active,1.86,3.75,1.607,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-09-02,ONDS,long,578,,,,,,,,2026-09-02,12:02,,trail-stop,16.5,,complete,0,False,,,,,,,,,,orphan-exit-no-entry-line
B,E3 Jul29-Nov19,2026-09-03,CNH,short,202,13.42,13.87,trail,0.25,50.5,50.0,10:05,2026-09-03,12:05,120,trail-stop,-42.42,-0.84,complete,0,False,High Volatility,9.22,11.5,3.353,0.10-0.25%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-09-04,BITO,short,471,10.62,10.68,trail,0.11,51.81,50.0,10:45,2026-09-04,11:30,45,trail-stop,-28.26,-0.545,complete,0,False,Most Active,4.26,4.26,0.565,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-04,BMNR,short,157,24.58,25.47,trail,0.32,50.24,50.0,10:50,2026-09-04,11:20,30,trail-stop,-42.63,-0.849,complete,0,False,High Volatility,10.86,11.7,3.621,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-04,IBIT,short,112,44.51,45.06,trail,0.45,50.4,50.0,10:50,2026-09-04,11:30,40,trail-stop,-51.52,-1.022,complete,0,False,Mid-Priced,4.31,4.39,1.236,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-09,INTC,long,31,105.28,102.84,trail,1.58,48.98,49.0,09:59,2026-09-09,10:24,25,trail-stop,-24.85,-0.507,complete,0,False,High Volatility,3.5,5.63,2.318,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-09-09,NOK,short,338,10.84,11.15,trail,0.15,50.7,50.0,10:19,2026-09-09,12:15,116,trail-stop,-30.42,-0.6,complete,0,False,Most Active,2.16,5.03,2.86,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-09,NVDA,short,22,223.98,226.07,trail,2.24,49.28,49.0,10:24,2026-09-09,15:50,326,EOD flatten,4.46,0.091,complete,0,False,Big Mover %,-3.17,3.79,0.933,0.10-0.25%,both,both,False,True,
B,E3 Jul29-Nov19,2026-09-09,SPCX,short,26,149.78,153.0,trail,1.86,48.36,48.0,10:34,,,,no exit logged,0,0.0,none,26,False,High Volatility,2.92,6.48,2.15,0-0.10%,both,both,False,False,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-09-10,INTC,short,24,100.25,103.2,trail,2.02,48.48,48.0,10:10,2026-09-10,11:04,54,trail-stop,-31.75,-0.655,complete,0,False,Big Mover %,3.31,3.74,2.943,0.10-0.25%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-09-11,NU,short,284,14.69,15.12,trail,0.18,51.12,50.0,10:35,2026-09-11,15:00,265,trail-stop,22.72,0.444,complete,0,False,Most Active,0.2,4.61,2.927,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-09-16,IBIT,short,117,42.77,42.86,trail,0.43,50.31,50.0,10:21,2026-09-16,14:06,225,trail-stop,-26.67,-0.53,complete,0,False,Most Active,-1.0,3.18,0.21,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-09-17,CIFR,short,81,16.85,18.43,trail,0.61,49.41,50.0,09:55,2026-09-17,10:50,55,trail-stop,-28.49,-0.577,complete,0,False,High Volatility,10.79,10.88,9.377,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-09-17,HBAN,short,300,15.62,15.97,trail,0.17,51.0,50.0,09:55,2026-09-17,10:20,25,trail-stop,-30.0,-0.588,complete,0,False,Big Mover %,-5.55,6.68,2.241,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-09-17,NOK,short,370,10.54,10.77,trail,0.13,48.1,50.0,10:10,2026-09-17,10:15,5,trail-stop,-25.9,-0.538,complete,0,False,Most Active,3.21,4.53,2.182,0.10-0.25%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-09-18,SMR,short,402,8.65,9.2,trail,0.12,48.24,50.0,10:00,2026-09-18,12:50,170,trail-stop,-8.04,-0.167,complete,0,False,Big Mover %,9.16,8.25,6.358,0.10-0.25%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-09-22,SOXL,long,19,146.39,137.55,trail,2.61,49.59,50.0,10:15,2026-09-22,10:45,30,trail-stop,-7.13,-0.144,complete,0,False,High Volatility,14.73,10.87,6.039,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-09-22,INTC,long,31,122.28,120.55,trail,1.57,48.67,49.0,10:15,2026-09-22,11:10,55,trail-stop,-33.41,-0.686,complete,0,False,Big Mover %,12.02,8.37,1.415,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-09-23,SOXS,long,85,33.97,32.64,trail,0.59,50.15,50.0,09:56,2026-09-23,10:35,39,trail-stop,43.35,0.864,complete,0,False,High Volatility,-9.87,10.37,3.915,0.10-0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-09-23,SOFI,short,295,16.93,17.12,trail,0.17,50.15,50.0,09:56,2026-09-23,15:50,354,EOD flatten,85.55,1.706,complete,0,False,High Volatility,-4.24,5.27,1.122,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-23,NOK,short,429,10.69,10.86,trail,0.12,51.48,50.0,10:20,2026-09-23,15:50,330,EOD flatten,38.61,0.75,complete,0,False,Most Active,2.75,3.89,1.59,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-24,TSLL,long,485,10.31,10.18,trail,0.1,48.5,50.0,09:55,2026-09-24,11:08,73,trail-stop,-24.25,-0.5,complete,0,False,Most Active,0.68,4.72,1.261,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-24,AUR,short,660,5.96,6.29,trail,0.08,52.8,50.0,11:08,2026-09-24,12:20,72,trail-stop,79.2,1.5,complete,0,False,High Volatility,-2.17,9.54,5.537,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-29,AUR,short,588,5.23,5.33,trail,0.08,47.04,50.0,10:00,2026-09-29,10:15,15,trail-stop,-23.52,-0.5,complete,0,False,High Volatility,-12.56,10.88,1.912,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-29,NU,long,400,12.48,12.28,trail,0.12,48.0,50.0,10:20,2026-09-29,12:21,121,trail-stop,-40.0,-0.833,complete,0,False,Big Mover %,-10.01,3.52,1.603,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-09-30,SOXS,long,75,33.67,32.47,trail,0.67,50.25,50.0,10:35,2026-09-30,13:55,200,trail-stop,-36.47,-0.726,complete,0,False,Big Mover %,-3.53,5.09,3.564,0-0.10%,long_only,long_only,True,True,
B,E3 Jul29-Nov19,2026-10-01,NU,short,182,13.1,13.32,trail,0.27,49.14,50.0,09:55,2026-10-01,12:25,150,trail-stop,14.56,0.296,complete,0,False,High Volatility,2.51,5.02,1.679,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-01,ITUB,short,591,8.45,8.56,trail,0.08,47.28,50.0,10:05,2026-10-01,12:25,140,trail-stop,53.19,1.125,complete,0,False,Big Mover %,5.75,4.34,1.302,>=0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-01,SOXS,long,56,33.51,32.37,trail,0.88,49.28,49.0,10:20,2026-10-01,10:35,15,trail-stop,-28.62,-0.581,complete,0,False,High Volatility,1.39,5.09,3.402,>=0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-10-01,AGNC,short,560,8.88,9.06,trail,0.09,50.4,50.0,10:25,2026-10-01,11:41,76,trail-stop,-50.4,-1.0,complete,0,False,Big Mover %,-4.13,3.99,2.027,>=0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-02,NOK,long,432,10.67,10.41,trail,0.12,51.84,50.0,10:05,2026-10-02,12:11,126,trail-stop,-33.23,-0.641,complete,0,False,High Volatility,2.32,4.74,2.437,0.10-0.25%,long_only,long_only,False,False,
B,E3 Jul29-Nov19,2026-10-02,TSLL,long,201,9.82,9.24,trail,0.25,50.25,50.0,10:05,2026-10-02,15:50,345,EOD flatten,17.62,0.351,complete,0,False,Most Active,-0.33,3.24,5.906,0.10-0.25%,long_only,long_only,False,False,
B,E3 Jul29-Nov19,2026-10-02,NKE,long,85,33.29,31.98,trail,0.59,50.15,50.0,10:20,2026-10-02,12:11,111,trail-stop,-34.0,-0.678,complete,0,False,Mid-Priced,-0.9,3.4,3.935,0.10-0.25%,long_only,long_only,False,False,
B,E3 Jul29-Nov19,2026-10-05,CTVA,long,161,12.32,11.76,trail,0.31,49.91,50.0,10:37,2026-10-05,15:50,313,EOD flatten,7.48,0.15,complete,0,False,High Volatility,-3.75,9.37,4.545,0-0.10%,long_only,long_only,False,False,
B,E3 Jul29-Nov19,2026-10-05,TSLL,long,232,10.07,9.49,trail,0.21,48.72,50.0,10:37,2026-10-05,15:50,313,EOD flatten,46.4,0.952,complete,0,False,High Volatility,2.5,7.73,5.76,0-0.10%,long_only,long_only,False,False,
B,E3 Jul29-Nov19,2026-10-05,SPCX,long,21,167.07,158.7,trail,2.32,48.72,49.0,10:37,2026-10-05,11:35,58,trail-stop,-18.69,-0.384,complete,0,False,Big Mover %,5.14,5.62,5.01,0-0.10%,long_only,long_only,False,False,
B,E3 Jul29-Nov19,2026-10-07,SOXS,long,121,31.77,31.13,trail,0.41,49.61,50.0,09:48,2026-10-07,09:56,8,trail-stop,-46.01,-0.927,complete,0,False,Mid-Priced,0.08,3.89,2.014,0.10-0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-10-07,NKE,short,146,34.13,34.53,trail,0.34,49.64,50.0,09:56,2026-10-07,11:31,95,trail-stop,-2.92,-0.059,complete,0,False,Mid-Priced,1.88,3.3,1.172,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-07,NOK,long,469,10.66,10.46,trail,0.11,51.59,50.0,11:16,2026-10-07,14:49,213,trail-stop,-14.07,-0.273,complete,0,False,High Volatility,7.65,6.95,1.876,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-08,MDT,long,57,87.36,85.71,trail,0.87,49.59,50.0,09:50,2026-10-08,14:41,291,trail-stop,11.43,0.23,complete,0,False,Mid-Priced,-1.84,3.16,1.889,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-08,IREN,short,128,36.62,38.01,trail,0.39,49.92,50.0,10:54,2026-10-08,12:22,88,trail-stop,2.56,0.051,complete,0,False,High Volatility,-6.23,5.34,3.796,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-08,APLD,short,116,23.08,24.39,trail,0.43,49.88,50.0,10:54,2026-10-08,11:30,36,trail-stop,-51.04,-1.023,complete,0,False,Big Mover %,-6.13,4.83,5.676,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-09,SOXL,short,17,140.86,148.1,trail,2.85,48.45,48.0,09:57,2026-10-09,10:32,35,trail-stop,-6.71,-0.138,complete,0,False,High Volatility,-5.35,12.69,5.14,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-10-09,SOXS,long,71,34.17,32.44,trail,0.7,49.7,50.0,09:57,2026-10-09,10:32,35,trail-stop,-9.07,-0.182,complete,0,False,High Volatility,4.97,11.49,5.063,0-0.10%,both,both,True,True,
B,E3 Jul29-Nov19,2026-10-09,SQQQ,long,132,33.19,32.74,trail,0.38,50.16,50.0,10:02,2026-10-09,12:52,170,trail-stop,-31.68,-0.632,complete,0,False,Mid-Priced,2.58,5.41,1.356,0-0.10%,both,both,True,True,
B,E3 Jul29-Nov19,2026-10-09,TSLL,long,295,10.64,10.35,trail,0.17,50.15,50.0,10:27,2026-10-09,11:57,90,trail-stop,-32.45,-0.647,complete,0,False,Most Active,0.4,4.01,2.726,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-09,NVDA,short,21,230.59,233.89,trail,2.31,48.51,48.0,10:42,2026-10-12,15:50,,overnight (next-day flatten),76.44,1.576,complete,0,False,Most Active,-1.8,3.05,1.431,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-10-12,JOBY,short,945,5.29,5.42,trail,0.05,47.25,50.0,09:50,2026-10-12,10:30,40,trail-stop,18.9,0.4,complete,0,False,High Volatility,-5.64,7.85,2.457,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-12,SOXL,short,11,128.13,134.48,trail,4.49,49.39,49.0,10:10,2026-10-12,15:50,340,EOD flatten,-5.79,-0.117,complete,0,False,High Volatility,-5.35,12.69,4.956,0.10-0.25%,both,both,False,True,
B,E3 Jul29-Nov19,2026-10-13,ONDS,long,642,6.72,6.48,trail,0.08,51.36,50.0,09:50,2026-10-13,09:55,5,trail-stop,-57.78,-1.125,complete,0,False,High Volatility,-0.97,6.25,3.571,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-13,SMR,long,761,6.57,6.42,trail,0.07,53.27,50.0,09:50,2026-10-13,10:20,30,trail-stop,-30.44,-0.571,complete,0,False,High Volatility,-7.02,6.2,2.283,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-13,NOK,long,509,9.81,9.55,trail,0.1,50.9,50.0,09:50,2026-10-13,10:30,40,trail-stop,-15.27,-0.3,complete,0,False,Most Active,-4.58,3.89,2.65,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-14,SOXL,short,21,116.34,120.81,trail,2.27,47.67,48.0,11:10,2026-10-14,12:40,90,trail-stop,71.82,1.507,complete,0,False,High Volatility,7.87,10.13,3.842,>=0.25%,both,both,False,True,
B,E3 Jul29-Nov19,2026-10-14,CRWV,short,38,66.46,72.42,trail,1.29,49.02,49.0,11:10,2026-10-14,12:35,85,trail-stop,17.1,0.349,complete,0,False,High Volatility,-13.97,9.54,8.968,>=0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-14,SOXS,long,70,40.76,39.46,trail,0.71,49.7,50.0,11:10,2026-10-14,12:40,90,trail-stop,69.82,1.405,complete,0,False,High Volatility,-6.69,8.74,3.189,>=0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-10-14,IREN,short,101,31.59,33.84,trail,0.49,49.49,50.0,11:10,2026-10-14,12:40,90,trail-stop,19.19,0.388,complete,0,False,Big Mover %,-8.56,7.53,7.123,>=0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-22,SKYD,long,330,8.02,7.67,trail,0.15,49.5,50.0,10:00,2026-10-22,12:24,144,trail-stop,22.95,0.464,complete,0,False,High Volatility,10.79,14.33,4.364,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-22,SNXX,long,208,9.71,9.02,trail,0.24,49.92,50.0,10:00,2026-10-22,10:10,10,trail-stop,-20.8,-0.417,complete,0,False,High Volatility,1.75,12.81,7.106,0-0.10%,both,both,False,True,
B,E3 Jul29-Nov19,2026-10-22,TSLG,long,246,5.31,4.93,trail,0.2,49.2,50.0,10:00,2026-10-22,12:24,144,trail-stop,-46.74,-0.95,complete,0,False,Most Active,6.9,3.88,7.156,0-0.10%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-23,SOXS,short,37,52.09,54.34,trail,1.32,48.84,49.0,10:05,2026-10-23,11:04,59,trail-stop,20.33,0.416,complete,0,False,High Volatility,7.23,11.31,4.319,0-0.10%,short_only,short_only,True,True,
B,E3 Jul29-Nov19,2026-10-23,T,short,155,21.45,22.21,trail,0.32,49.6,50.0,10:15,2026-10-23,10:44,29,trail-stop,-51.15,-1.031,complete,0,False,Mid-Priced,3.29,3.97,3.543,0-0.10%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-10-29,SOFI,long,227,17.47,16.88,trail,0.22,49.94,50.0,10:10,2026-10-30,10:00,,overnight (stranded sweep),-88.14,-1.765,complete,0,False,Most Active,3.19,3.8,3.377,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-29,SPCX,long,30,143.87,141.03,trail,1.62,48.6,49.0,10:10,,,,no exit logged,0,0.0,none,30,False,Most Active,-1.46,3.66,1.974,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-29,SOXS,short,46,41.54,42.95,trail,1.07,49.22,49.0,10:20,2026-10-29,10:52,32,trail-stop,-43.35,-0.881,complete,0,False,High Volatility,-3.61,7.38,3.394,0.10-0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-10-29,KORU,long,179,12.86,12.32,trail,0.28,50.12,50.0,10:20,2026-10-29,10:45,25,trail-stop,-44.34,-0.885,complete,0,False,Big Mover %,4.67,6.19,4.199,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-30,AMZN,long,12,238.67,229.58,trail,4.12,49.44,49.0,10:00,,,,no exit logged,0,0.0,none,12,False,Most Active,-1.18,3.18,3.809,0.10-0.25%,both,both,False,False,superseded-by-new-entry
B,E3 Jul29-Nov19,2026-10-30,SOFI,short,185,16.89,17.3,trail,0.27,49.95,50.0,10:10,,,,no exit logged,0,0.0,none,185,False,Big Mover %,4.02,4.4,2.427,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-10-30,SOXS,long,42,50.84,49.17,trail,1.19,49.98,50.0,10:15,2026-10-30,10:40,25,trail-stop,-22.1,-0.442,complete,0,False,High Volatility,-1.02,6.59,3.285,0.10-0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-11-02,AMZN,long,19,253.4,242.36,trail,2.53,48.07,48.0,10:50,2026-11-02,11:40,50,trail-stop,-44.65,-0.929,complete,0,False,Most Active,3.36,5.15,4.357,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-11-02,SOXL,short,26,75.91,78.97,trail,1.89,49.14,49.0,11:25,2026-11-02,15:40,255,trail-stop,30.05,0.612,complete,0,False,High Volatility,-5.85,16.94,4.031,0.10-0.25%,both,both,False,True,
B,E3 Jul29-Nov19,2026-11-02,SOXS,long,40,52.76,50.45,trail,1.24,49.6,50.0,11:25,2026-11-02,15:40,255,trail-stop,32.81,0.661,complete,0,False,Mid-Priced,3.87,11.29,4.378,0.10-0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-11-06,CRWV,short,30,44.54,47.01,trail,1.66,49.8,50.0,10:35,2026-11-06,11:32,57,trail-stop,-46.13,-0.926,complete,0,False,High Volatility,-6.05,14.21,5.546,0.10-0.25%,short_only,short_only,False,False,
B,E3 Jul29-Nov19,2026-11-06,SOXL,short,18,44.1,48.71,trail,2.71,48.78,49.0,10:35,2026-11-06,10:52,17,trail-stop,-41.41,-0.849,complete,0,False,Big Mover %,12.33,7.88,10.454,0.10-0.25%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-11-06,DRAM,short,52,38.68,40.27,trail,0.95,49.4,50.0,10:35,2026-11-06,10:52,17,trail-stop,-45.1,-0.913,complete,0,False,Most Active,-10.18,10.93,4.111,0.10-0.25%,short_only,short_only,False,True,
B,E3 Jul29-Nov19,2026-11-19,CIFR,long,222,7.1,6.88,trail,0.23,51.06,50.0,09:50,2026-11-19,09:55,5,trail-stop,-26.58,-0.521,complete,0,False,High Volatility,2.42,11.48,3.099,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-11-19,MSTZ,long,327,6.03,5.77,trail,0.15,49.05,50.0,09:55,2026-11-19,10:05,10,trail-stop,-34.43,-0.702,complete,0,False,Big Mover %,12.74,10.17,4.312,0.10-0.25%,both,both,True,False,
B,E3 Jul29-Nov19,2026-11-19,XLE,short,81,61.35,61.94,trail,0.61,49.41,50.0,09:55,2026-11-19,11:45,110,trail-stop,-12.93,-0.262,complete,0,False,Mid-Priced,-3.23,3.17,0.962,0.10-0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-11-19,GDX,short,64,73.82,74.97,trail,0.78,49.92,50.0,10:20,2026-11-19,11:20,60,trail-stop,14.12,0.283,complete,0,False,Big Mover %,-5.92,4.47,1.558,>=0.25%,both,both,False,False,
B,E3 Jul29-Nov19,2026-11-19,NVD,long,245,7.55,6.97,trail,0.2,49.0,50.0,10:42,2026-11-19,11:40,58,trail-stop,-33.21,-0.678,complete,0,False,High Volatility,6.06,12.38,7.682,>=0.25%,both,both,True,True,
B,E3 Jul29-Nov19,2026-11-19,NVDA,short,22,152.42,158.1,trail,2.23,49.06,49.0,10:42,2026-11-19,14:44,242,trail-stop,51.96,1.059,complete,0,False,Most Active,-2.98,5.82,3.727,>=0.25%,both,both,False,True,
B,E4 Nov23-30 Pi,2026-11-24,SNDK,short,19,77.15,83.82,trail,2.55,48.45,48.0,10:20,2026-11-24,12:10,110,trail-stop,-4.37,-0.09,complete,0,False,High Volatility,10.36,12.22,8.645,0-0.10%,short_only,off,False,True,
B,E4 Nov23-30 Pi,2026-11-24,SMCI,short,71,22.59,23.79,trail,0.7,49.7,49.0,10:20,2026-11-24,14:15,235,trail-stop,-20.78,-0.418,complete,0,False,High Volatility,13.19,8.55,5.312,0-0.10%,short_only,off,False,True,
B,E4 Nov23-30 Pi,2026-11-24,SOXX,short,19,128.68,134.38,trail,2.57,48.83,49.0,10:20,2026-11-24,12:10,110,trail-stop,1.63,0.033,complete,0,False,Big Mover %,13.7,3.92,4.43,0-0.10%,short_only,off,False,True,
B,E4 Nov23-30 Pi,2026-11-24,ANT,short,22,79.06,83.48,trail,2.25,49.5,50.0,10:30,2026-11-24,12:15,105,trail-stop,26.46,0.535,complete,0,False,High Volatility,-0.88,10.28,5.591,>=0.25%,short_only,off,False,False,
B,E4 Nov23-30 Pi,2026-11-25,SNDK,short,23,69.06,72.47,trail,2.14,49.22,49.0,10:20,2026-11-25,12:10,110,trail-stop,-2.81,-0.057,complete,0,False,Big Mover %,-10.92,10.8,4.938,0.10-0.25%,both,off,False,True,
B,E4 Nov23-30 Pi,2026-11-27,SOXL,short,45,32.33,35.1,trail,1.11,49.95,50.0,09:50,2026-11-27,10:00,10,trail-stop,-51.7,-1.035,complete,0,False,High Volatility,-1.61,27.74,8.568,0.10-0.25%,both,off,False,True,
B,E4 Nov23-30 Pi,2026-11-27,NVDA,short,17,146.15,151.94,trail,2.92,49.64,50.0,09:50,2026-11-27,10:50,60,trail-stop,-37.32,-0.752,complete,0,False,Big Mover %,-3.96,6.12,3.962,0.10-0.25%,both,off,False,True,
B,E4 Nov23-30 Pi,2026-11-27,RIG,short,498,5.01,5.21,trail,0.1,49.8,50.0,10:05,2026-11-27,10:40,35,trail-stop,-44.82,-0.9,complete,0,False,Big Mover %,3.83,7.35,3.992,0.10-0.25%,both,off,False,False,
B,E4 Nov23-30 Pi,2026-11-30,TQQQ,short,50,49.57,50.5,trail,0.99,49.5,50.0,10:15,2026-11-30,11:00,45,trail-stop,-40.07,-0.809,complete,0,False,High Volatility,8.88,14.02,1.876,0.10-0.25%,both,off,False,True,
C,E1 Jun08-Jul27,2026-06-08,SOXL,short,4,202.26,212.9,tgt,180.98,42.56,43.0,10:00,2026-06-08,10:40,40,stop,-42.73,-1.004,complete,0,False,High Volatility,-30.72,22.23,5.261,no regime line,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-06-08,MRVL,short,4,282.05,292.18,tgt,261.78,40.52,41.0,10:00,2026-06-08,10:30,30,stop,-40.38,-0.997,complete,0,False,Big Mover %,-16.75,13.12,3.592,no regime line,no file (pre 07-29),n/a,False,True,target-label-on-loss
C,E1 Jun08-Jul27,2026-06-08,INTC,short,12,106.88,110.9,tgt,98.84,48.24,48.0,10:00,2026-06-08,11:00,60,stop,-48.81,-1.012,complete,0,False,Mid-Priced,-11.46,7.59,3.761,no regime line,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-06-08,SOXS,short,144,5.57,5.92,tgt,4.88,50.4,50.0,10:40,2026-06-08,18:52,492,EOD flatten,-21.6,-0.429,complete,0,False,High Volatility,31.48,17.95,6.284,no regime line,no file (pre 07-29),n/a,True,True,
C,E1 Jun08-Jul27,2026-06-09,MRVL,short,2,282.36,302.15,tgt,242.77,39.58,40.0,10:00,,,,no exit logged,0,0.0,none,2,False,High Volatility,9.6,8.15,7.009,0-0.10%,no file (pre 07-29),n/a,False,True,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-06-09,INTC,short,17,111.85,113.99,tgt,107.57,36.38,36.0,10:00,2026-06-09,10:50,50,target,72.76,2.0,complete,0,False,High Volatility,11.33,5.29,1.913,0-0.10%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-06-09,TQQQ,short,25,77.68,78.73,tgt,75.58,26.25,26.0,10:10,2026-06-09,10:45,35,target,52.5,2.0,complete,0,False,Mid-Priced,4.51,4.03,1.352,0-0.10%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-06-09,NOK,short,99,14.11,14.61,tgt,13.1,49.5,50.0,10:15,,,,no exit logged,0,0.0,none,99,False,Most Active,1.71,4.09,3.544,>=0.25%,no file (pre 07-29),n/a,False,False,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-06-09,KEEL,short,83,5.75,6.36,tgt,4.55,50.63,50.0,10:50,,,,no exit logged,0,0.0,none,83,False,High Volatility,10.24,10.21,10.609,>=0.25%,no file (pre 07-29),n/a,False,False,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-06-10,SOXL,short,3,188.74,202.52,tgt,159.44,41.34,43.0,11:10,2026-06-10,15:55,285,EOD flatten,7.89,0.191,partial,2,False,High Volatility,-4.5,32.22,7.301,>=0.25%,no file (pre 07-29),n/a,False,True,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-06-10,NOK,short,147,13.55,13.86,tgt,12.93,45.57,46.0,11:30,2026-06-10,16:00,270,EOD flatten,7.24,0.159,complete,0,False,Big Mover %,-5.04,9.81,2.288,>=0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-10,DRAM,short,26,57.77,59.61,tgt,54.03,47.84,48.0,13:15,2026-06-10,16:00,165,EOD flatten,2.6,0.054,complete,0,False,Mid-Priced,-1.22,12.83,3.185,>=0.25%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-06-11,SOXS,short,106,5.62,6.09,tgt,4.68,49.82,50.0,09:55,2026-06-11,11:05,70,stop,-50.88,-1.021,complete,0,False,High Volatility,11.05,16.84,8.363,>=0.25%,no file (pre 07-29),n/a,True,True,
C,E1 Jun08-Jul27,2026-06-11,TQQQ,short,28,69.93,71.12,tgt,68.0,33.32,29.0,11:00,2026-06-11,11:15,15,stop,-33.22,-0.997,complete,0,False,High Volatility,-5.92,7.94,1.702,>=0.25%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-06-11,INTC,short,9,112.14,117.54,tgt,101.52,48.6,48.0,11:05,2026-06-11,15:25,260,stop,-48.32,-0.994,complete,0,False,Most Active,-0.96,6.18,4.815,>=0.25%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-06-12,CPNG,short,71,16.41,17.07,tgt,14.96,46.86,50.0,09:55,2026-06-12,14:55,300,stop,-45.35,-0.968,complete,0,False,Big Mover %,14.22,9.04,4.022,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-12,RDW,short,43,15.11,16.23,tgt,12.77,48.16,49.0,11:50,2026-06-12,16:00,250,EOD flatten,-2.58,-0.054,complete,0,False,High Volatility,14.93,17.2,7.412,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-15,NOK,short,119,14.49,14.91,tgt,13.65,49.98,50.0,10:15,2026-06-15,15:55,340,EOD flatten,-42.53,-0.851,complete,0,False,Most Active,4.82,5.82,2.899,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-15,SMCI,short,50,31.07,32.07,tgt,29.1,50.0,50.0,10:15,2026-06-15,15:55,340,EOD flatten,-0.8,-0.016,complete,0,False,Mid-Priced,-4.72,7.55,3.219,0-0.10%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-06-15,RDW,short,44,15.01,15.99,tgt,13.05,43.12,50.0,10:25,2026-06-15,15:55,330,EOD flatten,4.0,0.093,complete,0,False,High Volatility,-11.53,10.62,6.529,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-16,ACHR,short,367,5.43,5.55,tgt,5.22,44.04,40.0,10:00,2026-06-16,14:05,245,stop,-44.04,-1.0,complete,0,False,High Volatility,9.04,5.24,2.21,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-16,NOK,short,102,14.29,14.78,tgt,13.31,49.98,50.0,10:15,2026-06-22,15:50,,overnight (next-day flatten),-13.26,-0.265,complete,0,False,Most Active,0.34,4.31,3.429,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-16,SMCI,short,64,29.93,30.7,tgt,28.38,49.28,50.0,10:15,,,,no exit logged,0,0.0,none,64,False,Mid-Priced,1.35,4.23,2.573,0-0.10%,no file (pre 07-29),n/a,False,True,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-06-16,ONDS,short,106,9.25,9.74,tgt,8.33,51.94,50.0,10:25,,,,no exit logged,0,0.0,none,106,False,High Volatility,1.93,5.38,5.297,0.10-0.25%,no file (pre 07-29),n/a,False,False,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-06-17,MRVL,short,3,283.76,295.16,tgt,262.05,34.2,44.0,10:00,2026-06-17,12:25,145,stop,-34.38,-1.005,complete,0,False,Big Mover %,-9.83,12.81,4.017,0.10-0.25%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-06-23,NFLX,short,27,72.84,73.89,tgt,70.78,28.35,28.0,11:10,2026-06-23,16:00,290,EOD flatten,-0.02,-0.001,complete,0,True,Most Active,-5.75,6.93,1.442,0-0.10%,no file (pre 07-29),n/a,False,False,unpriced-exit
C,E1 Jun08-Jul27,2026-06-23,PLTR,short,16,118.29,120.87,tgt,113.25,41.28,41.0,11:20,2026-06-23,16:00,280,EOD flatten,0.0,0.0,partial,1,True,Big Mover %,-6.99,7.63,2.181,0.10-0.25%,no file (pre 07-29),n/a,False,False,superseded-by-new-entry;unpriced-exit
C,E1 Jun08-Jul27,2026-06-24,T,short,88,22.55,22.89,tgt,21.8,29.92,32.0,10:00,2026-06-24,15:55,355,EOD flatten,17.6,0.588,complete,0,False,Mid-Priced,3.3,3.51,1.508,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-24,KEEL,short,61,6.03,6.88,tgt,4.44,51.85,50.0,10:20,2026-06-24,16:00,340,EOD flatten,-0.08,-0.002,complete,0,True,High Volatility,-0.98,13.41,14.096,0.10-0.25%,no file (pre 07-29),n/a,False,False,unpriced-exit
C,E1 Jun08-Jul27,2026-06-25,KEEL,short,72,5.73,6.41,tgt,4.35,48.96,49.0,09:50,2026-06-25,15:55,365,EOD flatten,-7.72,-0.158,complete,0,False,High Volatility,-7.14,14.99,11.867,>=0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-25,ONDS,short,156,7.6,7.93,tgt,6.97,51.48,50.0,09:50,2026-06-25,15:50,360,EOD flatten,-17.16,-0.333,complete,0,False,High Volatility,-10.13,9.85,4.342,>=0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-25,BITO,short,233,8.06,8.29,tgt,7.66,53.59,50.0,09:50,2026-06-25,15:50,360,EOD flatten,2.33,0.043,complete,0,False,Most Active,-4.07,4.9,2.854,>=0.25%,no file (pre 07-29),n/a,False,False,over-exit(238>233)
C,E1 Jun08-Jul27,2026-06-25,IBIT,short,50,33.65,34.65,tgt,31.7,50.0,49.0,09:50,2026-06-25,15:50,360,EOD flatten,8.0,0.16,complete,0,False,Mid-Priced,-3.99,4.89,2.972,>=0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-29,KEEL,short,99,5.73,6.19,tgt,4.84,45.54,50.0,10:00,2026-06-29,15:50,350,EOD flatten,-9.9,-0.217,complete,0,False,High Volatility,2.22,11.21,8.028,0.10-0.25%,no file (pre 07-29),n/a,False,False,over-exit(111>99)
C,E1 Jun08-Jul27,2026-06-29,NOK,short,44,12.45,12.86,tgt,11.69,18.04,50.0,10:00,2026-06-29,11:40,100,stop,-18.04,-1.0,complete,0,False,Big Mover %,-6.84,4.63,3.293,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-06-29,TQQQ,short,27,73.3,75.19,tgt,70.03,51.03,46.0,10:05,2026-06-29,11:35,90,other,-5.73,-0.112,complete,0,True,Mid-Priced,-4.27,5.42,2.578,>=0.25%,no file (pre 07-29),n/a,False,True,unpriced-exit
C,E1 Jun08-Jul27,2026-07-02,NKE,short,45,43.85,44.82,tgt,41.88,43.65,44.0,10:25,2026-07-02,16:00,335,EOD flatten,-0.44,-0.01,complete,0,True,High Volatility,5.07,7.53,2.212,0-0.10%,no file (pre 07-29),n/a,False,False,unpriced-exit
C,E1 Jun08-Jul27,2026-07-02,DRAM,short,26,63.72,65.49,tgt,60.08,46.02,49.0,10:25,2026-07-02,12:40,135,target,94.65,2.057,complete,0,False,Big Mover %,-10.69,4.25,2.778,0-0.10%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-07-02,CRWV,short,15,83.77,86.56,tgt,77.79,41.85,50.0,10:45,2026-07-02,16:00,315,EOD flatten,12.96,0.31,complete,0,True,Big Mover %,-13.88,5.89,3.331,>=0.25%,no file (pre 07-29),n/a,False,False,unpriced-exit
C,E1 Jun08-Jul27,2026-07-02,INTC,short,8,123.37,128.96,tgt,111.78,44.72,46.0,10:45,2026-07-02,15:50,305,EOD flatten,3.55,0.079,partial,7,False,Big Mover %,-8.94,6.67,4.531,>=0.25%,no file (pre 07-29),n/a,False,True,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-07-06,VZ,short,46,42.19,43.12,tgt,40.35,42.78,43.0,10:05,2026-07-06,16:00,355,EOD flatten,0.3,0.007,complete,0,True,Mid-Priced,1.3,5.43,2.204,0-0.10%,no file (pre 07-29),n/a,False,False,unpriced-exit
C,E1 Jun08-Jul27,2026-07-07,JOBY,short,153,8.48,8.81,tgt,7.83,50.49,50.0,09:50,2026-07-08,15:50,,overnight (next-day flatten),46.87,0.928,complete,0,True,High Volatility,5.06,12.07,3.892,0-0.10%,no file (pre 07-29),n/a,False,False,unpriced-exit
C,E1 Jun08-Jul27,2026-07-07,IREN,short,46,41.62,42.67,tgt,39.43,48.3,50.0,09:50,2026-07-07,10:40,50,target,100.74,2.086,complete,0,False,Big Mover %,12.95,7.59,2.523,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-07,WULF,short,45,20.75,21.87,tgt,18.54,50.4,50.0,09:55,2026-07-07,15:50,355,EOD flatten,6.3,0.125,partial,35,False,High Volatility,4.82,12.52,5.398,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-07,OPEN,short,357,5.05,5.19,tgt,4.77,49.98,50.0,09:55,2026-07-07,16:00,365,EOD flatten,0.0,0.0,partial,49,True,High Volatility,3.15,9.61,2.772,0.10-0.25%,no file (pre 07-29),n/a,False,False,superseded-by-new-entry;unpriced-exit
C,E1 Jun08-Jul27,2026-07-07,TSLA,short,4,408.43,419.51,tgt,386.4,44.32,44.0,10:40,2026-07-07,15:50,310,EOD flatten,8.24,0.186,partial,2,False,Big Mover %,6.87,7.4,2.713,>=0.25%,no file (pre 07-29),n/a,False,False,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-07-09,NVDA,short,9,199.7,204.46,tgt,191.68,42.84,38.0,10:15,,,,no exit logged,0,0.0,none,9,False,Most Active,4.53,5.07,2.384,0-0.10%,no file (pre 07-29),n/a,False,True,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-07-09,SMCI,short,67,28.37,29.12,tgt,26.88,50.25,50.0,10:20,2026-07-10,15:50,,overnight (next-day flatten),-11.72,-0.233,complete,0,False,High Volatility,8.07,8.32,2.644,0.10-0.25%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-07-09,DRAM,short,30,64.76,66.1,tgt,62.04,40.2,41.0,10:35,,,,no exit logged,0,0.0,none,30,False,High Volatility,6.09,6.19,2.069,0-0.10%,no file (pre 07-29),n/a,False,True,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-07-10,MARA,short,50,12.69,13.68,tgt,10.73,49.5,49.0,10:15,2026-07-13,15:50,,overnight (next-day flatten),13.64,0.276,complete,0,True,High Volatility,9.91,13.8,7.801,0-0.10%,no file (pre 07-29),n/a,False,False,unpriced-exit
C,E1 Jun08-Jul27,2026-07-10,OPEN,short,124,5.08,5.49,tgt,4.29,50.84,50.0,10:15,2026-07-10,16:00,345,EOD flatten,1.86,0.037,complete,0,True,High Volatility,10.23,13.42,8.071,0-0.10%,no file (pre 07-29),n/a,False,False,unpriced-exit
C,E1 Jun08-Jul27,2026-07-13,NVDA,short,9,207.1,210.54,tgt,200.32,30.96,31.0,09:55,2026-07-13,15:50,355,EOD flatten,2.77,0.089,partial,8,False,Most Active,4.09,4.41,1.661,0-0.10%,no file (pre 07-29),n/a,False,True,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-07-13,FRMI,short,149,6.44,6.78,tgt,5.77,50.66,50.0,10:05,2026-07-13,15:50,345,EOD flatten,22.35,0.441,complete,0,False,High Volatility,-10.1,11.77,5.28,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-14,ORCL,short,13,128.88,132.66,tgt,121.64,49.14,48.0,10:05,2026-07-14,15:55,350,EOD flatten,11.17,0.227,complete,0,False,Big Mover %,-6.39,5.7,2.933,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-14,INTC,short,18,105.24,107.98,tgt,100.51,49.32,45.0,10:05,2026-07-14,14:30,265,stop,-49.32,-1.0,complete,0,False,Most Active,-6.21,4.09,2.604,0-0.10%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-07-14,DRAM,short,30,59.74,61.33,tgt,56.33,47.7,50.0,10:10,2026-07-14,11:50,100,stop,-47.82,-1.003,complete,0,False,Big Mover %,-9.28,3.82,2.662,0-0.10%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-07-14,NOK,short,171,11.67,11.94,tgt,11.11,46.17,47.0,10:10,2026-07-14,15:50,340,EOD flatten,3.12,0.068,partial,93,False,Most Active,-6.04,5.16,2.314,0-0.10%,no file (pre 07-29),n/a,False,False,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-07-15,PLTR,short,14,133.22,136.78,tgt,126.34,49.84,49.0,09:50,2026-07-15,15:50,360,EOD flatten,-0.39,-0.008,partial,13,False,High Volatility,2.82,10.57,2.672,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-15,BMNR,short,59,16.1,16.93,tgt,14.41,48.97,50.0,09:50,2026-07-15,15:55,365,EOD flatten,24.54,0.501,complete,0,False,Big Mover %,11.46,6.18,5.155,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-15,NU,short,144,13.76,14.07,tgt,13.2,44.64,42.0,09:50,2026-07-15,11:20,90,stop,-44.6,-0.999,complete,0,False,Most Active,2.12,3.82,2.253,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-15,DRAM,short,29,58.95,60.69,tgt,55.53,50.46,50.0,09:50,2026-07-15,12:25,155,target,99.18,1.966,complete,0,False,Mid-Priced,6.98,4.33,2.952,0.10-0.25%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-07-15,CLSK,short,35,13.45,14.86,tgt,10.69,49.35,49.0,11:20,2026-07-15,15:55,275,EOD flatten,-24.15,-0.489,complete,0,False,High Volatility,8.44,15.55,10.483,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-16,TE,short,188,6.15,6.41,tgt,5.61,48.88,50.0,09:50,2026-07-16,15:50,360,EOD flatten,60.16,1.231,complete,0,False,High Volatility,-2.92,11.72,4.228,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-16,SKHY,short,8,161.77,168.11,tgt,149.61,50.72,49.0,09:50,2026-07-16,15:50,360,EOD flatten,23.06,0.455,partial,4,False,High Volatility,-9.01,11.68,3.919,0-0.10%,no file (pre 07-29),n/a,False,True,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-07-16,DRAM,short,30,53.26,54.74,tgt,49.79,44.4,49.0,09:50,2026-07-16,15:50,360,EOD flatten,3.48,0.078,partial,27,False,Big Mover %,-6.28,9.39,2.779,0-0.10%,no file (pre 07-29),n/a,False,True,superseded-by-new-entry
C,E1 Jun08-Jul27,2026-07-16,NOK,short,166,10.57,10.89,tgt,9.99,53.12,50.0,09:50,2026-07-16,15:55,365,EOD flatten,36.52,0.688,complete,0,False,Most Active,-3.89,9.98,3.027,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-20,NFLX,short,29,66.75,68.34,tgt,63.9,46.11,43.0,10:00,2026-07-20,15:50,350,EOD flatten,-27.26,-0.591,complete,0,False,Big Mover %,-7.66,6.71,2.382,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-20,DRAM,short,35,53.91,55.19,tgt,51.32,44.8,48.0,10:15,2026-07-20,15:55,340,EOD flatten,20.84,0.465,complete,0,False,Mid-Priced,0.41,13.55,2.374,>=0.25%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-07-21,INTC,short,18,101.53,104.16,tgt,96.26,47.34,47.0,10:10,2026-07-21,11:10,60,stop,-47.36,-1.0,complete,0,False,Mid-Priced,2.15,4.15,2.59,0-0.10%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-07-21,DRAM,short,35,56.58,57.55,tgt,54.57,33.95,35.0,10:10,2026-07-21,10:45,35,stop,-34.49,-1.016,complete,0,False,Mid-Priced,0.92,4.17,1.714,0-0.10%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-07-21,SOXS,short,22,45.33,47.59,tgt,40.9,49.72,49.0,11:15,2026-07-21,15:55,280,EOD flatten,1.66,0.033,complete,0,False,High Volatility,-6.02,17.45,4.986,0.10-0.25%,no file (pre 07-29),n/a,True,True,
C,E1 Jun08-Jul27,2026-07-22,NU,short,99,14.03,14.52,tgt,13.05,48.51,50.0,10:25,2026-07-22,15:55,330,EOD flatten,-38.1,-0.785,complete,0,False,Most Active,2.82,3.93,3.493,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-22,T,short,67,22.86,23.63,tgt,21.41,51.59,50.0,10:25,2026-07-22,15:50,325,EOD flatten,-9.68,-0.188,complete,0,False,Most Active,1.3,3.08,3.368,0-0.10%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-24,QS,short,196,4.84,5.1,tgt,4.35,50.96,50.0,09:55,2026-07-24,12:15,140,stop,-51.18,-1.004,complete,0,False,High Volatility,-12.95,13.64,5.372,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-24,MARA,short,108,12.22,12.71,tgt,11.32,52.92,50.0,09:55,2026-07-24,13:40,225,stop,-52.92,-1.0,complete,0,False,High Volatility,2.9,8.48,4.01,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-24,TSLA,short,6,315.39,322.87,tgt,300.52,44.88,45.0,09:55,2026-07-24,15:50,355,EOD flatten,28.56,0.636,complete,0,False,Big Mover %,-14.6,7.69,2.372,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-24,NOK,short,111,9.22,9.68,tgt,8.33,51.06,50.0,09:55,2026-07-24,15:50,355,EOD flatten,19.67,0.385,complete,0,False,Most Active,-5.63,6.54,4.989,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-27,INTC,short,16,91.88,94.97,tgt,85.64,49.44,50.0,09:55,2026-07-27,15:50,355,EOD flatten,2.98,0.06,complete,0,False,High Volatility,-7.68,10.07,3.363,0.10-0.25%,no file (pre 07-29),n/a,False,True,
C,E1 Jun08-Jul27,2026-07-27,NOK,short,218,9.16,9.36,tgt,8.76,43.6,44.0,10:00,2026-07-27,15:55,355,EOD flatten,-6.54,-0.15,complete,0,False,Most Active,-6.69,7.0,2.183,>=0.25%,no file (pre 07-29),n/a,False,False,
C,E1 Jun08-Jul27,2026-07-27,CLF,short,112,11.83,12.28,tgt,10.95,50.4,50.0,11:15,2026-07-27,15:50,275,EOD flatten,-26.88,-0.533,complete,0,False,Big Mover %,9.05,8.99,3.804,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E2 Jul28 dup-orders,2026-07-28,SKHY,short,6,129.21,136.45,tgt,114.79,43.44,43.0,09:55,2026-07-28,16:00,365,EOD flatten,-2.16,-0.05,complete,0,False,High Volatility,-7.47,12.76,5.603,0.10-0.25%,no file (pre 07-29),n/a,False,True,
C,E2 Jul28 dup-orders,2026-07-28,NOK,short,119,8.67,9.05,tgt,7.94,45.22,50.0,09:55,2026-07-28,15:55,360,EOD flatten,-30.62,-0.677,complete,0,False,Most Active,2.21,5.14,4.383,0.10-0.25%,no file (pre 07-29),n/a,False,False,
C,E2 Jul28 dup-orders,2026-07-28,DRAM,short,32,46.71,48.39,tgt,43.75,53.76,49.0,09:55,2026-07-28,11:50,115,stop,-54.22,-1.009,complete,0,False,Mid-Priced,-1.78,8.62,3.597,0.10-0.25%,no file (pre 07-29),n/a,False,True,
C,E2 Jul28 dup-orders,2026-07-28,INTC,short,21,85.42,87.91,tgt,80.9,52.29,49.0,09:55,2026-07-28,11:50,115,stop,-52.32,-1.001,complete,0,False,Mid-Priced,-0.77,8.69,2.915,0.10-0.25%,no file (pre 07-29),n/a,False,True,
C,E3 Jul29-Nov19,2026-07-29,INTC,short,15,85.03,88.43,tgt,78.99,51.0,47.0,09:55,2026-07-29,15:55,360,EOD flatten,29.98,0.588,complete,0,False,Mid-Priced,-5.91,5.96,3.999,0.10-0.25%,short_only,short_only,False,True,
C,E3 Jul29-Nov19,2026-07-29,DRAM,short,30,46.82,48.69,tgt,43.69,56.1,50.0,09:55,2026-07-29,15:55,360,EOD flatten,46.06,0.821,complete,0,False,Mid-Priced,-8.86,5.76,3.994,0.10-0.25%,short_only,short_only,False,True,
C,E3 Jul29-Nov19,2026-07-30,T,short,86,23.19,23.62,tgt,22.34,36.98,37.0,10:50,2026-07-30,15:50,300,EOD flatten,0.0,0.0,complete,0,True,Mid-Priced,-2.94,4.3,1.854,0-0.10%,both,both,False,False,unpriced-exit
C,E3 Jul29-Nov19,2026-07-31,INTC,short,11,92.82,97.83,tgt,84.69,55.11,48.0,09:50,2026-07-31,15:50,360,EOD flatten,13.38,0.243,complete,0,False,High Volatility,11.29,9.39,5.398,0.10-0.25%,both,both,False,True,
C,E3 Jul29-Nov19,2026-07-31,SOFI,short,122,16.17,16.49,tgt,15.59,39.04,37.0,09:50,2026-07-31,15:50,360,EOD flatten,-19.52,-0.5,complete,0,False,High Volatility,7.98,7.91,1.979,0.10-0.25%,both,both,False,False,over-exit(123>122)
C,E3 Jul29-Nov19,2026-07-31,TQQQ,short,20,64.21,66.75,tgt,59.39,50.8,49.0,09:50,2026-07-31,15:50,360,EOD flatten,-20.6,-0.406,complete,0,False,Big Mover %,9.75,5.03,3.956,0.10-0.25%,both,both,False,True,
C,E3 Jul29-Nov19,2026-07-31,NOK,short,178,9.24,9.54,tgt,8.7,53.4,50.0,09:50,2026-07-31,15:55,365,EOD flatten,21.36,0.4,complete,0,False,Most Active,8.1,4.48,3.247,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-08-05,PATH,short,143,13.92,14.2,tgt,13.39,40.04,39.0,09:50,,,,no exit logged,0,0.0,none,143,False,High Volatility,8.05,8.75,2.011,0-0.10%,both,both,False,False,superseded-by-new-entry
C,E3 Jul29-Nov19,2026-08-05,SNAP,short,127,5.44,5.76,tgt,4.82,40.64,50.0,10:05,,,,no exit logged,0,0.0,none,127,False,High Volatility,14.0,9.94,5.882,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-08-05,NOK,short,202,9.74,9.95,tgt,9.39,42.42,38.0,10:25,,,,no exit logged,0,0.0,none,202,False,Most Active,6.15,3.96,2.156,0-0.10%,both,both,False,False,superseded-by-new-entry
C,E3 Jul29-Nov19,2026-08-05,TQQQ,short,26,74.83,76.21,tgt,72.16,35.88,35.0,10:48,,,,no exit logged,0,0.0,none,26,False,Big Mover %,10.09,7.44,1.844,0.10-0.25%,both,both,False,True,superseded-by-new-entry
C,E3 Jul29-Nov19,2026-08-10,TTD,short,59,12.89,13.71,tgt,11.21,48.38,49.0,11:29,2026-08-10,15:54,265,EOD flatten,-18.48,-0.382,complete,0,False,High Volatility,7.07,13.43,6.362,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-08-14,ACHR,short,113,6.82,7.29,tgt,5.96,53.11,50.0,10:20,2026-08-14,15:50,330,EOD flatten,2.6,0.049,partial,100,False,High Volatility,12.26,13.95,6.891,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-08-14,NU,short,63,15.44,16.22,tgt,13.87,49.14,49.0,10:20,2026-08-14,15:50,330,EOD flatten,13.23,0.269,complete,0,False,Big Mover %,14.53,4.13,5.052,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-08-14,SMCI,short,37,39.16,40.52,tgt,36.48,50.32,50.0,11:25,,,,no exit logged,0,0.0,none,37,False,High Volatility,2.19,10.67,3.473,0.10-0.25%,short_only,short_only,False,True,superseded-by-new-entry
C,E3 Jul29-Nov19,2026-08-24,INTC,short,15,85.72,88.9,tgt,79.36,47.7,48.0,09:50,2026-08-25,11:24,,overnight (stranded sweep),-39.67,-0.832,complete,0,False,Mid-Priced,-2.31,3.09,3.71,0-0.10%,short_only,short_only,False,True,
C,E3 Jul29-Nov19,2026-08-24,CIFR,short,70,15.15,15.85,tgt,13.72,49.0,50.0,10:05,2026-08-25,11:24,,overnight (stranded sweep),-74.2,-1.514,complete,0,False,High Volatility,-8.53,15.52,4.62,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-08-24,MRNA,short,3,130.5,144.95,tgt,101.9,43.35,43.0,10:25,2026-08-25,11:24,,overnight (stranded sweep),-75.86,-1.75,complete,0,False,High Volatility,8.91,20.06,11.073,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-08-26,SMR,short,73,9.53,10.26,tgt,9.27,53.29,50.0,10:20,2026-08-26,12:05,105,target,18.98,0.356,complete,0,False,High Volatility,8.35,10.15,7.66,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-08-26,INTC,short,36,85.89,87.32,tgt,84.95,51.48,49.0,10:20,2026-08-26,13:20,180,stop,-51.5,-1.0,complete,0,False,Mid-Priced,0.19,3.21,1.665,0-0.10%,both,both,False,True,
C,E3 Jul29-Nov19,2026-08-26,NU,short,303,15.18,15.35,tgt,15.05,51.51,50.0,10:45,2026-08-26,15:50,305,EOD flatten,5.87,0.114,complete,0,False,Most Active,2.61,4.83,1.12,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-08-26,MARA,short,149,11.33,11.67,tgt,11.16,50.66,50.0,10:52,2026-08-26,12:05,73,target,26.82,0.529,complete,0,False,High Volatility,5.86,10.93,3.001,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-08-27,INTC,short,18,88.87,91.45,tgt,87.37,46.44,47.0,10:00,2026-08-27,10:25,25,stop,-47.01,-1.012,complete,0,False,Mid-Priced,0.96,3.03,2.903,0-0.10%,short_only,short_only,False,True,
C,E3 Jul29-Nov19,2026-08-28,NVDA,short,11,225.14,229.25,tgt,222.99,45.21,48.0,09:55,2026-08-28,12:03,128,target,24.02,0.531,complete,0,False,Big Mover %,8.77,4.27,1.826,0-0.10%,both,both,False,True,
C,E3 Jul29-Nov19,2026-08-28,MARA,short,102,11.11,11.6,tgt,10.91,49.98,50.0,10:05,2026-08-28,12:03,118,target,21.42,0.429,complete,0,False,High Volatility,5.61,8.91,4.41,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-08-28,PATH,short,109,18.06,18.51,tgt,17.83,49.05,50.0,10:10,2026-08-31,10:05,,overnight (stranded sweep),-30.52,-0.622,complete,0,False,High Volatility,9.34,8.12,2.492,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-08-28,BMNR,short,64,24.87,25.67,tgt,24.36,51.2,49.0,10:10,2026-08-28,12:15,125,target,32.64,0.637,complete,0,False,High Volatility,2.87,6.96,3.217,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-08-31,PURR,short,65,11.33,12.1,tgt,10.91,50.05,50.0,10:10,2026-08-31,12:50,160,stop,-51.11,-1.021,complete,0,False,High Volatility,-8.55,18.04,6.796,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-08-31,INTC,short,24,89.75,91.84,tgt,88.56,50.16,48.0,10:25,2026-09-02,15:50,,overnight (next-day flatten),1.32,0.026,complete,0,False,Mid-Priced,-0.86,5.11,2.329,0.10-0.25%,short_only,short_only,False,True,
C,E3 Jul29-Nov19,2026-09-01,PFE,short,111,28.63,29.09,tgt,28.37,51.06,50.0,09:55,2026-09-02,15:50,,overnight (next-day flatten),-39.41,-0.772,complete,0,False,Most Active,1.86,3.75,1.607,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-09-03,CNH,short,113,13.42,13.87,tgt,13.18,50.85,50.0,10:05,2026-09-03,12:05,120,stop,-51.98,-1.022,complete,0,False,High Volatility,9.22,11.5,3.353,0.10-0.25%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-09-04,BITO,short,471,10.62,10.68,tgt,10.55,28.26,33.0,10:45,2026-09-04,11:30,45,stop,-28.26,-1.0,complete,0,False,Most Active,4.26,4.26,0.565,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-09-04,BMNR,short,57,24.58,25.47,tgt,24.28,50.73,50.0,10:50,2026-09-09,09:49,,overnight (stranded sweep),-31.92,-0.629,complete,0,False,High Volatility,10.86,11.7,3.621,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-09-04,IBIT,short,95,44.51,45.06,tgt,44.21,52.25,50.0,10:50,2026-09-04,11:45,55,stop,-53.2,-1.018,complete,0,False,Mid-Priced,4.31,4.39,1.236,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-09-09,NVDA,short,22,224.24,226.07,tgt,222.77,40.26,39.0,10:04,2026-09-09,15:50,346,EOD flatten,10.37,0.258,complete,0,False,Big Mover %,-3.17,3.79,0.816,0-0.10%,both,both,False,True,
C,E3 Jul29-Nov19,2026-09-09,NOK,short,169,10.84,11.15,tgt,10.71,52.39,50.0,10:19,2026-09-09,15:50,331,EOD flatten,5.92,0.113,complete,0,False,Most Active,2.16,5.03,2.86,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-09-09,SPCX,short,15,149.76,153.0,tgt,147.92,48.6,48.0,10:34,2026-09-09,11:09,35,target,27.6,0.568,complete,0,False,High Volatility,2.92,6.48,2.163,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-09-10,INTC,short,17,100.24,103.2,tgt,98.29,50.32,49.0,10:10,2026-09-11,09:55,,overnight (stranded sweep),-70.22,-1.395,complete,0,False,Big Mover %,3.31,3.74,2.953,0.10-0.25%,short_only,short_only,False,True,
C,E3 Jul29-Nov19,2026-09-11,NU,short,114,14.69,15.12,tgt,14.51,49.02,50.0,10:35,2026-09-11,13:35,180,target,20.52,0.419,complete,0,False,Most Active,0.2,4.61,2.927,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-09-17,CIFR,short,31,16.85,18.43,tgt,16.24,48.98,49.0,09:55,2026-09-17,15:50,355,EOD flatten,-2.48,-0.051,complete,0,False,High Volatility,10.79,10.88,9.377,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-09-17,HBAN,short,144,15.62,15.97,tgt,15.46,50.4,50.0,09:55,2026-09-17,15:50,355,EOD flatten,-31.68,-0.629,complete,0,False,Big Mover %,-5.55,6.68,2.241,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-09-17,NOK,short,222,10.54,10.77,tgt,10.41,51.06,50.0,10:10,2026-09-17,15:50,340,EOD flatten,-24.42,-0.478,complete,0,False,Most Active,3.21,4.53,2.182,0.10-0.25%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-09-18,SMR,short,90,8.65,9.2,tgt,8.52,49.5,50.0,10:00,2026-09-18,12:50,170,target,11.7,0.236,complete,0,False,Big Mover %,9.16,8.25,6.358,0.10-0.25%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-09-23,SOFI,short,250,16.93,17.12,tgt,16.82,47.5,50.0,09:56,2026-09-23,10:25,29,target,27.5,0.579,complete,0,False,High Volatility,-4.24,5.27,1.122,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-09-23,NOK,short,344,10.69,10.86,tgt,10.6,58.48,50.0,10:20,2026-09-23,15:50,330,EOD flatten,7.52,0.129,partial,33,True,Most Active,2.75,3.89,1.59,0.10-0.25%,both,both,False,False,unpriced-exit
C,E3 Jul29-Nov19,2026-09-24,AUR,short,151,5.96,6.29,tgt,5.89,49.83,50.0,11:08,2026-09-24,11:30,22,target,10.57,0.212,complete,0,False,High Volatility,-2.17,9.54,5.537,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-09-29,AUR,short,500,5.23,5.33,tgt,5.15,50.0,50.0,10:00,2026-09-29,10:25,25,stop,-50.0,-1.0,complete,0,False,High Volatility,-12.56,10.88,1.912,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-01,NU,short,238,13.11,13.32,tgt,12.85,49.98,50.0,09:55,2026-10-01,10:55,60,target,61.88,1.238,complete,0,False,High Volatility,2.51,5.02,1.602,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-01,ITUB,short,454,8.45,8.56,tgt,8.39,49.94,50.0,10:05,2026-10-01,10:55,50,target,27.24,0.545,complete,0,False,Big Mover %,5.75,4.34,1.302,>=0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-01,AGNC,short,277,8.88,9.06,tgt,8.8,49.86,50.0,10:25,2026-10-01,13:35,190,stop,-47.09,-0.944,complete,0,False,Big Mover %,-4.13,3.99,2.027,>=0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-07,NKE,short,131,34.13,34.53,tgt,33.88,52.4,50.0,09:56,2026-10-07,10:01,5,target,32.75,0.625,complete,0,False,Mid-Priced,1.88,3.3,1.172,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-08,IREN,short,36,36.61,38.01,tgt,36.26,50.4,49.0,10:54,2026-10-08,11:30,36,target,12.77,0.253,complete,0,False,High Volatility,-6.23,5.34,3.824,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-08,APLD,short,37,23.08,24.39,tgt,22.64,48.47,49.0,10:54,2026-10-08,14:41,227,target,16.28,0.336,complete,0,False,Big Mover %,-6.13,4.83,5.676,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-09,SOXL,short,6,140.81,148.1,tgt,137.64,43.74,46.0,09:57,2026-10-12,15:50,,overnight (next-day flatten),72.72,1.663,complete,0,False,High Volatility,-5.35,12.69,5.177,0-0.10%,both,both,False,True,
C,E3 Jul29-Nov19,2026-10-09,NVDA,short,15,231.04,233.89,tgt,229.17,42.75,48.0,10:02,2026-10-09,12:02,120,target,28.35,0.663,complete,0,False,Most Active,-1.8,3.05,1.234,0-0.10%,both,both,False,True,
C,E3 Jul29-Nov19,2026-10-12,JOBY,short,384,5.29,5.42,tgt,5.24,49.92,50.0,09:50,2026-10-12,10:20,30,target,19.2,0.385,complete,0,False,High Volatility,-5.64,7.85,2.457,0-0.10%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-14,SOXL,short,11,116.34,120.81,tgt,114.08,49.17,49.0,11:10,2026-10-14,11:40,30,target,25.03,0.509,complete,0,False,High Volatility,7.87,10.13,3.842,>=0.25%,both,both,False,True,
C,E3 Jul29-Nov19,2026-10-14,CRWV,short,8,66.46,72.42,tgt,65.2,47.68,47.0,11:10,2026-10-14,12:03,53,target,10.15,0.213,complete,0,False,High Volatility,-13.97,9.54,8.968,>=0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-14,IREN,short,22,31.59,33.84,tgt,31.12,49.5,49.0,11:10,2026-10-14,12:27,77,target,10.34,0.209,complete,0,False,Big Mover %,-8.56,7.53,7.123,>=0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-10-23,SOXS,short,21,52.13,54.34,tgt,50.71,46.41,48.0,10:05,2026-10-23,10:44,39,target,30.45,0.656,complete,0,False,High Volatility,7.23,11.31,4.239,0-0.10%,short_only,short_only,True,True,
C,E3 Jul29-Nov19,2026-10-23,T,short,66,21.45,22.21,tgt,21.14,50.16,50.0,10:15,,,,no exit logged,0,0.0,none,66,False,Mid-Priced,3.29,3.97,3.543,0-0.10%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-10-29,SOXS,short,35,41.52,42.95,tgt,40.49,50.05,49.0,10:20,2026-10-30,10:00,,overnight (stranded sweep),-282.8,-5.65,complete,0,False,High Volatility,-3.61,7.38,3.444,0.10-0.25%,both,both,True,True,
C,E3 Jul29-Nov19,2026-11-02,SOXL,short,16,75.9,78.97,tgt,74.08,49.12,48.0,11:25,2026-11-02,15:40,255,target,30.08,0.612,complete,0,False,High Volatility,-5.85,16.94,4.045,0.10-0.25%,both,both,False,True,
C,E3 Jul29-Nov19,2026-11-06,CRWV,short,19,44.52,47.01,tgt,42.83,47.31,48.0,10:35,2026-11-09,14:35,,overnight (stranded sweep),-79.15,-1.673,complete,0,False,High Volatility,-6.05,14.21,5.593,0.10-0.25%,short_only,short_only,False,False,
C,E3 Jul29-Nov19,2026-11-06,SOXL,short,10,44.08,48.71,tgt,41.35,46.3,47.0,10:35,2026-11-09,14:35,,overnight (stranded sweep),-110.83,-2.394,complete,0,False,Big Mover %,12.33,7.88,10.504,0.10-0.25%,short_only,short_only,False,True,
C,E3 Jul29-Nov19,2026-11-06,DRAM,short,31,38.71,40.27,tgt,37.74,48.36,49.0,10:35,2026-11-09,14:35,,overnight (stranded sweep),-86.18,-1.782,complete,0,False,Most Active,-10.18,10.93,4.03,0.10-0.25%,short_only,short_only,False,True,
C,E3 Jul29-Nov19,2026-11-19,XLE,short,81,61.38,61.94,tgt,61.03,45.36,44.0,09:55,2026-11-19,10:25,30,target,28.67,0.632,complete,0,False,Mid-Priced,-3.23,3.17,0.912,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-11-19,CIFR,short,172,6.82,7.12,tgt,6.54,51.6,50.0,10:10,2026-11-19,10:42,32,target,48.88,0.947,complete,0,False,High Volatility,2.42,11.48,4.399,0.10-0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-11-19,GDX,short,44,73.83,74.97,tgt,73.06,50.16,50.0,10:20,2026-11-19,10:42,22,target,34.26,0.683,complete,0,False,Big Mover %,-5.92,4.47,1.544,>=0.25%,both,both,False,False,
C,E3 Jul29-Nov19,2026-11-19,NVDA,short,8,152.44,158.1,tgt,150.05,45.28,47.0,10:42,2026-11-19,14:44,242,target,19.29,0.426,complete,0,False,Most Active,-2.98,5.82,3.713,>=0.25%,both,both,False,True,
C,E4 Nov23-30 Pi,2026-11-24,SNDK,short,7,77.19,83.82,tgt,74.66,46.41,46.0,10:20,2026-11-24,15:55,335,EOD flatten,-5.17,-0.111,complete,0,False,High Volatility,10.36,12.22,8.589,0-0.10%,short_only,off,False,True,
C,E4 Nov23-30 Pi,2026-11-24,SMCI,short,41,22.58,23.79,tgt,21.9,49.61,49.0,10:20,,,,no exit logged,0,0.0,none,41,False,High Volatility,13.19,8.55,5.359,0-0.10%,short_only,off,False,True,
C,E4 Nov23-30 Pi,2026-11-24,SOXX,short,8,128.72,134.38,tgt,126.15,45.28,46.0,10:20,2026-11-24,11:15,55,target,20.56,0.454,complete,0,False,Big Mover %,13.7,3.92,4.397,0-0.10%,short_only,off,False,True,
C,E4 Nov23-30 Pi,2026-11-24,ANT,short,11,79.07,83.48,tgt,76.78,48.51,49.0,10:30,2026-11-24,11:10,40,target,25.26,0.521,complete,0,False,High Volatility,-0.88,10.28,5.577,>=0.25%,short_only,off,False,False,
C,E4 Nov23-30 Pi,2026-11-25,SNDK,short,14,69.06,72.47,tgt,66.88,47.74,48.0,10:20,2026-11-25,14:05,225,stop,-47.74,-1.0,complete,0,False,Big Mover %,-10.92,10.8,4.938,0.10-0.25%,both,off,False,True,
C,E4 Nov23-30 Pi,2026-11-27,SOXL,short,18,32.38,35.1,tgt,31.23,48.96,50.0,09:50,2026-11-27,10:50,60,stop,-49.14,-1.004,complete,0,False,High Volatility,-1.61,27.74,8.4,0.10-0.25%,both,off,False,True,
C,E4 Nov23-30 Pi,2026-11-27,NVDA,short,8,146.27,151.94,tgt,144.03,45.36,48.0,09:50,2026-11-30,15:50,,overnight (next-day flatten),-46.16,-1.018,complete,0,False,Big Mover %,-3.96,6.12,3.876,0.10-0.25%,both,off,False,True,
C,E4 Nov23-30 Pi,2026-11-27,RIG,short,249,5.01,5.21,tgt,4.93,49.8,50.0,10:05,,,,no exit logged,0,0.0,none,249,False,Big Mover %,3.83,7.35,3.992,0.10-0.25%,both,off,False,False,
C,E4 Nov23-30 Pi,2026-11-30,TQQQ,short,52,49.57,50.5,tgt,48.65,48.36,50.0,10:15,2026-11-30,11:15,60,stop,-47.27,-0.977,complete,0,False,High Volatility,8.88,14.02,1.876,0.10-0.25%,both,off,False,True,
F,E4 Nov23-30 Pi,2026-11-24,SNDK,short,7,77.19,83.82,tgt,44.13,46.41,46.0,10:20,,,,no exit logged,0,0.0,none,7,False,High Volatility,10.36,12.22,8.589,0-0.10%,short_only,off,False,True,superseded-by-new-entry
F,E4 Nov23-30 Pi,2026-11-24,SMCI,short,41,22.58,23.79,tgt,16.62,49.61,49.0,10:20,2026-11-24,15:55,335,EOD flatten,-0.63,-0.013,complete,0,True,High Volatility,13.19,8.55,5.359,0-0.10%,short_only,off,False,True,unpriced-exit
F,E4 Nov23-30 Pi,2026-11-24,SOXX,short,8,128.72,134.38,tgt,100.16,45.28,46.0,10:20,2026-11-24,15:50,330,EOD flatten,-3.0,-0.066,complete,0,False,Big Mover %,13.7,3.92,4.397,0-0.10%,short_only,off,False,True,
F,E4 Nov23-30 Pi,2026-11-24,ANT,short,11,79.06,83.48,tgt,56.78,48.62,49.0,10:30,,,,no exit logged,0,0.0,none,11,False,High Volatility,-0.88,10.28,5.591,>=0.25%,short_only,off,False,False,
F,E4 Nov23-30 Pi,2026-11-25,SNDK,short,14,69.06,72.47,tgt,51.78,47.74,48.0,10:20,2026-11-25,14:05,225,stop,-47.7,-0.999,complete,0,False,Big Mover %,-10.92,10.8,4.938,0.10-0.25%,both,off,False,True,
F,E4 Nov23-30 Pi,2026-11-27,SOXL,short,18,32.38,35.1,tgt,18.54,48.96,50.0,09:50,2026-11-27,10:50,60,stop,-49.09,-1.003,complete,0,False,High Volatility,-1.61,27.74,8.4,0.10-0.25%,both,off,False,True,
F,E4 Nov23-30 Pi,2026-11-27,NVDA,short,8,146.25,151.94,tgt,116.22,45.52,48.0,09:50,,,,no exit logged,0,0.0,none,8,False,Big Mover %,-3.96,6.12,3.891,0.10-0.25%,both,off,False,True,
F,E4 Nov23-30 Pi,2026-11-27,RIG,short,249,5.01,5.21,tgt,4.01,49.8,50.0,10:05,,,,no exit logged,0,0.0,none,249,False,Big Mover %,3.83,7.35,3.992,0.10-0.25%,both,off,False,False,
F,E4 Nov23-30 Pi,2026-11-30,TQQQ,short,52,49.56,50.5,tgt,44.77,48.88,50.0,10:15,2026-11-30,11:15,60,stop,-47.32,-0.968,complete,0,False,High Volatility,8.88,14.02,1.897,0.10-0.25%,both,off,False,True,
```
