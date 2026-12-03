# Entry-trigger design and timing for intraday opening-range breakouts (ORB) in US stocks

Compiled 2026-11-30. Scope: time-of-day effects, entry cutoffs, confirmation rules, volume and VWAP filters, opening-range width, and opening-auction dynamics, as inputs to the bot b / bot c / bot f ORB bots.

Evidence labels:
- [PEER]: peer-reviewed journal.
- [WP]: working paper with data (SSRN/arXiv/NBER/university series), not peer-reviewed.
- [EXCH]: exchange documentation.
- [PRACT]: practitioner, vendor or blog material. Treat as weak evidence.
- [SECONDARY]: a claim taken from another author's summary, not checked in the original.
- "Full text read": I extracted the PDF text and checked the numbers myself. "Abstract only": only the abstract or catalogue record was checked.

The web-search budget ran out partway through, so a few named leads remain unverified; they are listed under Gaps. Conflict of interest: the Zarattini / Aziz / Barbon ORB, VWAP and SPY papers come from people who run trading-education and research businesses (Bear Bull Traders, Peak Capital Trading, Concretum). Their results are in-sample backtests and should be discounted.

## Q1. Intraday seasonality (returns, volume, volatility, spreads): which windows favor breakout follow-through, and does an entry cutoff help?

### Takeaway
Volume, volatility and spreads are highest at the open (U-shaped or reverse-J over the day). In the only large US-stock ORB study that varies the range length, the earliest and shortest range works best by a wide margin (in-sample 2016-2023 Sharpe: 5-min 2.81, 15-min 1.43, 30-min 0.21, 60-min 0.40). No study I found directly tests new-entry cutoffs at 10:30, 11:00 or 12:00 ET. Market-level "late-day continuation" (Gao et al. 2018) looks flat since 2013 in an independent replication, and single stocks show the opposite late in the day: an end-of-day reversal (1993-2024).

### Cited Findings
**Classic NYSE intraday patterns**
- [PEER, abstract only] **Wood, McInish & Ord (1985)**, "An Investigation of Transactions Data for NYSE Stocks", *Journal of Finance* 40(3): 723-739.
  - Market: NYSE stocks, transaction data (exact sample years not verified).
  - Findings: return distributions differ for overnight trades, the first 30 minutes after the open, closing trades and the rest of the day, and only the midday distribution looks normal. Mean returns and their standard deviations are unusually high at the start and end of the day.
  - Status: the U-shape has been replicated many times; see McInish & Wood 1992 and Heston et al. 2010 below.
  - Source: [Memphis repository abstract](https://digitalcommons.memphis.edu/facpubs/11516)
- [PEER, catalogue record only] **Harris (1986)**, "A transaction data study of weekly and intradaily patterns in stock returns", *Journal of Financial Economics* 16(1): 99-117.
  - Market: NYSE transaction data (Francis Emory Fitch), 1 Dec 1981 to 31 Jan 1983.
  - Findings: Monday returns differ from other weekdays. Later papers cite it, together with WMO 1985, for average returns being higher at the beginning and end of the day.
  - The claimed weekday "first-45-minutes" pattern is NOT verified (see Gaps).
  - Source: [IDEAS/RePEc](https://ideas.repec.org/a/eee/jfinec/v16y1986i1p99-117.html)
- [PEER, abstract only] **Jain & Joh (1988)**, "The Dependence between Hourly Prices and Trading Volume", *JFQA* 23(3): 269-283.
  - Market: hourly NYSE volume and returns (sample years not verified).
  - Findings: average volume differs significantly across hours of the day and days of the week, and average returns differ across hours. Volume and returns are strongly related in the same hour and for returns lagged up to four hours. The volume-return slope is steeper for positive returns.
  - Source: [Cambridge Core](https://www.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/dependence-between-hourly-prices-and-trading-volume/C305DB5BFB5F2B2D803BB94449AF8B47)
- [PEER, abstract only] **Admati & Pfleiderer (1988)**, "A Theory of Intraday Patterns: Volume and Price Variability", *Review of Financial Studies* 1(1): 3-40.
  - Theory only, no data. Discretionary liquidity traders and informed traders bunch their trades at the same times, so volume and price variability are concentrated in the same periods.
  - Source: [Scilit record](https://scilit.com/publications/01e43761c40377fce93cf53262ec5fc2)
- [PEER, abstract only] **McInish & Wood (1992)**, "An Analysis of Intraday Patterns in Bid/Ask Spreads for NYSE Stocks", *Journal of Finance* 47(2): 753-764.
  - Findings: minute-by-minute time-weighted spreads follow a crude reverse-J shape, widest at the open. The pattern is explained by activity, competition, risk and information variables. Sample period not verified.
  - Source: [Memphis repository](https://digitalcommons.memphis.edu/facpubs/11507)

**Modern cross-sectional evidence**
- [PEER, full text read] **Heston, Korajczyk & Sadka (2010)**, "Intraday Patterns in the Cross-section of Stock Returns", *Journal of Finance* 65(4): 1369-1407.
  - Market: all NYSE-listed stocks matched to TAQ, Jan 2001 to Dec 2005, in 13 half-hour intervals.
  - Continuation: a stock's return in a half-hour predicts its return in the same half-hour on later days. The top-minus-bottom decile spread is 3.01 bp at the same time the next day, and the effect lasts at least 40 trading days.
  - The effect is strongest at the open and close. The Day-1 daily decile spread earns over 11 bp in the opening half-hour and over 8 bp near the close, against an average of 1.75 bp per half-hour from 10:00 to 15:30.
  - Reversal: short-horizon reversal comes from temporary liquidity imbalances lasting under an hour, plus bid-ask bounce.
  - "Volume, order imbalance, volatility, and bid-ask spreads exhibit similar patterns, but do not explain the return patterns."
  - Costs: the implied one-way spread cost is 4-7 bp, so the patterns are mainly useful for timing execution.
  - Sources: [arXiv full text](https://arxiv.org/pdf/1005.3535.pdf); [abstract](https://arxiv.org/abs/1005.3535)

**Market-level intraday momentum, and its decay**
- [PEER] **Gao, Han, Li & Zhou (2018)**, "Market intraday momentum", *Journal of Financial Economics* 129(2): 394-414.
  - Market: SPY, 1993-2013.
  - Finding: the first half-hour return, measured from the prior close, predicts the last half-hour return. Predictive R2 is 1.6% in-sample and 1.2% out-of-sample (working-paper figures, from a search extract of the working paper).
  - Sources: [RePEc](https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414); [working-paper PDF](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf)
- [PRACT] Independent replication by Temperance Capital (Substack, 19 Nov 2026).
  - Data: SPY 1-minute bars, Aug 2000 to Dec 2019, 4,785 sessions, Newey-West standard errors.
  - Full sample: slope 0.060, t 3.30, R2 1.39%.
  - Sub-periods: 2000-2007 slope 0.053 (t 3.31); 2008-2012 slope 0.091 (t 2.64); 2013-2019 slope 0.003 (t 0.20). Yearly slopes are zero or negative in every year 2015-2019.
  - The mean absolute last-half-hour return is about 20 bp, which "leaves little room" for costs.
  - The author cannot separate post-publication decay from a regime change.
  - Source: [Temperance Capital](https://temperancecapital.substack.com/p/market-intraday-momentum-replicates)
- [PRACT, search snippets only, UNVERIFIED] Two other blog replications claim the effect turned into a slight reversal (SPY/DIA) or is flat in every year of the 0DTE era (1,085 SPX sessions).
  - Sources: [Dead Signals Lab](https://deadsignalslab.substack.com/p/replication-intraday-momentum-eight); [dev.to](https://dev.to/firmtape/intraday-momentum-is-dead-in-the-0dte-era-we-measured-it-on-1085-spx-sessions-43g0)
- [WP, full text read] **Zarattini, Aziz & Barbon (2024; this version 3 Feb 2025)**, "Beat the Market: An Effective Intraday Momentum Strategy for S&P500 ETF (SPY)", Swiss Finance Institute RP 24-97.
  - The authors argue that restricting trading to after 15:30 "may prove to be suboptimal" because intraday trends start earlier.
  - Their model's first position comes at 10:00, which they note may miss "a significant portion of the early move" that a 5-minute ORB (from 9:35) captures, especially on Mondays.
  - Source: [full text, Univ. St. Gallen repository](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- [PRACT/WP] Independent out-of-sample replication of that SPY model (GitHub "PazSheimy", 2026).
  - Data: IQFeed 1-minute SPY.
  - In-sample 2015-2024 matches the paper "almost exactly": Sharpe 1.34 vs 1.33.
  - Out-of-sample (May 2024 to Mar 2026): annualized return 4.8%, Sharpe 0.39, hit ratio 45.0%, max drawdown 18.5%.
  - The Sharpe decline is reported as statistically significant (p < 0.001). Costs: $0.0035/share commission plus $0.001/share slippage.
  - Source: [GitHub repo](https://github.com/PazSheimy/spy-intraday-momentum-oos)

**ORB results by opening-range length (which sets the earliest entry time)**
- [WP, full text read] **Zarattini, Barbon & Aziz (2024)**, "A Profitable Day Trading Strategy For The U.S. Equity Market", SSRN 4729284 / SFI RP 24-98 (version 16 Feb 2024).
  - Data: about 7,000 US stocks, CRSP survivorship-free, with IQFeed unadjusted intraday data, 2016-2023.
  - Rules: trade only the top 20 by opening-range relative volume (at least 100%), with the range measured over the first n minutes.
  - Table 3 results, net of $0.0035/share commission, no slippage modelled:

    | Opening range | Total return | IRR | Sharpe | Daily hit ratio | MDD |
    |---|---|---|---|---|---|
    | 5-min | 1,637% | 41.6% | 2.81 | 48.4% | 12% |
    | 15-min | 272% | 17.4% | 1.43 | 44.7% | 11% |
    | 30-min | 21% | 2.3% | 0.21 | 42.4% | 35% |
    | 60-min | 39% | 4.1% | 0.40 | 42.3% | 21% |

  - The authors say "the reason for the 5-minute ORB's superior performance is unclear". They suggest a shorter range "captures a greater portion of the move on trend days".
  - No entry cutoff is described. In their worked example the stop-entry triggered at 10:00.
  - Status: in-sample, by the strategy's authors. A partial independent replication is covered in Q2.
  - Source: [full text](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- [SECONDARY] **Tsai, Wu, Syu, Lei, Wu, Ho & Wang (2019)**, "Assessing the Profitability of Timely Opening Range Breakout on Index Futures Markets", *IEEE Access* 7 (DOI 10.1109/ACCESS.2019.2899177).
  - Market: DJIA, S&P 500, NASDAQ, HSI and TAIEX index futures, 2003-2013 (per a catalogue listing).
  - Zarattini et al. (2024) summarize it as finding "the most significant profits occur when the opening range length is within 5 minutes from the open", with no stop or target. Not checked in the original.
  - Sources: [Crossref record](https://api.crossref.org/works/10.1109%2FACCESS.2019.2899177); [Zarattini et al. 2024 literature review](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)

**Single stocks late in the day**
- [WP, full text read] **Baltussen, Da & Soebhag (Sept 2026 version)**, "End-of-Day Reversal" (presented at EFMA 2024).
  - Data: NYSE/Nasdaq/AMEX common stocks, TAQ, Jan 1993 to Dec 2024.
  - Finding: a stock's return from the prior close to 15:00 negatively predicts its return from 15:30 to 16:00. The long-short spread is 3.55 bp/day value-weighted (t 11.05) and 5.81 bp/day equal-weighted (t 17.75).
  - The effect comes mainly from positive price pressure on intraday losers: the bottom decile gains 4.8 bp a day in the last half-hour, while the winners' decile earns close to zero.
  - It is stronger in small firms (13.06 bp/day alpha) but still present in the largest 20% of firms (3.21 bp/day).
  - It is present in almost every 5-year rolling window and robust to skipping the last 5 minutes.
  - Drivers: retail "buy-the-dip" trading and short sellers' risk management near the close.
  - The authors caution that frequent rebalancing may make it unexploitable after costs for many investors.
  - Source: [full text, Notre Dame](https://academicweb.nd.edu/~zda/EOD.pdf)

**Where the volume is**
- [EXCH] Nasdaq says opening-cross activity is about 4% of Nasdaq volume and the close almost 16%. The article is undated and may be stale.
  - Source: [Nasdaq article](https://www.nasdaq.com/articles/automation-and-information-produce-efficient-price-discovery-in-nasdaqs-auction-process)

### Inferences
- **Most information arrives early.** Volume, volatility and spreads are concentrated at the open (WMO, Jain & Joh, McInish & Wood, Heston et al.). Theory says informed and liquidity trading cluster together (Admati & Pfleiderer). The ORB evidence agrees: earlier, shorter ranges perform far better (5m much better than 15m, which is much better than 30/60m).
- **A cutoff is plausible but untested.** Breakouts first triggered late in the morning come as volume and volatility fall toward the midday trough. So an entry cutoff is plausible, but no source tests one directly. The best-documented 5-minute ORB leaves its stop-entry working all day, so its results include late triggers.
- **Do not lean on late-day market momentum.** Gao-style market intraday momentum appears to have faded after 2013 (one transparent replication; others unverified). For single stocks the late-day evidence points the other way: intraday losers bounce in the last half-hour. Holding short breakdowns into 15:30-16:00 therefore faces a documented headwind, though only a few basis points on average.
- **Probable decay.** Patterns from 1980s NYSE studies (Monday effects, the exact shape of the open) come from a market with specialists, fractional ticks and no opening-auction data feeds. The U-shape in volume, volatility and spreads persists in 2001-2005 data (Heston et al.), but older return-timing claims (Harris 1986) should not be assumed to hold today.

### Gaps
- No US-stock study found that directly tests new-entry cutoffs (10:30 / 11:00 / 12:00 ET) or reports ORB expectancy by trigger time. This has to come from the bots' own logs or a custom backtest.
- Not verified: the sample years of WMO 1985 and Jain & Joh 1988, and the specific weekday first-45-minutes pattern attributed to Harris 1986. Only abstracts or catalogue records were reachable before the search budget ran out.
- Practitioner claims that the daily high or low is set in the first hour about two-thirds of the time (543 days from 2004) came from search snippets only (tradingmarkets.com). They are unverified and small-sample.
- No recent (2020-2026) exchange or academic intraday volume curve for US stocks was verified. The Nasdaq 4% / 16% split is undated.

## Q2. Confirmation: entering on a touch (stop order) vs a 1- or 5-minute bar close vs a buffer vs a retest

### Takeaway
I found no rigorous head-to-head comparison of touch, bar-close, buffer and retest entries for US-stock ORBs, and no published false-breakout rates for them. The best-documented profitable ORB variants enter immediately: a stop order at the range extreme, or the open of the next bar. They use tight stops and end-of-day exits, which gives low win rates of about 17-37% and positive skew. Volatility-scaled buffers and time-sampled checks (SPY) raise risk-adjusted returns somewhat but cut total return. Independent replications on index products find the edge roughly disappears after realistic costs.

### Cited Findings
**Touch / stop-order entries (US stocks)**
- [WP, full text read] **Zarattini, Barbon & Aziz (2024)**, SSRN 4729284. Rules:
  - Entry is a stop order exactly at the 5-minute high if the first 5-minute candle closed up, or at the 5-minute low if it closed down. No buffer; a doji means no trade.
  - Stop loss at 10% of the 14-day daily ATR from the fill. Exit at 16:00.
  - Sizing: 1% of capital at risk per trade, 4x leverage cap, $0.0035/share commission, no slippage.
  - Universe filters: price above $5, 14-day average volume of at least 1M shares, 14-day ATR above $0.50.
  - Base case on all filtered stocks (Table 1): total return 29%, IRR 3.2%, Sharpe 0.48, MDD 13%, worst day -0.8%.
  - Per-trade win rates are low. The 25 best stocks on the 5m ORB won 17%-24% of trades; the 25 worst won 10%-15% (Tables 4-5).
  - The "hit ratio" in Tables 1-3 appears to be the share of positive days, since it is also reported for S&P 500 buy-and-hold (54.9%).
  - Source: [full text](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- [PRACT] QuantConnect replication of the stocks-in-play ORB (2024).
  - Setup: top 1,000 liquid US stocks; stop-market entry at the opening-range high or low, placed at 9:35; relative volume above 1; top 20 names.
  - Results: Sharpe 2.396 in 2016 only (benchmark 0.836); 17 of 25 parameter sets beat the benchmark.
  - No commissions or slippage modelled. A commenter reports a 17% win rate.
  - In minute-resolution backtests the protective stop is only placed in the minute after the fill.
  - No results after 2023.
  - Source: [QuantConnect research post](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)

**Immediate entry at the next bar's open, with no breakout required (QQQ)**
- [WP, full text read] **Zarattini & Aziz (first published 10 Apr 2023)**, "Can Day Trading Really Be Profitable? Evidence of Sustainable Long-term Profits from Opening Range Breakout (ORB) Day Trading Strategy vs. Benchmark in the US Stock Market", SSRN 4416622.
  - Rules: QQQ, 1 Jan 2016 to 17 Feb 2023. Enter at the open of the second 5-minute candle in the direction of the first (doji means no trade). Stop at the other extreme of the first candle. Target 10R or end of day.
  - Costs: $0.0005/share commission, and "we assumed no slippage in fills".
  - Results: 1,795 trades (51% long), win rate 24%, average +0.13R per trade, Sharpe 1.12, annual return 31%, total 675% (QQQ buy-and-hold 169%), annualized alpha 33% (p = 0.0025).
  - TQQQ version: 1,485%, Sharpe 1.18, +0.18R per trade.
  - Stop and target heatmap (TQQQ, 1R-10R targets vs ATR-fraction stops): the best average R came from tight stops of 5% of the 14-day ATR held to end of day (9,350% total, 93% alpha). The authors flag this as possibly unrealistic: the stop is about $0.08 wide on TQQQ and slippage is not modelled.
  - Sources: [full text (copy hosted on Wealth-Lab forum)](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf); [SSRN](https://papers.ssrn.com/abstract=4416622)
  - A CXO Advisory summary quotes "33.2% CAGR". That number does not match the paper's own 31% annual return. [SECONDARY] [CXO Advisory](https://www.cxoadvisory.com/technical-trading/day-trading-with-an-opening-range-breakout-strategy)
- [PRACT] **Krueger (MQL5 blog, 25 Sep 2026)**: replication of the same QQQ rules on index CFDs, Jan 2015 to Jun 2026, with spread and slippage charged as a share of initial risk.

  | Market | Gross avg R | Net avg R |
  |---|---|---|
  | NQ | +0.131 (t 2.9) | +0.002 |
  | SPX | +0.119 | -0.081 |
  | Dow | +0.048 | -0.081 |
  | DAX | +0.116 | -0.038 |
  | FTSE | +0.050 | -0.079 |

  - Hit rates 20.1%-23.2%; the 10R target was hit on 2.2%-3.7% of trades.
  - Against a random-direction benchmark, the first candle's direction adds about +0.10 to +0.13R net in NQ, DAX and FTSE (|t| of 2 or more).
  - Market: index CFDs, not US single stocks.
  - Source: [MQL5 blog](https://www.mql5.com/en/blogs/post/776235)
- [PRACT, search snippet only, UNVERIFIED] A QuantInsti article on the classic QQQ ORB reports that removing a single Monday turns its version unprofitable. — [QuantInsti](https://www.quantinsti.com/articles/opening-range-breakout-strategy/)

**Buffers and time-sampled confirmation (SPY)**
- [WP, full text read] **Zarattini, Aziz & Barbon (2025)**, SPY "Noise Area" model.
  - Data: SPY 2007 to early 2024.
  - The breakout must clear a time-of-day-specific band: the 14-day average absolute move from the open to that minute, adjusted for gaps.
  - Signals and stops are checked only at HH:00 and HH:30, "to mitigate the risk of overtrading caused by short-term market fluctuations". In the examples, trades fill at 10:30 although price left the band a few minutes earlier.
  - Base version: Sharpe 0.61, 5,494 trades, trade-level hit ratio 53%.
  - Widening the band with a "Volatility Multiplier" (a volatility-scaled buffer): total return falls as the multiplier rises, while the best Sharpe comes near 1.5x (1.35 to 1.55 in their FAQ).
  - A 90-day lookback instead of 14 days raises Sharpe from 1.35 to 1.50.
  - Costs: $0.0035/share commission plus $0.001/share slippage. The slippage figure comes from more than 1,000 live SPY market orders in April 2024: mean about $0.001, median $0.0005.
  - Out-of-sample decay: Sharpe 1.34 to 0.39 after publication (see Q1, PazSheimy).
  - Source: [full text](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- [PRACT] QuantConnect replications of the Zarattini-Aziz VWAP-cross strategy (QQQ).
  - Adding a 2% deadband around VWAP "significantly improved the very poor performance" but stayed "far from approaching the original paper results".
  - Another replicator added a one-minute wait after the open, citing section 3.5 of the paper (not verified in the paper).
  - Source: [QuantConnect thread](https://www.quantconnect.com/forum/discussion/16706/bear-bull-traders-039-paper-on-quot-the-holy-grail-quot-not-so-fast/)

**Why breaks of levels continue or fail (mechanism evidence, not US-stock ORB)**
- [PEER, abstract only] **Osler (2003)**, "Currency Orders and Exchange Rate Dynamics: An Explanation for the Predictive Success of Technical Analysis", *Journal of Finance* 58(5): 1791-1819.
  - Market: FX; the first data on individual stop-loss and take-profit orders.
  - Take-profit orders cluster at round numbers, which explains trend reversals at support and resistance. Stop-loss orders cluster just beyond round numbers, which explains trend acceleration after a level is crossed.
  - Follow-up NY Fed Staff Report 150: stop-loss "price cascades", with causality not proven.
  - Sources: [RePEc](https://econpapers.repec.org/RePEc:bla:jfinan:v:58:y:2003:i:5:p:1791-1819); [NY Fed SR 150](https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr150.pdf)
- [PEER, abstract only] **Kavajecz & Odders-White (2004)**, "Technical Analysis and Liquidity Provision", *Review of Financial Studies* 17(4): 1043-1071.
  - Support and resistance levels coincide with peaks in limit-order-book depth, and moving-average signals reveal where depth sits on the book. A later Taiwan study reports the same.
  - Sample not verified.
  - Source: [IDEAS/RePEc](https://ideas.repec.org/a/oup/rfinst/v17y2004i4p1043-1071.html)
- [PEER, abstract only] **Brock, Lakonishok & LeBaron (1992)**, "Simple Technical Trading Rules and the Stochastic Properties of Stock Returns", *Journal of Finance* 47(5): 1731-1764.
  - Data: daily DJIA, 1897-1986. Tests moving-average and trading-range-break rules (the paper tests 0% and 1% bands).
  - Buy signals earn more, with lower volatility, than sell signals, which are followed by negative returns. This is inconsistent with random-walk, AR(1), GARCH-M and EGARCH null models.
  - The band-specific numbers were NOT verified. This is daily data; later work (e.g., Sullivan, Timmermann & White 1999, not verified here) questions persistence after data-snooping control.
  - Source: [IDEAS/RePEc](https://ideas.repec.org/a/bla/jfinan/v47y1992i5p1731-64.html)

**Practitioner guidance (weak, no numbers)**
- [PRACT] Close confirmation filters out wick-only breaks but enters later with a wider stop. A stop order becomes a market order on trigger and can fill beyond the level in fast markets. No false-breakout statistics are given.
  - Sources: [Forextester guide](https://forextester.com/blog/opening-range-breakout-trading-strategies/); [TradingView ORB script](https://br.tradingview.com/script/yeyaRAzQ-ORB-Breakout/)
- [PRACT] ORB Setups, a vendor, reports 190,460 ORB trades over "the most recent 30-day period" on 611 symbols.
  - Per-symbol average win rates: 5-min 52.2%, 15-min 52.5%, 30-min 52.9%. The aggregate realized win rate is 35.1%.
  - Entry trigger, stop, target, exit and costs are not defined, and no false-breakout rate is given.
  - Source: [ORB Setups](https://orbsetups.com/research/opening-range-breakout-win-rate/)

### Inferences
- **The best results come from immediate entries, not confirmed ones.** Every published configuration with strong in-sample results enters on the touch or at once (SIP, QQQ). None waits for a bar close beyond the level. These configurations have 17-37% win rates and make their money from a few large end-of-day winners. Confirmation rules that raise the win rate do so by skipping marginal breaks and entering later. That gives up part of the move and, when the stop is anchored to the opposite side of the range, increases risk per share.
- **Buffers trade frequency for quality.** The only systematic buffer test (SPY volatility multiplier) shows the classic trade-off: fewer, higher-quality signals and a better Sharpe at about 1.5x the normal move, but less total return. Expect a similar direction in stocks, though the magnitude is unknown.
- **Order-flow mechanisms cut both ways (FX evidence).** Stop-loss clusters just beyond a level favor entering on the break, because cascades follow. Take-profit and depth clusters at the level (Osler; Kavajecz & Odders-White) explain why many touches reverse. Neither study measures which effect dominates at US-stock opening-range levels.
- **Breakeven win rate for a target-or-stop bracket.** Ignoring costs and end-of-day exits, the breakeven win rate for a target of T R against a 1R stop is 1/(1+T):

  | Target | Breakeven win rate |
  |---|---|
  | 0.38R | 72.5% |
  | 0.99R | 50.3% |
  | 1.25R | 44.4% |
  | 5R | 16.7% |

  This is arithmetic, not a sourced figure. The published ORB win rates sit at the 5R end.
- **The edge is small after costs.** It is about 0.1R per trade gross in the transparent replications, which is about what spread and slippage cost on index products. Any confirmation rule that worsens the average fill by more than a few hundredths of R can erase it.

### Gaps
- No quantitative comparison found of false-breakout rate, win rate or expectancy for touch vs 1-minute close vs 5-minute close vs ATR or percent buffer vs retest/pullback entries in US stocks. Retest/pullback entries had no evidence at all.
- Brock-Lakonishok-LeBaron band results and the Sullivan-Timmermann-White follow-up were not verified (search budget exhausted).
- The VWAP paper's section 3.5 (one-minute wait after the open) was not verified in the original.

## Q3. Volume confirmation at the breakout, and intraday volume-return dynamics

### Takeaway
The only volume filter with direct ORB evidence is relative volume during the opening range ("stocks in play"). Average net PnL per trade is -0.02R below 100% relative volume, +0.08R above 100%, and +0.38R above 30x (in-sample, 2016-2023). I found no evidence on breakout-bar volume spikes. Classic daily studies say high-volume moves continue when information-driven and reverse when liquidity-driven, so volume is most useful alongside a catalyst check.

### Cited Findings
- [WP, full text read] **Zarattini, Barbon & Aziz (2024)**, "stocks in play".
  - Relative volume = first-5-minute volume divided by the average first-5-minute volume over the prior 14 days.
  - Average net PnL per 5m-ORB trade (Figure 4): -0.02R below 100%, 0.08R above 100%, 0.38R above 30x.
  - Requiring at least 100% relative volume and trading the top 20 names lifts total return from 29% to 1,637%, IRR from 3.2% to 41.6%, Sharpe from 0.48 to 2.81 and alpha from 3.3% to 35.8%. The daily hit ratio rises from 41.4% to 48.4%, while MDD barely moves (13% to 12%) and the worst day worsens (-0.8% to -1.61%) (Table 2).
  - The authors note that more than 30x relative volume is rare, which limits trade count.
  - Source: [full text](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- [PEER, abstract only] **Campbell, Grossman & Wang (1993)**, "Trading Volume and Serial Correlation in Stock Returns", *Quarterly Journal of Economics* 108(4): 905-939.
  - For stock indexes and large individual stocks, first-order daily return autocorrelation falls as volume rises: high-volume price moves tend to reverse.
  - Mechanism: risk-averse market makers absorb non-informational selling or buying pressure and are paid for it.
  - Sources: [Harvard DASH](https://dash.harvard.edu/bitstream/1/3128710/2/campbell_trading.pdf); [SSRN](https://papers.ssrn.com/abstract=297335)
- [PEER, abstract only] **Llorente, Michaely, Saar & Wang (2002)**, "Dynamic Volume-Return Relation of Individual Stocks", *Review of Financial Studies* 15(4): 1005-1047 (NBER w8312).
  - Daily NYSE/AMEX stocks (sample years not verified).
  - Returns from risk-sharing (hedging) trades tend to reverse; returns from speculative (informed) trades tend to continue. Cross-stock differences in the volume-autocorrelation relation line up with the amount of informed trading.
  - Source: [NBER](https://www.nber.org/papers/w8312)
- [PEER, abstract only] **Gervais, Kaniel & Mingelgrin (2001)**, "The High-Volume Return Premium", *Journal of Finance* 56(3): 877-919.
  - Stocks with unusually high (low) volume over a day or week tend to rise (fall) over the following month. The authors attribute this to visibility, not to autocorrelation, announcements, risk or liquidity.
  - Daily-to-monthly horizon, not intraday.
  - Sources: [RePEc](https://econpapers.repec.org/RePEc:bla:jfinan:v:56:y:2001:i:3:p:877-919); [Duke page](https://sites.duke.edu/sgervais/?p=64)
- [PEER, abstract only] **Lo, Mamaysky & Wang (2000)**, "Foundations of Technical Analysis", *Journal of Finance* 55(4): 1705-1765.
  - Daily NYSE/AMEX and Nasdaq stocks, 1962-1996. Several chart patterns add incremental information, especially for Nasdaq stocks.
  - The volume discussion is illustrative ("high volume accompanying a positive price trend suggests... more information content"). Volume-conditioned statistics were not verified.
  - Source: [NBER w7613](https://www.nber.org/papers/w7613)
- [PEER, abstract only] **Jiang, Li & Wang (2021)**, "Pervasive underreaction: Evidence from high-frequency data", *Journal of Financial Economics* 141(2): 573-599.
  - Daily returns are split into news-driven and non-news parts using high-frequency data. The market underreacts to firm news, a drift strategy "remains profitable after transaction costs", and the drift is stronger when investors are distracted.
  - Source: [SSRN](https://papers.ssrn.com/abstract=2679614)
- [PEER, abstract only] **Jain & Joh (1988)**: see Q1. The volume-return relation holds contemporaneously and with up to 4-hour lags, and is steeper for positive returns.

### Inferences
- **Measure volume over the opening range, not the breakout bar.** The tested quantity is abnormal volume during the first 5 minutes, compared with the same window on prior days. A volume spike on the breakout bar itself has no ORB-specific evidence in what I found.
- **Volume needs a catalyst to mean continuation.** Daily theory and evidence (Campbell-Grossman-Wang; Llorente et al.) predict continuation when volume is information-driven (firm news, smaller and more information-asymmetric stocks) and reversal when it is liquidity-driven (large caps, index-like names, hedging flows). Jiang-Li-Wang's underreaction to firm news supports the stocks-in-play idea that a catalyst plus abnormal volume should continue. So a volume filter is most defensible combined with a news or catalyst flag, which the bots already collect.
- **Recent backtest only.** The stocks-in-play effect covers only 2016-2023, in-sample. The rival explanations (attention, information, retail flow) have not been separated.

### Gaps
- No study found of breakout-bar volume, e.g., at least 1.5x the average 5-minute volume, on ORB win rate or expectancy.
- No out-of-sample (2024-2026) test of the relative-volume filter was found. The only independent replication covers 2016 and ignores costs.
- Lo-Mamaysky-Wang volume-conditioned results and Blume-Easley-O'Hara (1994) were not verified.

## Q4. VWAP and moving-average filters

### Takeaway
VWAP is better supported as a trailing exit than as an entry filter. In SPY, a VWAP trailing stop doubled the Sharpe and halved drawdown but cut the trade win rate from 53% to 37%. The headline VWAP entry result (QQQ, 671%, Sharpe 2.1) has not been reproduced by independent coders. Intraday moving-average and other technical rules showed no significance after data-snooping control (SPY 5-minute bars, 2002-2003).

### Cited Findings
- [WP, summary page only] **Zarattini & Aziz (2023)**, "Volume Weighted Average Price (VWAP) The Holy Grail for Day Trading Systems", SSRN 4631351.
  - Market: QQQ, 2 Jan 2018 to 28 Sep 2023. Long when price trades above VWAP, short when below.
  - Results: $25,000 grew to $192,656. Total return 671% vs 126% buy-and-hold; MDD 9.4% vs 37%; Sharpe 2.1 vs 0.7; net of commissions (amount not given on the page). The TQQQ version returned 8,242%.
  - Not on the page: bar frequency, exit rule, win rate, trade count.
  - Source: [Concretum summary](https://concretumgroup.com/volume-weighted-average-price-vwap-the-holy-grail-for-day-trading-systems/)
- [PRACT] Independent QuantConnect replications of the VWAP strategy.
  - Comments: "pretty sensitive to the minimum filter and gets eaten alive by covid". A 2% deadband improved "very poor performance". With realistic spreads it "looks a lot less exciting than the headline numbers". No figures appear in the text; posts date from about Feb 2024 to Jun 2026.
  - Source: [QuantConnect thread](https://www.quantconnect.com/forum/discussion/16706/bear-bull-traders-039-paper-on-quot-the-holy-grail-quot-not-so-fast/)
- [WP, full text read] **Zarattini, Aziz & Barbon (2025)**, SPY 2007 to early 2024. The trailing stop was changed from the opposite band to max(VWAP, current band) for longs and min(VWAP, current band) for shorts (Tables 2 and 4).

  | Metric | Opposite-band stop | VWAP trailing stop |
  |---|---|---|
  | Sharpe | 0.61 | 1.24 |
  | IRR | 6.2% | 9.7% |
  | Volatility | 10.9% | 7.7% |
  | MDD | 21% | 12% |
  | Skewness | -1.24 | +1.29 |
  | Worst day | -10.3% | -4.8% |
  | Daily hit ratio | 54% | 43% |
  | Trade-level hit ratio | 53% | 37% |
  | Trades | 5,494 | 7,668 |

  - The paper notes VWAP "is computed only using market hours data".
  - Out of sample after publication, the full model's Sharpe fell to 0.39 (PazSheimy replication, Q1).
  - Source: [full text](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- [PEER, abstract only] **Marshall, Cahan & Cahan (2008)**, "Does intraday technical analysis in the U.S. equity market have value?", *Journal of Empirical Finance* 15(2): 199-210.
  - Data: 5-minute SPDR (SPY), Jan 2002 to Dec 2003. 7,846 rules from five families, including moving-average rules, tested with bootstrap methods.
  - None is significant after controlling for data snooping. Before that control, 42 were significant at 1% and 163 at 5%. Costs were excluded, which would only worsen results.
  - Source: [IDEAS/RePEc](https://ideas.repec.org/a/eee/empfin/v15y2008i2p199-210.html)
- [SECONDARY] Schulmeister (SSRN 2007 / *Review of Financial Economics* 2009), as summarized by Zarattini et al. (2024): technical models on 30-minute S&P 500 data (index 1960-2000, futures 1983-2000) were more profitable than daily models. Not verified in the original.
  - Source: [Zarattini et al. 2024 literature review](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)

### Inferences
- **VWAP as a trailing exit: moderate support, with a cost to win rate.** The evidence is moderate but limited to one index ETF and in-sample. The mechanism is that the stop tightens as VWAP catches up with price, which cuts give-back and large losses but stops out more trades. It is the opposite of a win-rate booster.
- **VWAP as an entry filter: weak support.** The original QQQ result has not been reproduced independently, and replicators needed deadbands. For a short-only ORB bot, a "below the stock's own VWAP" condition will usually already hold after a break of the range low, so its marginal filtering effect is probably small. This is an inference, not tested.
- **Anchor VWAP at the regular-session open.** The literature computes VWAP over regular hours only. A VWAP anchored earlier, including pre-market or overnight bars, is a different signal from the one tested.
- **EMA and other intraday filters: evidence against.** On SPY 5-minute bars, thousands of such rules did not survive data-snooping control. Each extra filter adds parameters and overfitting risk.

### Gaps
- No empirical study found of stock-level VWAP or EMA filters for ORB entries in individual US stocks.
- No primary study verified on whether institutional VWAP execution creates intraday support or resistance ("magnet") effects at VWAP. A search result cited a 2007 Bank of America survey estimating VWAP orders at about 50% of institutional trading, second-hand and unverified.

## Q5. Opening-range width relative to the stock's ATR

### Takeaway
I found no study, academic or rigorous practitioner, that measures ORB win rate or R-multiples by opening-range width relative to ATR in US stocks. The profitable published designs sidestep the question by setting the stop as a fraction of the daily ATR (5-10% of the 14-day ATR) rather than at the far side of the range. Futures evidence says ORB returns rise with volatility, so filtering out wide-range days is not automatically good.

### Cited Findings
- [WP, abstract only] **Lundström (first version 17 Jun 2013, revised 3 Mar 2017)**, "Day trading returns across volatility states", Umeå Economic Studies 861.
  - Market: ORB on crude oil and S&P 500 futures. ORB profitability varies with volatility: the gap between the highest and lowest volatility states is about 200 bp per day for crude oil and about 150 bp per day for the S&P 500.
  - Not US single stocks.
  - Sources: [IDEAS/RePEc](https://ideas.repec.org/p/hhs/umnees/0861.html); [SWoPEc abstract](https://swopec.hhs.se/umnees/abs/umnees0861.htm)
- [WP, full text read] **Zarattini & Aziz (2023)**, QQQ/TQQQ.
  - Moving the stop from the opposite extreme of the opening candle (risk = range width) to a fraction of the 14-day ATR gave the best average R at a 5% ATR stop held to end of day.
  - The authors warn this tight stop ($0.08 on TQQQ) would see slippage at size.
  - Source: [full text](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- [WP, full text read] **Zarattini, Barbon & Aziz (2024)**: the stop is 10% of the 14-day ATR from the fill, independent of range width. The universe requires a 14-day ATR above $0.50.
  - Source: [full text](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- [WP, full text read] **Zarattini, Aziz & Barbon (2025)**, SPY.
  - The "noise area" is in effect a normal-range estimate for each time of day: the average absolute move from the open over the last 14 days.
  - Breakouts must exceed it. Making it 1.5x wider improved Sharpe but cut total return.
  - Source: [full text](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- [PRACT, search snippet only] TradingView ORB scripts.
  - One uses a minimum range width of 0.35% of price, on the untested premise that narrow ranges produce more false breakouts.
  - Another expresses range width in ATR(14) multiples and percentiles.
  - Source: [TradingView script](https://in.tradingview.com/script/8vjWAdLN-Opening-Range-Breakout/)
- [PRACT] ORB Setups (vendor) teases that "tight ranges won most often" but gives no analysis. Its SPY 90-day count shows wide ranges on 51 of 78 days.
  - Source: [ORB Setups](https://orbsetups.com/research/opening-range-breakout-win-rate/)

### Inferences
- **Range width drives risk when the stop is at the other side of the range.** Risk per share then equals the range width plus any extension past the level. Wide ranges mean tiny positions and distant R-multiple targets; narrow ranges mean stops inside normal noise. ATR-based stops (the published designs) decouple stop distance from range width, which may be why the literature does not study width.
- **Wide ranges are not obviously bad.** Higher-volatility states raise ORB returns in futures (Lundström). A rule of "skip wide ranges" is therefore not evidence-based. A range that already spans most of the stock's typical daily range may leave little room to run; that is untested logic.

### Gaps
- No quantitative evidence on win rate, average R or expectancy by range width / ATR bucket for US stocks. A test would bucket, e.g., below 0.25, 0.25-0.5, 0.5-1.0 and above 1.0 times the daily ATR14, out of sample and after costs.
- Lundström's method, data years and numbers beyond the abstract were not verified. Crabel's (1990) narrow-range ("NR4/NR7") claims are book-only and unverified.

## Q6. Opening auction and first-minutes dynamics: should entries avoid the first N minutes?

### Takeaway
Price discovery is concentrated in the 9:30 auctions. Spreads and volatility are highest in the first minutes and settle after a "highly fluctuating opening period" whose length varies by stock. Attention-driven retail buying inflates the opening prices of high-attention stocks, and those gains reverse intraday. Yet the ORB evidence favors the earliest breakout (a 5-minute range over 15/30/60). The evidence supports skipping the auction print and the first few minutes for execution-cost reasons. It does not support waiting 15 minutes or more for signal quality.

### Cited Findings
- [EXCH] **Nasdaq Opening Cross**: imbalance information (NOII) is published from 9:25 ET and the cross runs at 9:30 ET.
  - Since a 2021 change: from 9:25 to 9:28, early imbalance information is published and new MOO/LOO orders are accepted, but modifications and cancellations are not. From 9:28 to 9:29:30, full imbalance information is published, new MOO orders are rejected and late LOO orders are accepted.
  - Sources: [Nasdaq Trader crosses page](https://www.nasdaqtrader.com/trader.aspx?id=openclose); [2021 opening-cross process PDF](https://m.nasdaqtrader.com/content/newsalerts/2021/eta/OpeningCrossProcess.pdf)
- [EXCH, via search-result extract; page not opened] **NYSE opening auction**.
  - Imbalance publication starts at 8:00 with per-second updates.
  - Orders can be entered and cancelled until the Designated Market Maker (DMM) opens the security, "even if... after 9:30".
  - The DMM can open algorithmically within 10% of the reference price; outside that, the open is manual.
  - So some NYSE stocks open after 9:30.
  - Sources: [NYSE auctions page](https://www.nyse.com/trade/auctions); [NYSE opening process fact sheet](https://www.nyse.com/publicdocs/nyse/NYSE_Auctions_Opening_Process_Fact_Sheet.pdf)
- [PEER, abstract only] **McInish & Wood (1992)**: spreads follow a reverse J over the day, widest at the open (see Q1). — [Memphis repository](https://digitalcommons.memphis.edu/facpubs/11507)
- [WP, abstract only] **Krause, Fiegen & Guhr (2018)**, "Emergence of stylized facts during the opening of stock markets", arXiv 1812.07369.
  - Market: many Nasdaq stocks.
  - Spreads follow a slow power-law decline over the whole day, which "emerges robustly after a highly fluctuating opening period" whose length varies a lot from stock to stock. Large-tick stocks reach a one-tick spread shortly after the open.
  - No minute count was given in the abstract.
  - Source: [arXiv](https://arxiv.org/abs/1812.07369)
- [PEER, full text read] **Heston, Korajczyk & Sadka (2010)**: return patterns are strongest in the first and last half-hours. Short-horizon reversals come from liquidity imbalances lasting under an hour. Timing trades can save about the effective spread (NYSE 2001-2005).
  - Source: [arXiv full text](https://arxiv.org/pdf/1005.3535.pdf)
- [PEER, abstract only] **Berkman, Koch, Tuttle & Zhang (2012)**, "Paying Attention: Overnight Returns and the Hidden Cost of Buying at the Open", *JFQA* 47(4): 715-741.
  - Data: 1996-2008. Mean overnight return +10 bp/day, followed by a -7 bp trading-day reversal.
  - The pattern comes from opening prices that are high relative to intraday prices, attributed to attention-driven retail buying at the open.
  - For high-attention stocks, the implicit cost of buying near the open often exceeds the effective half spread.
  - Sources: [KU ScholarWorks PDF](https://kuscholarworks.ku.edu/bitstream/1808/10965/1/Koch_Paying%20Attention.pdf); [RePEc](https://econpapers.repec.org/RePEc:cup:jfinqa:v:47:y:2012:i:04:p:715-741_00)
- [WP, full text read] **Baltussen, Da & Soebhag (2026)**: in 1993-2024 data they confirm the "retail-attention-induced opening price pressure effect" and that retail investors trade extrapolatively at the open. They contrast this with "buy-the-dip" trading at the close.
  - Source: [full text](https://academicweb.nd.edu/~zda/EOD.pdf)
- [WP, full text read] **Zarattini, Barbon & Aziz (2024)**: the 5-minute range, which triggers from 9:35, beats ranges ending at 9:45, 10:00 and 10:30 (Table 3; see Q1). Measured live slippage from the SPY paper (mean about $0.001/share for SPY market orders) is for the most liquid ETF and says nothing about single stocks at 9:35.
  - Sources: [SIP full text](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [SPY full text](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- [PEER, catalogue record only] **Sturm (2021)**, "The Influence of Daily Price Extremes on Short-Term Stock Returns", *Journal of Behavioral Finance* 22(3): 254-264.
  - Days that open outside the previous day's high-low range show excess momentum returns; this is stronger after two-day closures with opens below the prior low.
  - Sample and magnitudes not available.
  - Source: [IDEAS/RePEc](https://ideas.repec.org/a/taf/hbhfxx/v22y2021i3p254-264.html)

### Inferences
- **Signal value and cost peak together at the open.** The first minutes carry the most price discovery and the highest costs: wide spreads, auction prints, attention-driven price pressure. The literature shows the earliest-range ORB earns the most gross, but it was backtested without slippage for single stocks.
- **Skip the open itself, not the first 15 minutes.** The practical choice is to skip the opening print and the first 1-5 minutes, or use limit or stop-limit orders with a slippage cap, rather than wait 15+ minutes. Waiting 15+ minutes gave much weaker results in the only stock-level comparison.
- **Late NYSE opens.** DMM-managed opens can come after 9:30, so an opening range for such stocks should start at the stock's first regular-session trade, not at 9:30 by the clock (inference from the NYSE rule).
- **Opening pressure in attention stocks.** It pushes opening prices up and then reverses during the day (Berkman et al.; Baltussen et al.). That is a headwind for long breakouts in gap-up attention stocks and a tailwind for shorts once that pressure fades. This is an inference; neither paper tests ORB entries.

### Gaps
- No study found that quantifies the optimal number of minutes to wait before ORB entries in individual US stocks, or slippage by minute after the open for mid-cap "in play" names.
- Opening-noise evidence (Amihud & Mendelson 1987, JF 42(3): 533-553; Stoll & Whaley 1990, RFS) on open-to-open versus close-to-close variance was not verified; only the bibliographic record of Amihud & Mendelson was found.

## Implications for the ORB bots

What the bots do today (from the 'Strategy at a glance' table in bot_strategies.md, which reflects the 2026-11-24 to 11-30 runs):
- All three bots are short-only (longs off since 11-23) and share identical code.
- 15-minute opening range: the 9:30, 9:35 and 9:40 IEX 5-minute bars.
- Entry: a market order when the last 5-minute close is below the range low. No buffer, no fresh-break check, no width, volume, stock-VWAP or EMA filter.
- Entry window 09:45-11:30. One entry per symbol per day.
- SPY gate: shorts are vetoed when SPY's last 5-minute close is at or above a VWAP anchored at UTC midnight, which includes pre-market bars; band 0%.
- Scanner at 09:00: Alpaca most-actives plus movers, ranked on reference-session range and move, at most 6 names.
- Exits by bot:
  - bot b: trailing stop at max(2 x ATR14 on 5-min bars, 2% of entry), no range stop, no target.
  - bot c: bracket with the stop at the range high and a target of min(1.25R, 2 x ATR14 on 5-min bars), 0.38-0.99R observed.
  - bot f: bracket with the stop at the range high and a 5R target.
- Flatten at 15:50. $50 risk per trade. ATR14 is computed on 5-minute bars that include pre-market early in the day.
- Only 27 post-migration trades so far.

### Takeaway
The best-supported change is to add a same-day "in play" filter (opening-range relative volume) and re-rank candidates at the open. Next, A/B test a 5-minute range against the current 15 minutes, first-candle direction alignment, a fresh-break or maximum-extension rule, and closing shorts by 15:30. In the ORB literature, raising the win rate and raising expectancy pull against each other: the best-documented setups win only 17-37% of trades, and published edges shrink sharply out of sample and after costs.

### Cited Findings (ranked, testable changes; strongest evidence first)
1. **Add an opening-range relative-volume ("in play") filter and rank names by it at 9:35-9:45.**
   - Change: today's first-5-minute (or first-15-minute) volume divided by the 14-day average for the same window. Require at least 1.0 (100%) and trade the highest-ranked names.
   - Evidence: moderate. One large US-stock backtest (2016-2023, about 7,000 stocks) found -0.02R per trade below 100% vs +0.08R above, and Sharpe 0.48 to 2.81 for the top 20 ([Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)). It is in-sample, by the strategy's authors, with commission only. The independent replication covers only 2016 and ignores costs ([QuantConnect](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)).
   - Expected effect: win rate up modestly (daily hit ratio 41.4% to 48.4% in the paper; per-trade win rate not reported). Average loss per trade unchanged, since the stop logic is the same, but fewer losing trades in names with no news. Expectancy up by roughly 0.1R per trade.
   - Trade-offs: fewer trades. The bots' 09:00 scanner ranks on the prior session, so some days will have no qualifying name. The bots read `feed=iex` bars, a single venue, so relative volume should be checked against consolidated volume before relying on it (not tested here). Combining with the news module fits Jiang-Li-Wang's evidence of underreaction to firm news ([JFE 2021](https://papers.ssrn.com/abstract=2679614)).
2. **Close shorts before the last half-hour (test a 15:25-15:30 flatten against the current 15:50).**
   - Evidence: strong for the pattern, weak for its size in the bots' setting. Across all US stocks from 1993 to 2024, intraday losers rise in the last 30 minutes: the bottom decile gains +4.8 bp per day, with long-short t-stats above 10. The effect persists across rolling windows and is driven by retail buy-the-dip trading and short covering ([Baltussen, Da & Soebhag 2026](https://academicweb.nd.edu/~zda/EOD.pdf)).
   - Expected effect: small but slightly positive expectancy for shorts still open at 15:30. Win rate up slightly for trades in profit at 15:30. Average loss slightly lower.
   - Trade-offs: gives up late continuation on strong trend days. The average effect is a few basis points, so measure it in R before adopting. (Exit design is covered in more depth in exits_and_stops.md.)
3. **Test a 5-minute range (9:30-9:35) against the current 15-minute range.**
   - Evidence: moderate. With the same relative-volume filter, 5-minute Sharpe was 2.81 vs 1.43 for 15-minute, with daily hit ratio 48.4% vs 44.7% and total return 1,637% vs 272% ([Zarattini et al. 2024, Table 3](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)). A futures study reports the same direction (Tsai et al. 2019 on index futures, as summarized in [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); not checked in the original).
   - Expected effect: more of the trend-day move captured. Expectancy up if the result transfers. Win rate roughly unchanged to slightly higher.
   - Average loss: with a stop at the far side of the range (bots c and f), a narrower 5-minute range gives a tighter stop and larger share count for the same $50. Each loss stays about $50, but slippage becomes a bigger fraction of R.
   - Trade-offs: highest spreads and noise in the first minutes ([McInish & Wood 1992](https://digitalcommons.memphis.edu/facpubs/11507); [Krause et al. 2018](https://arxiv.org/abs/1812.07369)). The bots poll every 5 minutes with market orders, so a resting stop-limit order or faster polling would be needed to act on a 9:35 break.
4. **Re-anchor the SPY VWAP gate to the 9:30 regular-session open. For bot b, test a VWAP-aware trailing stop.**
   - Evidence: moderate for a VWAP trailing exit on SPY. Sharpe went from 0.61 to 1.24, MDD from 21% to 12% and worst day from -10.3% to -4.8%, but the trade win rate fell from 53% to 37% ([Zarattini et al. 2025](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)). This is in-sample on one ETF, and the full model decayed to Sharpe 0.39 out of sample ([PazSheimy](https://github.com/PazSheimy/spy-intraday-momentum-oos)).
   - The anchor fix is definitional: the tested signal uses "market hours data" only.
   - Expected effect: the anchor fix changes which days pass the gate, with unknown effect on win rate. A VWAP trail for bot b lowers average loss and give-back but also lowers the win rate.
   - Trade-offs: more stop-outs. Evidence on VWAP as an entry filter is weak; replications of the QQQ VWAP paper fell far short ([QuantConnect thread](https://www.quantconnect.com/forum/discussion/16706/bear-bull-traders-039-paper-on-quot-the-holy-grail-quot-not-so-fast/)).
5. **Align direction with the opening candle: short only if the first 5-minute bar (or the 15-minute range) closed below its open; skip dojis.**
   - Evidence: weak to moderate. This rule is built into all three Zarattini ORB designs ([QQQ 2023](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf); [stocks 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)), but was never tested in isolation there. Against a random-direction benchmark on index CFDs, it adds about +0.10 to +0.13R net ([Krueger 2026](https://www.mql5.com/en/blogs/post/776235)).
   - Expected effect: fewer trades, slightly higher win rate and expectancy.
   - Trade-offs: misses reversal days where a green opening candle later breaks down.
6. **Add a fresh-break / maximum-extension rule to the 5-minute-close trigger.**
   - Change: enter only if the previous bar closed inside the range, and only if the signal price is within, say, 0.25 x daily ATR of the range low. Otherwise skip.
   - Evidence: weak, from arithmetic only. No external test exists (Q2 Gaps).
   - Rationale: the current trigger accepts any close below the range low until 11:30, including stale breaks far below the level, possibly after an SPY-gate veto has lifted. With the stop at the range high, risk per share then grows and bot c's ATR-capped target shrinks to 0.38-0.99R. That needs a 50-72% win rate just to break even before costs (breakeven = 1/(1+T)).
   - Expected effect: fewer late, poor-R entries; the R multiple of winners goes up. Average dollar loss is unchanged because risk is fixed at $50.
   - Trade-offs: skips some continuation trades.
7. **A/B test the confirmation variants against the current 5-minute close.**
   - Variants: (a) touch, a stop-limit order at the range low minus one tick with a slippage cap, as in the best-documented study; (b) a volatility-scaled buffer of 0.1-0.25 x daily ATR, or a time-of-day "noise band" as in the SPY paper; (c) checks only at :00 and :30.
   - Evidence: weak to moderate. In SPY, a 1.5x band raised Sharpe (1.35 to 1.55) but cut total return ([Zarattini et al. 2025](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)). A deadband helped a VWAP-cross replication ([QuantConnect](https://www.quantconnect.com/forum/discussion/16706/bear-bull-traders-039-paper-on-quot-the-holy-grail-quot-not-so-fast/)). There are no stock-level false-breakout statistics.
   - Expected effect: a buffer raises win rate and lowers trade count and captured move. A touch entry does the opposite: better entry price, lower win rate.
   - Trade-offs: per Q2, the edge is about 0.1R, so a confirmation rule that costs more than a few hundredths of R in entry price can erase it.
8. **Test an earlier entry cutoff (10:30 and 11:00 against the current 11:30).** Log expectancy by entry-time bucket first.
   - Evidence: weak and indirect. Volume and volatility follow a U-shape ([WMO 1985](https://digitalcommons.memphis.edu/facpubs/11516); [Jain & Joh 1988](https://www.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/dependence-between-hourly-prices-and-trading-volume/C305DB5BFB5F2B2D803BB94449AF8B47)), and longer, later ranges perform worse. No direct cutoff test exists.
   - Expected effect: fewer trades; likely a higher average R if late triggers are weaker. Unknown effect on win rate.
9. **Log range width as a multiple of the daily ATR14 and only then consider a width filter.**
   - Evidence: none direct (Q5). In futures, higher-volatility states raise ORB returns ([Lundström 2017](https://ideas.repec.org/p/hhs/umnees/0861.html)), which argues against blindly skipping wide ranges.
   - Related fix: use the daily 14-day ATR rather than the current 5-minute ATR (which mixes in pre-market bars early in the day) for any ATR-scaled buffer, stop or target. That matches the tested definitions.
10. **Do not add EMA, RSI or candle-pattern filters without out-of-sample proof.**
    - Evidence: negative. 7,846 intraday rules on SPY 5-minute bars showed no significance after data-snooping control ([Marshall et al. 2008](https://ideas.repec.org/a/eee/empfin/v15y2008i2p199-210.html)).
    - Expected effect of adding them: fewer trades and a high overfitting risk on the bots' small sample.
11. **Low priority: breakout-bar volume confirmation.**
    - Evidence: ambiguous. High-volume moves reverse in large and liquidity-driven names and continue in information-driven ones ([Campbell et al. 1993](https://dash.harvard.edu/bitstream/1/3128710/2/campbell_trading.pdf); [Llorente et al. 2002](https://www.nber.org/papers/w8312)). No ORB-specific test exists.
    - If tested, condition it on a news catalyst.

### Inferences
- **Win rate and expectancy conflict.** The published ORB configurations with the best risk-adjusted results have low win rates:

  | Source | Win rate |
  |---|---|
  | QQQ 5-minute ORB | 24% |
  | Best stocks, stocks-in-play ORB | 17-24% |
  | SPY with VWAP trail (per trade) | 37% |
  | Index-CFD replication | 20-23% |

  Changes that raise the win rate (wider stops, nearer targets, confirmation buffers) generally lower the payoff per winner. Only expectancy net of costs decides whether they help.
- **Bot c needs a very high win rate.** Its realized 0.38-0.99R targets against a range-high stop need a 50-72% win rate before costs. That is far above any published ORB win rate, so its design should be checked first against the breakeven arithmetic.
- **Expect smaller effects live.** Most effect sizes above come from in-sample backtests by the strategy authors. The transparent independent checks show decay or zero net edge: the SPY model's Sharpe fell from 1.34 to 0.39 out of sample, and the QQQ-style ORB on index CFDs is about 0R net.
- **Test one change at a time against the current rules, and plan for long tests.** With the 27 post-migration trades, one standard error on a win rate near 50% is about +/-9.6 percentage points (sqrt(0.25/27)). Detecting a 10-point change (45% vs 55%) with 80% power at 5% significance needs about 390 trades per arm. These figures are arithmetic, not sourced. Log entry time, range width / daily ATR, relative volume, signal-to-fill slippage and maximum favorable / adverse excursion for every trade.

### Gaps
- No source covered short-only ORB on US stocks specifically. The published results are long-short.
- Whether IEX-only volume can stand in for consolidated relative volume, and how much slippage the bots' market orders pay at 9:45-11:30, are untested here (see execution_costs_alpaca.md).
- An out-of-sample (2024-2026) check of the stocks-in-play ORB after realistic slippage was not found. Every ranking above should be treated as a hypothesis to test in paper trading, not a proven improvement.
