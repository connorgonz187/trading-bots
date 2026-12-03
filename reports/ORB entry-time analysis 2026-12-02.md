# ORB entry-time analysis, 2026-12-02

Local analysis only, not published. Source: cached broker fills in `dashboard/.cache/activities-bot-{b,c,f}.json` (fetched 2026-12-02 19:38 UTC). No Alpaca calls. P&L is roundTrips cash-flow P&L from `dashboard/fills.js`; FEE rows are not in trip P&L (B −11.76, C −5.28, F −1.17 across all cached history). Entry time is the open-fill time in ET, bucketed in 30-minute bins. Exit time is the close-fill time, the same grouping the dashboard uses.

## 1. Answer

- **"Trade only from 12:00 on" cannot be set with today's knobs, and as an entry gate it blocks essentially every trade.** `ORB_LAST_ENTRY` is an upper bound only. The `.env.example` value is 11:30 ET, and the code gate is `now.min < OPEN + OR_MIN || now.min > LAST_ENTRY`, so entries run 09:45 to 11:30. The only B trip that opened at 12:00 or later is one SQQQ long, −$8.12, at 14:10 ET on 2026-06-09. The live `.env` value was not read (by design).
- **The afternoon exit profit belongs to morning entries.** Trips exited at 12:00 or later total +$1,268.91. All 68 B trips held to 15:30 or later were entered between 09:30 and 11:29, and they made +$613.46. Trips exited before 12:00 total −$2,454.76.
- **The losses concentrate in entries from 10:00 to 10:30 and in trips that exited before 15:30.** The 10:00 entry bucket is −$923.00 on 137 trades, and 10:30 is −$218.46 on 42. Longs and shorts lose about the same in the 10:00 bucket (−$461.42 and −$461.58). The 243 B trips that exited before 15:30 total −$1,799.31.
- **The only profitable entry bucket is 11:00 to 11:29** (+$201.33 on 25 trades). The sample is thin, and it is in-sample.
- **Counterfactuals are hindsight, not forecasts.** Skipping only the 10:00 bucket on B gives −$262.85 (n=174), and skipping everything before 10:30 gives −$25.25 (n=68). These ignore the daily loss limit, the position caps and the capital that skipped trades would have freed (section 5).

## 2. Per bot, by entry and by exit (ET, 30-min buckets)

Win% is wins over trades. PF is gross win over gross loss (n/a = no losing trade). Avg is net over n. Median hold is in minutes.

### Bot B (all history, 2026-06-08 to 2026-12-02)

Totals: n=311, net −$1,185.85, win 36.7%, PF 0.73, avg −$3.81, max drawdown $1,368.53 (on closes).

**By entry bucket**

| Entry | n | Net | Win% | PF | Avg | Median hold |
|---|---:|---:|---:|---:|---:|---:|
| 09:30 | 106 | −237.60 | 37.7 | 0.82 | −2.24 | 39 |
| 10:00 | 137 | −923.00 | 32.8 | 0.56 | −6.74 | 67 |
| 10:30 | 42 | −218.46 | 42.9 | 0.68 | −5.20 | 105 |
| 11:00 | 25 | +201.33 | 44.0 | 2.18 | +8.05 | 85 |
| 14:00 | 1 | −8.12 | 0.0 | 0.00 | −8.12 | 20 |
| **Sum** | **311** | **−1,185.85** | | | | |

**By exit bucket**

| Exit | n | Net | Win% | PF | Avg | Median hold |
|---|---:|---:|---:|---:|---:|---:|
| 09:30 | 15 | −64.03 | 20.0 | 0.80 | −4.27 | 5 |
| 10:00 | 61 | −971.60 | 19.7 | 0.15 | −15.93 | 17 |
| 10:30 | 61 | −605.36 | 29.5 | 0.43 | −9.92 | 36 |
| 11:00 | 27 | −505.21 | 22.2 | 0.18 | −18.71 | 58 |
| 11:30 | 22 | −308.56 | 13.6 | 0.15 | −14.03 | 66 |
| 12:00 | 16 | +186.78 | 50.0 | 4.57 | +11.67 | 105 |
| 12:30 | 12 | +102.06 | 41.7 | 2.04 | +8.50 | 98 |
| 13:00 | 8 | +188.85 | 75.0 | 6.75 | +23.61 | 157 |
| 13:30 | 3 | +3.59 | 33.3 | 1.06 | +1.20 | 197 |
| 14:00 | 9 | +64.49 | 55.6 | 1.83 | +7.17 | 233 |
| 14:30 | 7 | +45.10 | 57.1 | 2.10 | +6.44 | 257 |
| 15:00 | 2 | +64.58 | 100.0 | n/a | +32.29 | 299 |
| 15:30 | 68 | +613.46 | 60.3 | 2.37 | +9.02 | 350 |
| **Sum** | **311** | **−1,185.85** | | | | |

Why the buckets differ: entry time sets when the loss can happen. A 10:00 short has a median hold of 69 minutes. Of the 81 such shorts (entered 10:00–10:29), 70% close before 15:30 and 62% close at a loss. Exit time mixes in survival. Trips exited in the afternoon are the ones that survived to 15:30, while trips that exited before 15:30 include stops and target exits, so the afternoon looks positive while the morning entries that caused the losses are spread across the morning exit buckets.

### Bot C (all history)

Totals: n=164, net −$921.38, win 54.3%, PF 0.74, avg −$5.62.

**By entry bucket**

| Entry | n | Net | Win% | PF | Avg | Median hold |
|---|---:|---:|---:|---:|---:|---:|
| 09:30 | 48 | +334.24 | 58.3 | 1.41 | +6.96 | 355 |
| 10:00 | 76 | −1,233.87 | 46.1 | 0.42 | −16.24 | 325 |
| 10:30 | 22 | −8.20 | 68.2 | 0.98 | −0.37 | 303 |
| 11:00 | 15 | −38.56 | 60.0 | 0.78 | −2.57 | 265 |
| 11:30 | 2 | +22.41 | 50.0 | 9.69 | +11.21 | 255 |
| 13:00 | 1 | +2.60 | 100.0 | n/a | +2.60 | 160 |
| **Sum** | **164** | **−921.38** | | | | |

**By exit bucket**

| Exit | n | Net | Win% | PF | Avg | Median hold |
|---|---:|---:|---:|---:|---:|---:|
| 09:30 | 5 | +6.77 | 60.0 | 1.07 | +1.35 | 1,396 |
| 10:00 | 9 | −344.21 | 44.4 | 0.24 | −38.25 | 26 |
| 10:30 | 12 | +245.44 | 66.7 | 2.40 | +20.45 | 42 |
| 11:00 | 16 | −384.68 | 37.5 | 0.22 | −24.04 | 58 |
| 11:30 | 11 | −301.81 | 45.5 | 0.28 | −27.44 | 95 |
| 12:00 | 8 | +101.85 | 75.0 | 2.04 | +12.73 | 120 |
| 12:30 | 3 | +77.25 | 66.7 | 2.51 | +25.75 | 132 |
| 13:00 | 2 | −35.22 | 50.0 | 0.32 | −17.61 | 165 |
| 13:30 | 4 | −128.97 | 25.0 | 0.14 | −32.24 | 199 |
| 14:00 | 3 | −141.10 | 0.0 | 0.00 | −47.03 | 244 |
| 14:30 | 5 | −301.05 | 20.0 | 0.06 | −60.21 | 4,560 |
| 15:00 | 2 | −91.13 | 0.0 | 0.00 | −45.56 | 282 |
| 15:30 | 84 | +375.48 | 61.9 | 1.39 | +4.47 | 350 |
| **Sum** | **164** | **−921.38** | | | | |

C's 09:30 entries are positive and its 10:00 entries are the big loss, the same shape as B. Its 14:30 exit has a median hold of 4,560 minutes, which points to positions that were carried over multiple days. That is the stranded-position problem the existing loss-control report describes, not a time-of-day effect.

### Bot F (account from 2026-11-23 only; n=10, all losses)

Totals: n=10, net −$315.63, win 0%. Per the era rule, earlier trips on the same account are Bot E and are shown separately below.

| Entry | n | Net | Avg | Median hold |
|---|---:|---:|---:|---:|
| 09:30 | 2 | −97.03 | −48.51 | 2,369 |
| 10:00 | 7 | −193.91 | −27.70 | 331 |
| 10:30 | 1 | −24.69 | −24.69 | 320 |

| Exit | n | Net |
|---|---:|---:|
| 10:30 | 1 | −49.09 |
| 11:00 | 1 | −47.32 |
| 13:30 | 1 | −49.83 |
| 14:00 | 1 | −47.70 |
| 15:30 | 6 | −121.69 |

The two 09:30-bucket trips are SOXL short (opened 2026-11-27 09:50 ET, closed the same day at 10:46 ET) and NVDA short (opened 2026-11-27 09:50 ET, closed 2026-11-30 at 15:50 ET). The bucket's median hold of about 2,369 minutes is the average of the two holds (about 57 and 4,680 minutes). A sample of 10 cannot measure anything.

### Bot E (same account, opened before 2026-11-23; swing, not ORB)

n=17, net −$270.92, win 35.3%. Entries are at 15:00 and 15:30 with median holds of 11,000 to 14,000 minutes. These are swing trades, not the ORB entry window, so they are excluded from the ORB conclusions.

## 3. Bot B by side and by config era

**Side (B)**

| Side | n | Net | Win% | PF | Avg |
|---|---:|---:|---:|---:|---:|
| long | 155 | −887.51 | 31.6 | 0.59 | −5.73 |
| short | 156 | −298.34 | 41.7 | 0.86 | −1.91 |

**Side × entry bucket (B)**

| Side | Entry | n | Net | Win% | PF | Avg |
|---|---|---:|---:|---:|---:|---:|
| long | 09:30 | 63 | −265.60 | 34.9 | 0.65 | −4.22 |
| long | 10:00 | 56 | −461.42 | 25.0 | 0.52 | −8.24 |
| long | 10:30 | 22 | −142.69 | 40.9 | 0.56 | −6.49 |
| long | 11:00 | 13 | −9.68 | 30.8 | 0.92 | −0.74 |
| long | 14:00 | 1 | −8.12 | 0.0 | 0.00 | −8.12 |
| short | 09:30 | 43 | +28.00 | 41.9 | 1.05 | +0.65 |
| short | 10:00 | 81 | −461.58 | 38.3 | 0.60 | −5.70 |
| short | 10:30 | 20 | −75.77 | 45.0 | 0.79 | −3.79 |
| short | 11:00 | 12 | +211.01 | 58.3 | 5.45 | +17.58 |

Longs account for most of the loss (−$887.51). Longs were switched off on 2026-11-23 at 14:40 ET, and no long B trip opened on 11-23, so the long sample is entirely pre-era.

**Config era × entry bucket (B)**

| Era | Entry | n | Net | Win% | PF | Avg |
|---|---|---:|---:|---:|---:|---:|
| A pre-11-23 (long+short) | 09:30 | 104 | −148.58 | 38.5 | 0.88 | −1.43 |
| A pre-11-23 (long+short) | 10:00 | 129 | −771.38 | 34.1 | 0.61 | −5.98 |
| A pre-11-23 (long+short) | 10:30 | 41 | −244.92 | 41.5 | 0.64 | −5.97 |
| A pre-11-23 (long+short) | 11:00 | 25 | +201.33 | 44.0 | 2.18 | +8.05 |
| A pre-11-23 (long+short) | 14:00 | 1 | −8.12 | 0.0 | 0.00 | −8.12 |
| B 11-23..11-30 (short-only) | 09:30 | 2 | −89.02 | 0.0 | 0.00 | −44.51 |
| B 11-23..11-30 (short-only) | 10:00 | 6 | −111.22 | 16.7 | 0.01 | −18.54 |
| B 11-23..11-30 (short-only) | 10:30 | 1 | +26.46 | 100.0 | n/a | +26.46 |
| 12-01+ (repaired program) | 10:00 | 2 | −40.40 | 0.0 | 0.00 | −20.20 |

Era totals: pre-11-23 n=300, net −$971.67; 11-23..11-30 n=9, net −$173.78; 12-01+ n=2, net −$40.40. The 11-23..11-30 figure is −$173.78, while the README quotes −$174.14 (broker-net). Footnote on the 11-23..11-30 row: trip P&L excludes FEE rows, and B's 8 FEE rows in that window total −$0.43, which gives −$174.21 against the README's −$174.14. Fees therefore explain only part of the gap, and about $0.07 remains unexplained. It is likely timing of the README's equity snapshot or rounding. This is unverified. The thin cells are the 2026-11-23..30 and 12-01+ rows, which hold 11 trades in total. Every cell in those two eras has n of 6 or less, so none of them can be read on its own.

## 4. Bot B holding pattern

"Held to close" means the exit is at 15:30 or later (flatten at 15:50).

| Holding | Entry | n | Net | Win% | PF | Avg | Median hold |
|---|---|---:|---:|---:|---:|---:|---:|
| Exited before 15:30 | 09:30 | 87 | −535.60 | 33.3 | 0.57 | −6.16 | 32 |
| Exited before 15:30 | 10:00 | 100 | −1,069.69 | 24.0 | 0.41 | −10.70 | 41 |
| Exited before 15:30 | 10:30 | 33 | −359.75 | 33.3 | 0.45 | −10.90 | 64 |
| Exited before 15:30 | 11:00 | 22 | +173.85 | 40.9 | 2.05 | +7.90 | 81 |
| Exited before 15:30 | 14:00 | 1 | −8.12 | 0.0 | 0.00 | −8.12 | 20 |
| Held to close (exit 15:30+) | 09:30 | 19 | +298.00 | 57.9 | 4.14 | +15.68 | 360 |
| Held to close | 10:00 | 37 | +146.69 | 56.8 | 1.46 | +3.96 | 345 |
| Held to close | 10:30 | 9 | +141.29 | 77.8 | 5.66 | +15.70 | 312 |
| Held to close | 11:00 | 3 | +27.48 | 66.7 | 7.30 | +9.16 | 270 |

| Holding (all entries) | n | Net | Win% | PF | Avg |
|---|---:|---:|---:|---:|---:|
| Exited before 15:30 | 243 | −1,799.31 | 30.0 | 0.54 | −7.40 |
| Held to close | 68 | +613.46 | 60.3 | 2.37 | +9.02 |

Every "held to close" trip was entered by 11:29. Most morning-entry losers (167 of 194) exit before 15:30 and the survivors run to the close. The "exited before 15:30" group includes trailing-stop and target exits, not only stops. Holding time is an outcome, not something known at entry, so this split cannot be used as a filter.

## 5. What-if counterfactuals (B, in-sample hindsight)

These subtract existing trades. They ignore interaction effects: the $150 daily loss kill switch would have been hit at different times, the four-position cap and capital freed would have let other entries through, and removed trades would be replaced by different ones. Treat these as hypotheses, not estimates.

| Rule (keep only trades that satisfy it) | n | Net | PF | Avg |
|---|---:|---:|---:|---:|
| Baseline, all trades | 311 | −1,185.85 | 0.73 | −3.81 |
| Entry ≥ 12:00 (literal request) | 1 | −8.12 | 0.00 | −8.12 |
| Entry ≥ 11:00 | 26 | +193.21 | 2.08 | +7.43 |
| Entry ≥ 10:30 (skip before 10:30) | 68 | −25.25 | 0.97 | −0.37 |
| Skip the 10:00–10:30 bucket only | 174 | −262.85 | 0.88 | −1.51 |
| Longs only from 10:30 (drop longs before 10:30) | 192 | −458.83 | 0.82 | −2.39 |
| Shorts only (drop all longs) | 156 | −298.34 | 0.86 | −1.91 |
| Shorts only, entry ≥ 10:30 | 32 | +135.24 | 1.33 | +4.23 |

Hindsight note: the rows were picked after seeing the data. "Entry ≥ 11:00" contains only 26 trades, and "shorts, ≥10:30" (32 trades) is the same kind of cut and carries the same selection bias. No significance test was run.

Bot C for comparison (pooled eras): baseline n=164, −$921.38. Entry ≥10:30, n=40, −$21.75. Skip the 10:00–10:30 bucket only, n=88, +$312.49. The C pattern points the same way, but its trips were pooled across eras.

## 6. Caveats

- **Sample size.** B has 311 trips, but many share a day and a symbol cluster (SNDK, SMCI, SOXX, NVDA and others on the same watchlist). The effective sample is closer to days than to trades. Bucket-level results at n below 30 are noise.
- **Era mixing.** B's 300 pre-11-23 trips ran long and short, under different exit configs and before the loss-control repairs. Only 11 trades are short-only (11-23..30), and 2 trades are from the repaired program (12-01+). Do not pool those with the earlier data without saying so.
- **Since 2026-12-01 there are only a handful of trades:** B 2 (−$40.40), C 1 (−$49.48), F 1 (−$49.83), all SNDK or SNAP shorts on 2026-12-02. Nothing from the new program can yet speak to entry timing.
- **In-sample bias.** The buckets and cuts in section 5 were chosen after looking at the same data. The loss-control report already notes that cuts of this kind overstate the best result by roughly 0.14R.
- **Dashboard grouping.** The dashboard groups by exit time, so it will show the afternoon as the profitable part. That is the survivorship effect in section 1, not evidence that afternoon entries work.
- **Fees and open positions.** Trip P&L excludes FEE rows (small: under $12 per bot). One C and one F position were still open at the cache time and are not counted.
- **Bucket edges.** The 09:30 entry bucket includes 09:45–09:59 entries. Buckets use the fill time, not the cycle time, so a fill that lands after 11:30 ET falls in the 11:30 bucket even if its cycle ran at 11:30.

## 7. Options for the user (no change made)

1. **Keep the current config and collect data under the 2026-12-01 program.** Only a handful of trades exist so far, so this answers nothing for months at the current pace.
2. **Add a lower bound knob, `ORB_FIRST_ENTRY` (HH:MM).** This does not exist in the code yet (no `ORB_FIRST` in `stockbot.js`). It would need to ship log-only first, following the conventions skill in `.claude/skills/trading-bot-conventions/`, which I did not re-read for this report. Any change must land byte-identically in `bot b`, `bot c` and `bot f`, and the per-bot value is set in each `.env` by the user. Note that this would restrict B, C and F together, so it would not test B alone.
3. **Restrict Bot B alone.** This is the user's stated request. It can only be done by changing B's `.env`, and the clone rule would then break. That needs an explicit decision, not a default.

Any change to live entry timing should wait for a sample under the 12-01 program, and the user should set the per-bot value in each `.env` themselves.

## How to reproduce

Script: `reports/orb-entry-time-2026-12-02.mjs` (copy of the analysis script, in the repo).

```
node "reports/orb-entry-time-2026-12-02.mjs"
```

Run it from the repo root. It reads `dashboard/.cache/activities-bot-{b,c,f}.json`, pairs fills with `dashboard/fills.js` (`roundTrips`, `etParts`, `tripStats`), and prints totals, entry and exit buckets, side, era, holding and counterfactual tables. It checks that each bucket sum equals the bot net. The dashboard refreshes that cache, so later runs include newer trades and the numbers will drift from this report. Median hold uses the standard median (average of the two middle values when n is even). Bot B totals from the run: **n=311, net −$1,185.85**, matching the lead's bucket figures (106/−237.60, 137/−923.00, 42/−218.46, 25/+201.33, 1/−8.12).
