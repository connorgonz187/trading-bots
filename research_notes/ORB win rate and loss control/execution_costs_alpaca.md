# Execution quality, trading costs and market-data distortions for the Alpaca ORB bots (paper vs live)

Scope: hidden costs and data distortions that can make Alpaca paper results look better than live results for an opening-range-breakout (ORB) day-trading bot on US stocks, and evidence-backed ways to reduce them. Research date: 2026-11-30.

Evidence labels:
- **[PRIMARY]**: regulator, exchange or broker documentation, a regulatory filing, or a paper read directly.
- **[OWN CALC]**: my own aggregation of a primary data file, with the method stated.
- **[SEARCH-EXTRACT]**: a figure seen only in a search-engine extract of the named page, not in the page itself (treat as unverified).
- **[WEAK]**: blog, forum, vendor or guru material.

Process note: the session's web-search budget ran out partway through. Items that could not be confirmed are listed under Gaps rather than reported as facts.

## 1. Alpaca market data: the free IEX-only feed vs full SIP, and how it distorts ORB inputs

### Takeaway
On Alpaca's free Basic plan, the real-time stock feed comes only from IEX. IEX's overall share of US equity volume was about 3.4–4.3% from late 2025 to Q3 2026. So opening-range highs/lows, volume, relative volume (RVOL), ATR and VWAP computed in real time from that feed are built from a few percent of all prints. Bars are stamped at the start of the interval, and Alpaca's bar "open" is the first eligible trade (on IEX, the first IEX trade), not the primary-exchange opening auction. Full SIP data is free on the Basic plan once it is at least 15 minutes old. That lets the bots compute everything except the last 15 minutes from consolidated data at no cost.

### Cited Findings
- **Plan contents.** The Basic (free) plan's real-time equities data covers "only the IEX exchange". Algo Trader Plus costs $99/month and adds full SIP coverage (CTA + UTP, "100% of market volume"). Basic historical data excludes the "latest 15 minutes". Basic allows a websocket limit of 30 equity symbols and 200 historical API calls/min (Algo Trader Plus: unlimited symbols, 10,000 calls/min) [PRIMARY] — [Alpaca: About Market Data API](https://docs.alpaca.markets/docs/about-market-data-api)
- **SIP on the free plan.** "For historical queries, the `end` parameter must be at least 15 minutes old to query SIP data without a subscription." The default `feed` is the best one the subscription allows, which is `iex` without a subscription [PRIMARY] — [Alpaca Market Data FAQ](https://docs.alpaca.markets/docs/market-data-faq)
- **How Alpaca builds bars** [PRIMARY] — [Alpaca Market Data FAQ](https://docs.alpaca.markets/docs/market-data-faq)
  - "Minute and daily bars are aggregated from trades."
  - Trade timestamps are truncated to the minute.
  - Trade conditions decide which fields a trade updates: some codes (e.g. `M`, `Q`) update nothing, and odd-lot (`I`) and cash-sale (`C`) trades update volume only.
  - "The timestamp of the bar is the left side of the interval."
  - A bar "is only emitted if none of its fields (open, high, low, close, volume) are 0", so minutes or intervals with no eligible IEX trade produce no IEX bar.
- **IEX vs SIP, worked example (AAPL, 2023-09-29).** IEX had 12,630 eligible trades vs more than 535,000 across all exchanges. IEX volume was 923,134 shares vs 51,861,083 on SIP, i.e. about 1.8% [PRIMARY] — [Alpaca Market Data FAQ](https://docs.alpaca.markets/docs/market-data-faq)
- **Open price.** Alpaca staff (Dan_Whitnable_Alpaca, 2024-05-17): Alpaca "simply takes the first trade of the day" as the open. This is often, but not guaranteed to be, the exchange opening print, and odd lots are excluded. On the free plan, bars ending within the most recent 15 minutes are "based only upon trades executed on the IEX exchange" [PRIMARY: staff forum post] — [Alpaca forum](https://forum.alpaca.markets/t/open-close-daily-bar-prices-vs-open-close-auction-prices-on-primary-exchange/14227)
- **`/bars/latest` feed.** Alpaca staff (2025-08-19): `/bars/latest` defaults to SIP only with Algo Trader Plus and otherwise returns "the latest bar from the IEX exchange". Staff advise always specifying `feed`, or using `feed=delayed_sip` without a subscription [PRIMARY: staff forum post] — [Alpaca forum](https://forum.alpaca.markets/t/latest-bar-api-not-returning-most-recent-bar/17672)
- **Streaming bars.** Feeds are `sip`, `iex`, `delayed_sip` (15-minute delayed), `boats` and `overnight`. "Minute bars are emitted right after each minute mark." If a late trade arrives after the mark, an `updatedBars` message is sent after the next half-minute mark and may change the prior bar's close and volume [PRIMARY] — [Alpaca: Real-time stock pricing data](https://docs.alpaca.markets/docs/real-time-stock-pricing-data)
- **IEX share of US volume (IEX's own figures).** Record months of 3.4% (Nov 2025) and 3.6% (Dec 2025); at that time IEX said it was "6% of U.S. exchange market share, excluding off exchange trading" [PRIMARY: press interview] — [Markets Media, 2025-12-30](https://www.marketsmedia.com/outlook-2026-bryan-harkins-iex-group/). In Q2 2026, about "4% of overall U.S. equity trading volume" and "nearly 8% of exchange-traded volume" [PRIMARY: press article] — [Markets Media, 2026-09-18](https://www.marketsmedia.com/iex-launches-revenue-share-for-data-vendors/)
- **IEX share, unverified figures.** H1 2025: 2.6% overall. Q3 2026: 4.3% overall, 5.3% intraday-only, 8.6% exchange-only and 13.5% intraday S&P 500 exchange share [SEARCH-EXTRACT, IEX self-reported] — [IEX news](https://iex.io/news)
- **How IEX defines market share.** "Market Share = Single-counted Matched Volume divided by total market volume", measured against 4:00am–8:00pm activity [PRIMARY] — [IEX stats](https://iextrading.com/stats/)
- **IEX quote presence and size.** IEX reports being "Top 2" in quote presence among 18 US equity exchanges for Russell 3000 symbols, with $40.7B average daily traded volume in Q3 2026 [PRIMARY, self-reported] — [IEX](https://www.iex.io/)
- **Off-exchange volume.** Off-exchange trading exceeded 50% of US equity volume in Q4 2024 (SIFMA data cited by Markets Media) [SEARCH-EXTRACT] — [Markets Media](https://www.marketsmedia.com/?p=159558)
- **Paper accounts.** Paper users are "only entitled to receive and make use of IEX market data", while paper orders are matched "against the best available current market price (NBBO)" [PRIMARY] — [Alpaca: Paper trading](https://docs.alpaca.markets/docs/paper-trading)

### Inferences
- **OR levels sit inside the true range.** An IEX bar sees a subset of trades, so its high is at or below the consolidated (SIP) high and its low at or above the SIP low. For the short-only bots this means:
  - (a) The entry trigger ("5-min IEX close < IEX OR low") can fire while price is still above the true SIP OR low.
  - (b) A stop at the IEX OR high can sit below the true SIP high. Alpaca elects stops on consolidated prints (Section 3), so a SIP print at the true high can stop the trade out.
  - Both effects push toward more false breakouts and more premature stop-outs than a SIP-based backtest would show. The size is not measured; see Gaps.
- **RVOL depends on a stable IEX share.** IEX-based RVOL is a ratio and is roughly unbiased only if IEX's share of each stock's volume is stable. IEX's overall share rose from about 2.6% (H1 2025, unverified) to about 4% (Q2 2026). Long IEX-based look-backs are therefore biased upward, and absolute volume thresholds applied to IEX volume are about 25–30x stricter than the same number applied to consolidated volume.
- **Bars, ATR and VWAP.** IEX bars go missing when no eligible IEX trade occurs (the bar is not emitted), which is common in pre-market and in thinner names. ATR and VWAP built from IEX 5-min bars that include pre-market data are therefore computed from sparse, unrepresentative prints.
- **Paper "slippage" partly measures the feed.** The paper engine fills against the SIP NBBO (Section 2) while the bots see IEX prices. Part of the gap between "signal price" and fill in paper is a data artifact, not an execution cost.
- **Free fix for most inputs.** Everything older than 15 minutes (prior-day data, 14-day ATR/volume baselines, pre-market statistics, and the 09:30–09:45 OR itself from 10:00 ET onward) can be pulled as SIP on the free plan. Only the last 15 minutes must come from IEX or a paid SIP feed.

### Gaps
- I found no study that quantifies the IEX-vs-SIP difference in minute or 5-minute OHLC, or in OR highs/lows, for US stocks. It can be measured directly with Alpaca's free historical SIP and IEX bars (see Implications).
- IEX's overall share for calendar 2024 was not verified. IEX said its "displayed" share grew "over 2.5x" by August 2024 and "4x since the summer of 2024", but those figures are not overall share.
- Exact real-time latency of the websocket vs REST paths is not documented beyond "emitted right after each minute mark".

## 2. Alpaca paper trading: how fills are simulated, and known gaps vs live

### Takeaway
The paper engine fills an order once it is marketable against the latest SIP NBBO quote, not the last trade. It does not check quote size and randomly partial-fills 10% of eligible orders. Alpaca states it does not model market impact, latency slippage, queue position, price improvement or regulatory fees. Borrow fees are listed as "Coming Soon", and staff confirm it ignores volatility and liquidity. So a triggered stop or market order fills at the touch regardless of size or speed. The live data in Section 5 show that this is pessimistic for plain market orders and optimistic for stop orders.

### Cited Findings
- **Fill logic.** "the system simulates the order filling based on the real-time quotes"; orders are "matched against the best available current market price (NBBO)"; "Orders are filled only when they become marketable". A buy limit fills only when its limit is at or above the best ask, and a sell limit only when its limit is at or below the best bid [PRIMARY] — [Alpaca: Paper trading](https://docs.alpaca.markets/docs/paper-trading)
- **Size and partial fills.** "Your order quantity is not checked against the NBBO quantities." "When orders are eligible to be filled, they will receive partial fills for a random size 10% of the time." [PRIMARY] — [Alpaca: Paper trading](https://docs.alpaca.markets/docs/paper-trading)
- **What paper does not simulate.** Market impact; information leakage; "Price slippage due to latency"; "Order queue position (for non-marketable limit orders)"; "Price improvement received"; regulatory fees; dividends. Paper borrow fees are "Coming Soon", and "performance may differ" [PRIMARY] — [Alpaca: Paper trading](https://docs.alpaca.markets/docs/paper-trading)
- **Staff confirmation (Dan_Whitnable_Alpaca, 2025-12-09).** "SIP quotes are used to determine fills" (buys checked against the ask). "The paper trading simulation does not take into consideration volatility or liquidity." Fills depend on the latest quote, not the latest trade. "There is no delay or batching", and "There is no configuration." The plan and server location do not affect paper fill timing [PRIMARY: staff forum post] — [Alpaca forum](https://forum.alpaca.markets/t/paper-trading-fill-delays-of-50-260-seconds-limit-orders-filled-minutes-after-price-crossed/18223)
- **Earlier staff comment (Jason_Bohne_Alpaca, 2020-09-29).** "We aim for the paper and live trading environments to be equivalent, however, the environments are not always the same"; paper slippage "is not entirely reflective" of live [PRIMARY: staff forum post] — [Alpaca forum](https://forum.alpaca.markets/t/slippage-paper-trading-vs-real-trading/2801)
- **Wash-trade protection** also applies to paper. A new order is rejected (HTTP 403) when an opposite-side order exists and either one is a market or stop order. Bracket/OCO orders and trailing stops are exempt [PRIMARY] — [Alpaca: User protection](https://docs.alpaca.markets/docs/user-protection)
- **Alpaca's own paper-vs-live article** (2025-08-05) contains no quantitative fill or slippage comparison; its numbers are about user adoption only. It advises logging paper and live trades side by side for about a month [PRIMARY] — [Alpaca Learn](https://alpaca.markets/learn/paper-trading-vs-live-trading-a-data-backed-guide-on-when-to-start-trading-real-money)
- **User report on the ORB replication.** A QuantConnect user said Alpaca paper rejected some stop orders as "Wash trade" [WEAK] — [QuantConnect](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)

### Inferences
- A paper stop or market order is filled in full at the NBBO touch at the moment of simulation. There is no penalty for size relative to displayed depth and none for the speed of a breakout. For ORB, the trades most exposed are exactly the ones that matter: entries and stop exits during fast moves.
- Because fills are checked against quotes rather than trades, paper behaves differently from a bar-based backtest. A resting limit fills only when the opposite quote crosses it, with no queue and no adverse selection.

### Gaps
- Whether paper enforces Rule 201 (short-sale restriction), hard-to-borrow locates, or live-style rejections is not documented in anything I could read.
- Alpaca publishes no statistics comparing paper and live fills.

## 3. Order types, short selling, Rule 201, LULD halts and the PDT / intraday-margin change

### Takeaway
On Alpaca, a stop becomes a market order once elected, and election happens on consolidated (SIP) prints. Bracket exit legs go live only after the entry is completely filled. Trailing stops work only in regular hours. Shorting needs at least $2,000 equity; easy-to-borrow (ETB) names are free to short, while hard-to-borrow (HTB) names need a pre-approved locate and pay daily fees. Rule 201 bars short sales at or below the national best bid after a 10% drop from the prior close, for the rest of that day and the next. The PDT rule is gone: FINRA's intraday-margin replacement took effect on June 4, 2026, and Alpaca has implemented it.

### Cited Findings
- **Stop and stop-limit behaviour.** Stop orders become market orders once elected. Stop-limit orders become limit orders, and on a gap "remain active as a limit order until it is executable or cancelled". Trailing stops do not trigger outside regular hours and become market orders when triggered [PRIMARY] — [Alpaca: Orders at Alpaca](https://docs.alpaca.markets/docs/orders-at-alpaca)
- **Election rule.** "Stop orders and trailing stops are elected on the consolidated print": a sell stop elects on a consolidated trade at or below the stop price that is not outside the NBBO, and a buy stop on one at or above it [PRIMARY] — [Alpaca: Orders at Alpaca](https://docs.alpaca.markets/docs/orders-at-alpaca)
- **Bracket, OCO and OTO.** In a bracket, the exit legs activate only after the entry is completely filled, and "only one of the two exit orders can be executed". TIF must be day or gtc, with no extended hours. OCO orders are exit-only; OTO attaches one exit. The stop price must be at least $0.01 beyond the base price [PRIMARY] — [Alpaca: Orders at Alpaca](https://docs.alpaca.markets/docs/orders-at-alpaca)
- **Open-auction orders.** OPG orders submitted between 9:28 am and 7:00 pm ET are rejected. Market orders are "protected on the primary exchange opening print", subject to exchange cutoffs [PRIMARY] — [Alpaca: Orders at Alpaca](https://docs.alpaca.markets/docs/orders-at-alpaca)
- **Buying power for shorts.** Opening short sales consume buying power at MAX(limit price, 3% above the ask) × quantity [PRIMARY] — [Alpaca: Orders at Alpaca](https://docs.alpaca.markets/docs/orders-at-alpaca)
- **Shorting rules** [PRIMARY] — [Alpaca: Margin and short selling](https://docs.alpaca.markets/docs/margin-and-short-selling)
  - At least $2,000 equity is required.
  - "5,000+ ETB (Easy-to-Borrow) securities that are approved for locates with zero fees."
  - HTB shorts require "an approved locate before a short-sale order can be submitted". Locates are in round lots of 100, cannot be reused, and HTB positions pay a daily borrow fee.
  - Status is reported in `borrow_status` (`easy_to_borrow` / `hard_to_borrow`) on `GET /v2/assets/{symbol}`.
  - That page does not mention Rule 201.
- **Rule 201 (SEC, adopted 2010-02-24).** A "price decline of at least 10 percent in one day" from "the prior day's closing price" triggers the restriction "for the remainder of the day as well as the following day". Short sales are then allowed only if "the price of the security is above the current national best bid" [PRIMARY] — [SEC press release 2010-26](https://www.sec.gov/news/press/2010/2010-26.htm)
- **LULD (FINRA, page dated 2024-11-26)** [PRIMARY] — [FINRA: Guardrails for market volatility](https://www.finra.org/investors/insights/guardrails-market-volatility)
  - Tier 1 is the S&P 500, Russell 1000 and some ETPs; Tier 2 is everything else.
  - Bands: 5% (Tier 1) and 10% (Tier 2) above $3.00; 20% for $0.75–$3.00; the lesser of $0.15 or 75% below $0.75.
  - Bands double 3:35–4:00 pm ET for Tier 1 and for Tier 2 stocks at or below $3.00.
  - If price does not move back within 15 seconds of a limit state, trading pauses for five minutes, extendable by another five.
  - Conflict: an NYSE ETF fact sheet also describes doubling in the first 15 minutes [SEARCH-EXTRACT] — [NYSE](https://www.nyse.com/publicdocs/nyse/products/etp-funds/ETF_NYSE_Volatility_Fact_Sheet.pdf). The newer FINRA page is the more authoritative.
- **FINRA Rule 4210 amendments** [PRIMARY: law-firm summary of the SEC order] — [WilmerHale, 2026-04-23](https://www.wilmerhale.com/en/insights/client-alerts/20260423-sec-approves-amendments-to-finra-rule-4210-replacing-day-trading-margin-requirements-with-a-modernized-intraday-margin-standard); [SEC Rel. 34-105226](https://www.sec.gov/rule-release/34-105226)
  - Approved by the SEC on 2026-04-14 (Rel. 34-105226; 91 FR 20731), effective 2026-06-04, with an optional phase-in ending 2027-10-20 (FINRA Regulatory Notice 26-10).
  - They "eliminate all day trading concepts from the rule" (the PDT definition, the $25,000 minimum and day-trading buying power) and replace them with intraday margin deficit monitoring, either by blocking in real time or by an end-of-day call.
- **Alpaca's implementation** [PRIMARY] — [Alpaca blog](https://alpaca.markets/blog/finra-retires-the-pdt-rule-introducing-alpacas-new-intraday-margin-framework/); [Alpaca: The intraday margin rule](https://docs.alpaca.markets/docs/the-intraday-margin-rule)
  - "We have officially lifted the Pattern Day Trader rule"; PDT/DTBP API fields were removed by 2026-07-06.
  - Pre-trade checks reject orders that would create a margin deficit.
  - The minimum equity for 4x intraday buying power was lowered from $25,000 to $2,000.
  - The docs say an intraday-margin call "must be satisfied within **two business days**", with a 90-day freeze if still unmet after the fifth business day. The blog tells Broker API partners five business days, which is inconsistent.

### Inferences
- **Stop placement for shorts.** Alpaca elects stops on consolidated prints, but the bots compute the OR high from IEX bars. A buy-stop at the IEX OR high can therefore be elected by a SIP print at a true high the bot never saw (Section 1).
- **SSR matters for short-only bots.** If a scanner "loser" is down 10% or more from the prior close, or was yesterday, a market short entry can only execute above the national best bid in live trading. Paper may fill it at the bid anyway (unverified). This is a concrete source of paper-over-live optimism.
- **`shortable` is not enough.** A bot that checks `shortable` rather than `easy_to_borrow` can try HTB shorts. Live, these need a locate first and pay borrow fees, which paper does not charge.

### Gaps
- How Alpaca live and paper handle SSR-restricted short orders: rejection, re-pricing, or routing as a short at a price above the NBB? I found no Alpaca document on this.
- How often the bots' candidates hit LULD pauses, and how Alpaca handles a resting stop during and after a pause: not documented in the sources read.

## 4. Spreads and slippage in the first 30 minutes; ORB results under realistic costs

### Takeaway
Classic evidence (NYSE, 1990s) and newer microstructure work (NASDAQ-100, 2016) agree that spreads are widest and most erratic just after the open. Small-tick stocks typically need about 20 minutes, and sometimes 30–45, before spreads settle into a slow decline. The most-cited ORB papers charge commissions but no slippage. Their edge is small per trade (+0.08R in the stocks-in-play ORB), so realistic slippage can erase it. An independent (weak-evidence) replication of the QQQ ORB idea found a gross edge of about +0.04 to +0.15R that went to roughly zero after spread and slippage.

### Cited Findings
- **Study record: McInish, T. H. & Wood, R. A. (1992).** "An Analysis of Intraday Patterns in Bid/Ask Spreads for NYSE Stocks", Journal of Finance 47(2):753–764. [Memphis repository](https://digitalcommons.memphis.edu/facpubs/11507); [RePEc](https://ideas.repec.org/a/bla/jfinan/v47y1992i2p753-64.html)
  - Market: NYSE stocks. Sample period not verified (full text paywalled).
  - Method: time-weighted spreads regressed on activity, risk, information and competition variables.
  - Finding: minute-by-minute spreads form a reverse-J shape; holding those variables constant, spreads are higher at the beginning and end of the day.
  - Status: classic, pre-decimalisation; the shape is likely still valid, but the levels are outdated [PRIMARY: abstract].
- **Study record: Krause, S. M., Fiegen, J. A. & Guhr, T. (2018).** "Emergence of stylized facts during the opening of stock markets", arXiv:1812.07369 (preprint, not peer-reviewed). [arXiv](https://arxiv.org/abs/1812.07369) [PRIMARY: full text read]
  - Market and sample: 96 NASDAQ-100 stocks, TotalView-ITCH data, 7–11 March 2016.
  - Small-tick stocks: "a highly fluctuating opening period of about 20 minutes", after which the spread declines as a power law (exponent α ≈ 0.4 ± 0.15) for the rest of the day.
  - Large-tick stocks: the spread reaches one tick quickly (opening periods under 5 minutes to about 12 minutes; about 10 minutes for Comcast).
  - The end of the opening period varied by a factor of eight across stocks: about 37 minutes for Autodesk, and 31–45 minutes across days for Lam Research.
  - Status: one week of data from one exchange; descriptive.
- **Study record: Zarattini, C., Barbon, A. & Aziz, A. (2024).** "A Profitable Day Trading Strategy For The U.S. Equity Market", SSRN 4729284 / Swiss Finance Institute RP 24-98 (working paper). [SSRN](https://papers.ssrn.com/abstract=4729284); [PDF](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content) [PRIMARY: full text read]
  - Data: CRSP plus IQFeed 1-minute data for all NYSE/Nasdaq stocks (about 7,000, survivorship-bias-free), 2016–2023.
  - Filters: open > $5, 14-day average volume ≥ 1M shares, 14-day ATR > $0.50.
  - Rules: entry by stop order at the 5-minute OR high/low in the direction of the first candle; stop-loss at 10% of ATR from the executed entry; exit at the close; 1% risk per trade; 4x leverage cap.
  - Costs: $0.0035/share commission only. A text search for "slippage" finds no slippage assumption.
  - Base strategy: Sharpe 0.48, hit ratio 41.4%.
  - Average PnL by OR relative volume: −0.02R below 100%, +0.08R above 100%, +0.38R above 30x.
  - Top-20 RVOL stocks: total return 1,637%, Sharpe 2.81, hit ratio 48.4%, max drawdown 12%.
  - Longer opening ranges did worse: 15-minute Sharpe 1.43; 30-minute 0.21; 60-minute 0.40.
  - Status: in-sample, not peer-reviewed, no slippage modelled.
- **Study record: Zarattini, C., Aziz, A. & Barbon, A. (2024; revised 2025-02-03).** "Beat the Market: An Effective Intraday Momentum Strategy for S&P500 ETF (SPY)" (working paper). [PDF](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content) [PRIMARY: full text read]
  - Market: SPY (US ETF). Backtest on IQFeed 1-minute data, 2007-05 to 2024-04.
  - Slippage measurement: a live experiment on Interactive Brokers in April 2024, with more than 1,000 random-direction $100,000 SPY market orders sent "a few milliseconds before the start of minute HH:MM".
  - Result: average slippage vs that minute's open of about $0.001/share, median $0.0005. The backtest then uses $0.0035/share commission plus $0.001/share slippage.
  - Status: the most liquid US instrument, so this is a lower bound for single stocks.
- **Replication of the QQQ ORB idea (MQL5 blog).** Applies the rule from Zarattini & Aziz, "Can Day Trading Really Be Profitable?" (SSRN 4416622) to NQ, SPX, Dow, DAX and FTSE CFDs, Jan 2015 to Jun 2026. [MQL5 blog](https://www.mql5.com/en/blogs/post/776235) [WEAK; market: index CFDs, not US stocks]
  - Gross average R per trade: +0.147 (NQ), +0.113 (SPX), +0.041 (Dow), +0.100 (DAX), +0.069 (FTSE).
  - After spread and slippage: +0.002, −0.081, −0.081, −0.038, −0.079.
  - The blogger states that the original paper "charges commission but no spread or slippage" and has no out-of-sample period.
- **QuantConnect replication of the stocks-in-play ORB** (2016 only, 1,000 most liquid stocks): Sharpe 2.396. Fee and slippage models are not stated [WEAK] — [QuantConnect](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)
- **Stop-order slippage, FX/CFD (FXCM, 2025-01-01 to 2026-11-30).** 57.42% of stop and stop-entry orders received negative slippage, while 74.58% of limit and limit-entry orders received positive slippage [WEAK: broker marketing statistics; FX/CFDs, not US equities] — [FXCM slippage statistics](https://www.fxcm.com/markets/slippage-statistics/)
- **Nasdaq research.** Nasdaq economic research reports that large-cap spreads are higher around the open than near the close [SEARCH-EXTRACT; exchange research] — [Nasdaq, 2021-11-04](https://www.nasdaq.com/articles/auctions-automated-market-structure-delivers-best-execution-outcomes-2021-11-04)

### Inferences
- **Tight stops make costs large in R terms.** In Zarattini et al. (2024), the stop is 10% of ATR with a $0.50 ATR floor, so 1R can be as small as $0.05/share; at ATR = $1.00, 1R = $0.10. The paper's average edge of +0.08R is then $0.008/share: under 1 cent of combined entry and exit slippage removes it.
- **Alpaca-specific costs** (Section 5) put a stop exit in $20–100 stocks at about 9–12 bps one-way vs the midpoint, and in $5–20 stocks at about 24–26 bps. With a 1% stop distance, that alone is 0.09–0.26R per stop-out (arithmetic on the cited figures).
- **The bots' 09:45 first entry still sits inside the noisy opening period** that Krause et al. measured for small-tick stocks (about 20 minutes, up to about 45 minutes for some).

### Gaps
- I found no peer-reviewed measurement of slippage on stop-triggered breakout entries in US single stocks, split by liquidity. Rule 605 data (Section 5) is the closest hard evidence, but it is a monthly average and not specific to the open.
- No recent (2020–2026) peer-reviewed TAQ study of minute-by-minute spreads in the first 30 minutes was found before the search budget ran out.
- Unverified leads: Chan, Christie & Schultz (1995) on the Nasdaq spread pattern; Holmberg, Lönnbark & Lundström (2013, Finance Research Letters) on ORB in crude-oil futures; Tsai et al. (2019, IEEE Access) on ORB in Taiwan index futures.

## 5. Execution quality at commission-free / PFOF brokers, and Alpaca's own routing and Rule 605 data

### Takeaway
Retail execution quality differs a lot between brokers for the same market order: round-trip costs excluding commissions ranged from 0.07% to 0.46% in Schwarz et al. (JF 2025). Alpaca routes nearly all orders to four wholesalers (Citadel, Jane Street, Virtu, GTS). They pay Alpaca 12% of the spread, capped at 5¢/share, on marketable orders. Alpaca's own Rule 605 reports for September and October 2026 provide the first Alpaca-specific hard data:
- Plain **market orders** execute inside the quote on average, at about 0.6–0.7 of the quoted spread (E/Q).
- **Orders with stop prices** execute at about 2.2–2.3 times the quoted spread, with about half their shares filled outside the quote.
- So live stop exits cost roughly 3–5 times what market orders cost.

### Cited Findings
- **Study record: Schwarz, C., Barber, B. M., Huang, X., Jorion, P. & Odean, T.** "The 'Actual Retail Price' of Equity Trades", Journal of Finance 80(5):2507–2541 (Oct 2025), DOI 10.1111/jofi.13467; SSRN 4189239 (2022). [RePEc](https://ideas.repec.org/a/bla/jfinan/v80y2025i5p2507-2541.html); [WashU Olin news](https://olin.washu.edu/about/news-and-media/news/2022/10/study-finds-astonishing-differences-in-brokers-pricing-of-stock-trades.php)
  - Method: about 85,000 identical market orders placed simultaneously through six accounts at five brokers, over nearly six months (more than 1,000 trades a day at peak). Exact dates not verified.
  - Mean round-trip costs excluding commissions ranged from 0.07% to 0.46% across brokers; average price improvement was 3–8¢/share.
  - Ranking: TD Ameritrade best, then Fidelity, E*Trade and Robinhood, with Interactive Brokers' two platforms last.
  - Cause: wholesalers give different prices to different brokers for the same trades, and PFOF differences do not explain it. Each basis point of execution quality is worth about $2.8B a year to retail investors.
  - Status: peer-reviewed. Alpaca is not in the sample, and the 2021–22 market structure may have changed since.
  - [PRIMARY: abstract and university summary]
- **Study record: Dyhrberg, A. H., Shkilko, A. & Werner, I. (2024).** "The Retail Execution Quality Landscape", CEPR Discussion Paper 19364. [RePEc](https://ideas.repec.org/p/cpr/ceprdp/19364.html) [PRIMARY: abstract]
  - Data: Rule 605 data on wholesalers and exchanges.
  - Findings: wholesaler executions give retail investors "significant cost savings". The largest wholesalers have the lowest costs (economies of scale), and brokers shift flow toward cheaper wholesalers. A new large entrant raised costs. Benefits are largest in small stocks.
  - Sample period and figures not verified.
- **Alpaca Rule 606 report, Q2 2026 (April 2026)** [PRIMARY: text extracted from the filing] — [Alpaca 606, 2026 Q2](https://files.alpaca.markets/disclosures/library/SEC+606a1+-+2026Q2.pdf); [index](https://alpaca.markets/disclosures/606-reports)
  - S&P 500 order mix: market orders 54.85%, marketable limits 17.27%, non-marketable limits 20.91%, other 6.98%.
  - S&P 500 routing: Citadel 35.29%, Jane Street 33.01%, Virtu 27.03%, GTS 4.66%.
  - Terms: "Marketable orders filled during the core session will receive 12% of the spread per share, capped at 5 cents per share"; non-marketable fills earn 20 mils/share; Citadel charges 12 mils/share on closing-auction fills.
  - Net payment for market orders: 72.6–95.2¢ per 100 shares (S&P 500) and 12.6–19.5¢ per 100 shares (non-S&P 500).
- **Rule 605 amendments.** The 2024 amendments (Rel. 34-99679) add larger broker-dealers, "certain orders with stop prices" and certain outside-hours orders. They add notional size buckets, realized spreads over several horizons, millisecond timing and a summary report. The compliance date moved from 2025-12-14 to 2026-08-01 (Rel. 34-104147, 2025-09-30) [PRIMARY] — [SEC](https://sec.gov/rules-regulations/2025/09/disclosure-order-execution-information). Alpaca now posts monthly reports for Aug–Oct 2026 [PRIMARY] — [Alpaca 605 reports](https://alpaca.markets/disclosures/605-reports)
- **Alpaca Rule 605 official summary, October 2026 ("Agency Flow").** Effective spread is 2×|price − NBBO midpoint|/midpoint, so the one-way cost vs the midpoint is about half of it [PRIMARY] — [APCA202610.zip](https://files.alpaca.markets/disclosures/library/SEC+Rule+605/APCA202610.zip)

| Bucket (market orders unless noted) | Effective spread | Quoted spread | E/Q | % at quote or better | % shares price-improved | Avg exec speed |
|---|---|---|---|---|---|---|
| S&P 500, all < $200K (avg $3,906, avg mid $132) | 3.17 bps | 6.78 bps | 46.7% | 99.21% | 97.44% | 19.8 ms |
| S&P 500, $1K–$5K | 2.80 bps | 6.84 bps | 41.0% | 99.64% | 98.01% | 20.0 ms |
| Non-S&P 500, all < $200K (avg mid $11.04) | 8.82 bps | 12.81 bps | 68.9% | 93.58% | 76.37% | 214.6 ms |
| Non-S&P 500, $1K–$5K (avg mid $7.02) | 10.19 bps | 17.13 bps | 59.5% | 95.03% | 75.22% | 251.8 ms |
| Non-S&P 500, $1K–$5K, marketable limit | 10.97 bps | 17.28 bps | 63.5% | 95.22% | 78.09% | 3,904.7 ms |

- **Alpaca Rule 605 detailed files, by order type [OWN CALC].**
  - Source: the per-symbol detailed reports for Oct 2026 (139,889 rows) and Sep 2026, inside the same zip archives — [Oct](https://files.alpaca.markets/disclosures/library/SEC+Rule+605/APCA202610.zip), [Sep](https://files.alpaca.markets/disclosures/library/SEC+Rule+605/APCA202609.zip).
  - Method: executed shares = shares executed at Alpaca + shares executed away (for each row this equals price-improved + at-quote + outside-quote shares). Spreads are weighted by executed notional; E/Q is the ratio of the weighted effective spread to the weighted quoted spread.
  - Code reading (interpretation): the five-letter order-type code is read as [Market/Limit][marketable][beyond-midpoint][IOC][**stop price**]. So `MXXNN` = market order, `MXXNY` = market order with a stop price (a stop order), `LYNNN` = marketable limit, `LYNNY` = marketable stop-limit.
  - Support for that reading: (a) the IOC-flagged limit orders show zero executions, as IOC orders should; (b) only 1,577 non-marketable limit orders carry the fifth flag vs 8.25M without it, which is implausible if the flag meant "submitted outside regular hours" but fits stop-limits.
  - Not confirmed against the official specification. I also assume the stop-order benchmark quote is taken when the stop becomes executable; the modest spreads observed make sense only on that basis.

| Order type (all symbols) | Oct 2026 effective / quoted spread (E/Q) | Oct % shares outside quote | Sep 2026 effective / quoted spread (E/Q) | Sep % outside quote |
|---|---|---|---|---|
| Market (MXXNN) | 7.07 / 10.12 bps (0.70) | 7.2% | 6.41 / 10.68 bps (0.60) | 7.1% |
| Stop, market (MXXNY) | 25.70 / 10.97 bps (2.34) | 52.5% | 25.77 / 11.84 bps (2.18) | 51.3% |
| Marketable limit (LYNNN) | 6.93 / 8.78 bps (0.79) | 7.3% | 10.10 / 16.44 bps (0.61) | 6.6% |
| Marketable stop-limit (LYNNY) | 22.00 / 10.97 bps (2.00) | 40.6% | 30.00 / 14.58 bps (2.06) | 47.7% |

| Price bucket (by midpoint) | Market: effective spread, Oct / Sep | Stop (market): effective spread, Oct / Sep | Stop E/Q, Oct / Sep |
|---|---|---|---|
| < $5 | 45.9 / 40.3 bps | 128.4 / 115.7 bps | 1.91 / 1.59 |
| $5–20 | 10.3 / 10.4 bps | 48.3 / 51.4 bps | 1.67 / 1.97 |
| $20–100 | 4.9 / 4.4 bps | 18.3 / 23.8 bps | 2.02 / 1.74 |
| ≥ $100 | 3.7 / 3.1 bps | 19.8 / 19.1 bps | 3.17 / 2.80 |

- About 10% of submitted stop-order shares were cancelled (10.2% Oct, 10.6% Sep), vs 0.1% for plain market orders; among ≥ $100 stocks the share rose to 32–39%. Round-lot-only results are the same within a few bps [OWN CALC].

### Inferences
- **Paper vs live, by order type.** Paper fills marketable orders at the NBBO, so its E/Q is about 1.0 by construction.
  - Plain **market orders** (the bots' entries and the 15:50 flatten): live is cheaper than paper by about 0.3–0.4 of half the spread (E/Q 0.60–0.70).
  - **Stop orders** (bots c/f's bracket stop-loss and bot b's trailing stop, which becomes a market order on trigger): live costs about (E/Q − 1) × half the spread more than paper.
  - Using (stop effective − stop quoted) / 2, the extra live cost per stop-out is about +4.6/+5.1 bps for $20–100 stocks (Oct/Sep), +9.7/+12.7 bps for $5–20, and +30.5/+21.4 bps for under $5.
  - Total one-way stop-execution cost vs the midpoint is about 9–12 bps ($20–100), 24–26 bps ($5–20) and 58–64 bps (under $5).
- **Stop-limits do not help on average.** Marketable stop-limits cost about the same as stop-markets (22.0 vs 25.7 bps in Oct, 30.0 vs 25.8 in Sep) and add the risk of not filling.
- **Marketable limits vs market orders.** Their average cost was similar in October (6.9 vs 7.1 bps) and higher in September (10.1 vs 6.4 bps). Their value is capping the worst-case fill, not reducing the average cost.
- **Paid by spread.** Alpaca's PFOF is a share of the spread, and E/Q is far worse for stop orders. Execution cost for these bots depends mostly on which order type triggers the exit and on how wide the spread is (price and liquidity), not on commissions.

### Gaps
- The official Rule 605 code dictionary and the benchmark-time rule for stop orders were not verified (search budget exhausted). The interpretation above should be checked against FINRA's or the SEC's Rule 605 technical specification.
- Rule 605 figures are monthly averages across all Alpaca customers and all times of day. They cannot isolate 09:45–11:30 breakouts or short sales.
- Unverified lead: Federal Reserve FEDS 2024-080 on brokers routing to more expensive wholesalers [SEARCH-EXTRACT only] — [FEDS PDF](https://federalreserve.gov/econres/feds/files/2024080pap.pdf)

## 6. Evidence-backed execution practices: marketable limits vs market orders, avoiding the first minutes, liquidity/spread minimums, entry buffers

### Takeaway
The evidence base is thin and mostly old, but three points hold:
- Marketable limit orders are not cheaper on average than market orders. They help when order size exceeds displayed depth and they cap the worst case.
- Spreads are widest and most erratic in roughly the first 10–45 minutes, depending on the stock.
- Costs scale strongly with price and liquidity: Alpaca's live effective spreads are 2–3 times higher at $5–20 than at $20–100, and about 10 times higher under $5.

I found no rigorous evidence on entry buffers.

### Cited Findings
- **Study record: Peterson, M. & Sirri, E. (2002).** "Order Submission Strategy and the Curious Case of Marketable Limit Orders", JFQA 37(2):221–241. [RePEc](https://ideas.repec.org/a/cup/jfinqa/v37y2002i02p221-241_00.html); [Babson copy (PDF)](https://faculty.babson.edu/wp-content/uploads/2024/01/limit-orders-JFQA-june-2002.pdf) [PRIMARY: full text read]
  - Data: NYSE System Order Database, 1997-06-30 to 1997-07-11, with $1/16 ticks.
  - Average relative effective spread: 0.240% for market orders vs 0.260% for marketable limit orders, a difference that is "statistically and economically significant".
  - Small market orders were cheaper than small marketable limits; for orders larger than the opposite-side displayed depth, marketable limits were cheaper.
  - After correcting for selection bias, the average trader chose the type with the lower conditional cost.
  - Status: pre-decimal and pre-Reg NMS, so the levels are outdated; the size/depth logic still applies.
- **Alpaca live data (Section 5):** marketable limits cost about the same as market orders in October 2026 and more in September; costs fall steeply with price bucket [OWN CALC] — [Alpaca 605 reports](https://alpaca.markets/disclosures/605-reports)
- **Opening-period length:** about 20 minutes for small-tick NASDAQ-100 stocks, under 5 to about 12 minutes for large-tick stocks, and 31–45 minutes for some names [PRIMARY] — [Krause et al. 2018](https://arxiv.org/abs/1812.07369)
- **Liquidity filters in the ORB literature:** price > $5, 14-day average volume ≥ 1M shares, ATR > $0.50 [PRIMARY] — [Zarattini et al. 2024](https://papers.ssrn.com/abstract=4729284)
- **Limit orders and non-fills:** a forum user, not staff, notes that "Switching from MKT to LMT orders will get you better fills along with plenty of potential NO FILLS" [WEAK] — [Alpaca forum](https://forum.alpaca.markets/t/slippage-paper-trading-vs-real-trading/2801)

### Inferences
- **Order type.** For orders of a few thousand dollars (the bots' ≤ $5,000), plain market orders are already price-improved at Alpaca. A marketable limit with a small cap is tail insurance, not a cost saver; the cost of that insurance is missed runaway breakouts.
- **Liquidity floors.** Minimum price, minimum consolidated volume and a minimum ratio of stop distance to spread cut cost per trade more reliably than switching order types.

### Gaps
- No peer-reviewed study tests entry buffers (e.g., requiring a break of N ticks, a spread multiple or a fraction of ATR beyond the OR) for US stocks.
- No modern study compares stop vs marketable-limit entries at the open.

## 7. How large is the paper/backtest-vs-live gap?

### Takeaway
No published figure exists for Alpaca paper vs live. The gap can be broken into parts with Alpaca's own documents and Rule 605 data:
- Market-order entries are slightly better live than in paper.
- Stop exits are clearly worse live: about +5 bps ($20–100 stocks) to +10–13 bps ($5–20 stocks) per stop-out beyond paper.
- Live trading adds things paper omits: HTB borrow fees, regulatory fees, SSR and locate constraints, and latency.

More generally, backtest Sharpe ratios barely predict out-of-sample results, and the most-cited ORB results assume zero slippage.

### Cited Findings
- **Study record: Wiecki, T., Campbell, A., Lent, J. & Stauth, J. (2016).** "All that Glitters Is Not Gold: Comparing Backtest and Out-of-Sample Performance on a Large Cohort of Trading Algorithms" (SSRN 2745220). [Quantpedia summary](https://quantpedia.com/quantopians-academic-paper-about-in-vs-out-of-sample-performance-of-trading-alg/) [PRIMARY-adjacent: summary read]
  - Sample: 888 Quantopian US-equity algorithms, each with at least 6 months out-of-sample.
  - Backtest Sharpe had R² < 0.025 for predicting out-of-sample Sharpe, and "the more backtests a user ran, the bigger the difference between IS and OOS performance". Volatility and drawdown predicted better.
  - Machine-learning models reached a hold-out R² of 0.17. The summaries disagree on the resulting portfolio Sharpe (1.2 per Quantpedia, 1.8 per CXO Advisory).
  - Status: platform-specific; replicated in spirit by later overfitting literature.
- **Live-vs-paper fill evidence at Alpaca:** see the Section 5 tables (Rule 605, Sep–Oct 2026) [OWN CALC] and the Section 2 paper rules [PRIMARY].
- **ORB under costs:** gross +0.04 to +0.15R per trade becomes about −0.08 to +0.002R net in the index-CFD replication [WEAK] — [MQL5](https://www.mql5.com/en/blogs/post/776235)

### Inferences
- **Illustrative arithmetic for bots c/f** (my assumptions, not measured):
  - Assume an average gross win of 0.7R (bot c's capped targets were observed at 0.38–0.99R), costs of 0.05R on winners and 0.15R on losers (a stop-out in a $5–20 stock with about a 1.5–2% stop distance).
  - The breakeven win rate rises from 1/(1 + 0.7) = 58.8% to 1.15/(0.65 + 1.15) = 63.9%.
  - So costs that paper does not show can move the required win rate by about 5 percentage points for low-payoff exits.

### Gaps
- McLean & Pontiff (2016, JF 71(1):5–32), on post-publication decay of anomaly returns, could not be verified this session (RePEc shows no abstract). The other research notes in this folder (e.g., validation_and_overfitting.md) may cover it.
- There is no Alpaca-wide paper-vs-live P&L comparison. The only way to measure the bots' own gap is to run small live trades in parallel with paper (see Implications).

## Implications for the ORB bots

Tailored to the effective parameters in `bot_strategies.md` → "Strategy at a glance" (2026-11-24..30):
- All three bots are short-only (`ORB_SHORTS` true, `ORB_LONGS` false), with a 15-minute OR built from `feed=iex` 5-min bars (09:30/09:35/09:40) and no entry buffer.
- Polling is every 5 minutes, with entries 09:45–11:30 by market order (TIF day).
- Bots c/f use a bracket with a plain stop at the OR high (no buffer); bot b uses a separate `trailing_stop` (max of 2×ATR14 on 5-min bars and 2% of entry) placed up to 15 s after the fill.
- Sizing is floor($50 / (OR high − signal price)), where the signal price is the last IEX 5-min close; notional is capped at $5,000 or 7% of equity.
- ATR and VWAP use IEX 5-min bars from now−24h, including pre-market; the SPY-VWAP regime gate uses a UTC-midnight anchor.
- Shortability is checked via `shortable && tradable`, not `easy_to_borrow`; positions are flattened by market order at 15:50.

Ranked by strength of evidence. "Effect" is the expected direction; magnitudes are unmeasured unless stated.

### A. Strong evidence (Alpaca documentation, SEC/FINRA rules, Alpaca's own Rule 605 data)

1. **Score paper trades with a live-cost model before trusting win rate or expectancy.**
   - Evidence: paper fills at the NBBO with no slippage (Section 2). Live Alpaca market orders show E/Q 0.60–0.70; stop orders show E/Q 2.18–2.34, with about 51–53% of shares outside the quote (Section 5).
   - Change: for every logged trade, add per stop-out (bots c/f stop leg, bot b trailing stop) an extra (stop effective − stop quoted)/2 by price bucket: about 5 bps at $20–100, 10–13 bps at $5–20, 21–31 bps under $5. Credit market-order entries and flattens with about 0.15–0.2 × quoted spread vs paper.
   - Effect: the real win rate is unchanged, but the measured average loss rises by about 0.03–0.13R per stop-out at a 1% stop distance. The required breakeven win rate rises by up to about 5 points for low-payoff exits (bot c's 0.38–0.99R targets).
   - Trade-off: none (analysis only).
   - Test: recompute the last month's paper P&L with these haircuts.

2. **Stop using IEX data for anything that can be SIP.**
   - Evidence: IEX was about 3.4–4.3% of volume in 2025–26; on the free plan, SIP history is available once the `end` is at least 15 minutes old; Alpaca elects stops on consolidated prints (Sections 1 and 3).
   - Change (free): build the ATR14 inputs, prior-day/pre-market levels, RVOL baselines and the SPY-VWAP history from `feed=sip` historical bars. From 10:00 ET, compute the 09:30–09:45 OR from SIP bars, which are then old enough.
   - Change (paid): Algo Trader Plus ($99/month) for real-time SIP and NBBO.
   - Effect: entry triggers and stops line up with the prints that actually elect Alpaca stops. Expected: fewer false breakdowns and premature stops, so a higher win rate and a lower average loss; size unknown.
   - Trade-off: a 10:00 earliest SIP-based entry (see 5), or $99/month.
   - Test (free, decisive): for every past trade, recompute the OR high/low from SIP 5-min bars. Count entries that would not have triggered and stops that sat inside the SIP range, and compare their P&L with the rest.

3. **Fix short-sale plumbing before going live.**
   - Evidence: HTB names need an approved locate before order submission and pay daily fees, which paper does not charge; ETB shorts are free (Section 3). Rule 201 allows shorts only above the national best bid after a 10% drop from the prior close, for that day and the next.
   - Change: require `easy_to_borrow == true` (or `borrow_status == easy_to_borrow`) instead of `shortable`. Skip, or specially handle, names that are down 10% or more from the prior close today, or were yesterday (a 9% buffer is safer). The scanner's "Big Mover"/"losers" leg will surface such names.
   - Effect: removes trades paper fills but live may reject or fill worse, which shrinks the paper-to-live gap. The effect on win rate is ambiguous because SSR names may include strong downtrend winners.
   - Trade-off: fewer candidates.
   - Test: tag historical candidates with an SSR flag and borrow status, and compare their paper results.

4. **Add liquidity floors measured on consolidated data.**
   - Evidence: Alpaca's live effective spreads for market orders are 10.3 bps at $5–20 vs 4.4–4.9 bps at $20–100, and 40–46 bps under $5. For stops: 48–51 vs 18–24 vs 116–128 bps (Section 5). The ORB literature uses price > $5, ADV ≥ 1M and ATR > $0.50.
   - Change: raise the minimum price toward $10–20 and require stop distance (OR high − entry) ≥ about 10–20 × the current quoted spread. Verify whether the scanner's 1,000,000 "ref-session volume" comes from IEX snapshots: on IEX volume it is about 25–30x stricter than intended, and IEX-based volume ranks are noisy.
   - Effect: lower average loss and cost per trade; fewer trades. Win rate is likely unchanged to slightly higher.
   - Trade-off: fewer high-volatility small caps, which may carry the largest R moves (Zarattini: the highest-RVOL names had the best R).
   - Test: split past trades by price bucket and by stop-distance/spread.

### B. Moderate evidence

5. **Start entries at about 10:00 instead of 09:45 (A/B test).**
   - Evidence: spreads are most erratic for about 20 minutes after the open, up to about 45 for some names (Krause et al. 2018, NASDAQ-100, 2016). The classic U/reverse-J shape (McInish & Wood 1992). It also enables the free SIP OR (item 2).
   - Counter-evidence: Zarattini et al. (in-sample, commissions only) found shorter ORs more profitable (5-minute Sharpe 2.81, 15-minute 1.43, 30-minute 0.21).
   - Effect: lower entry and stop costs and fewer noise breakdowns; may miss early trend days. Net effect on expectancy unknown.
   - Test: run one bot with 10:00 as the first entry for 4–6 weeks, scoring with the item 1 cost model.

6. **Don't switch the stop-loss to stop-limit to save costs.**
   - Evidence: in Alpaca's live data, marketable stop-limits cost about the same as stop-markets (22.0 vs 25.7 bps in Oct; 30.0 vs 25.8 in Sep). Alpaca warns that a stop-limit "will remain active as a limit order" on a gap, i.e., it may not fill.
   - Effect of keeping stop-market: average loss stays bounded with small slippage instead of rare large unfilled losses.
   - Better lever: wider stop distance relative to spread (item 4).

7. **Tighten the data and decision loop.**
   - Evidence: Alpaca emits minute bars right after each minute mark, with `updatedBars` for late trades; the free websocket allows 30 symbols (Section 1). The bots poll 5-min IEX bars every 5 minutes and size from the IEX "signal price", not the fill.
   - Change: stream minute bars (≤ 6 candidates + SPY fit the free limit). After the fill, recompute risk per share from the fill price, and resize or exit if realized risk exceeds the $50 budget by more than X%. Bot b: attach protection at entry rather than up to 15 s later. Trailing stops are exempt from wash-trade checks, so a separate trailing stop is allowed; an OTO with a fixed stop that is later replaced by the trail closes the gap.
   - Effect: smaller drift between signal and fill; average loss closer to the planned 1R. Effect on win rate unknown.
   - Trade-off: more code and API load (Basic plan: 200 REST calls/min).

### C. Weak evidence: optional experiments

8. **Marketable-limit entries with a cap** (e.g., short-sell limit at bid − a few cents or bps) as tail protection.
   - Evidence: Peterson & Sirri (1997 NYSE data) found marketable limits help only when size exceeds displayed depth; Alpaca's live data show no average saving.
   - Effect: fewer extreme fills, but some missed breakdowns, which are often the strongest ones.
   - Test: track fill rate and the post-miss P&L of skipped signals.

9. **Entry buffer.** Require the 5-min close to be below the OR low by at least 1–2 quoted spreads, or about 0.05–0.1 × ATR, to clear IEX-vs-SIP measurement noise.
   - Evidence: no direct study found; the rationale is the IEX sampling error in Section 1.
   - Effect: possibly a higher win rate and fewer trades.
   - Test: replay past signals with buffers.

10. **LULD and halt awareness.** Avoid entries in names that paused that morning or are trading near their LULD band; Tier 2 bands are 10% above $3.
   - Evidence: FINRA LULD rules. Frequency and Alpaca's stop handling across pauses are unknown.
   - Effect: removes rare gap losses (tail risk) with little effect on win rate.

### Not needed (status as of 2026-11-30)
- **PDT.** No longer applies at Alpaca (lifted with FINRA's Rule 4210 change, effective 2026-06-04). A live short-only account still needs at least $2,000 equity and margin enabled, and must avoid intraday-margin deficits, which Alpaca blocks pre-trade.
