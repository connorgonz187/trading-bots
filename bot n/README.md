# Bot N: noise-band breakout (QQQ, paper)

Live paper version of the **gap-adjusted** noise-band strategy in
[../noise-band-summary.md](../noise-band-summary.md) (backtest: `../noise-band/noise-band.js`,
2016-2026 QQQ, Sharpe 1.24, max DD -6.5%, many variants tried on the same data so likely flattered).

- Every 30 min, 10:00-15:30 ET: SuperSmoother(8) close vs band
  `max(open, prev close)*(1+sigma)` / `min(open, prev close)*(1-sigma)`.
- Above = long, below = short; enter only if the 30-min efficiency ratio >= its 14-day mean.
- Exit when price is back inside the band; `flatten.js` closes the rest at 15:57/15:59.
- No trading on half days. Size: 1x equity in QQQ.
- Band history uses SIP bars; today's bars use IEX (SIP is 15 min delayed on the free plan).

`alpaca.js`, `notify.js` and `flatten.js` are copies of the ORB bots' files: keep them
byte-identical (`cmp`). `node noisebot.js --selftest` checks the maths without the broker.
