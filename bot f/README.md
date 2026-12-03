# Bot F — ORB short-only, hold to the close

Alpaca paper account `PA3RN0YU53QN` — the retired swing bot's (Bot E) account,
taken over 2026-11-23 with a new API key. It was **not** reset: Bot F starts
at $99,728.17, so measure it from there (or from fills dated 2026-11-24 on),
not from $100k. Bot E's code and history are in `archive/swing/`.

`pi-cron.sh` skips this folder whenever `APCA_API_KEY_ID` in `.env` is blank.

See the [top-level README](../README.md) for the strategy and safeguards.

## What's different

Bot F runs **byte-identical code** to B and C. Only `.env` differs, and only in
the exit:

| | Bot B | Bot C | Bot F |
|---|---|---|---|
| Entry | short breakdown | short breakdown | short breakdown |
| Exit | trailing stop | target (≤ 2×ATR) | **none — OR stop or the 15:55 flatten** |
| How | `ORB_TRAILING=true` | `ORB_R=1.25`, `ORB_TARGET_ATR_MULT=2` | `ORB_R=5`, `ORB_TARGET_ATR_MULT=0` |

The target is not removed, it is put out of reach (5× the opening-range
height), so no new code path is involved.

## Why it exists

A backtest over every watchlist name-day, 2026-06-08 → 11-19 (5-min IEX bars,
5 bps/side): short the first 5-minute close below the opening range, stop one
range-height above entry, hold to 15:50 — 312 trades, profit factor 1.39, and
above 1 in each of Jun–Jul (1.42), Aug–Sep (1.25) and Oct–Nov (1.56).

Read it with these in mind:

- SPY fell about 2.4% over that window. On days SPY rose the same rule ran a
  profit factor near 0.5; on days it fell, near 2.5. Hedged 1:1 with SPY it is
  1.18. This is mostly a bet on the day's direction.
- The backtest has no position cap, sector cap or SPY/VWAP gate; the live bot
  has all three, so it will take fewer trades than the backtest did.
- It is in-sample. This account is the out-of-sample test.

## Run it

```bash
node scan.js        # pre-market -> watchlist.csv
node stockbot.js    # one intraday cycle
node flatten.js     # manual: cancel orders + close everything (RTH only)
```
