# Market-regime and day-type filters for intraday ORB / momentum strategies (US equities)

Status: final, 2026-11-30. The session's web-search budget ran out partway through, so a few questions in the Gaps sections could not be searched (VIX term structure, opening-range width vs ATR, turn of month, half-days). No number in these notes is estimated; anything not read in a primary source is labelled.

Evidence labels: [PEER] peer-reviewed journal; [WP] academic or quant working paper with data; [PRACT] practitioner or vendor research (weak unless replicated); [SECONDARY] summary of a paper I could not read in full; [UNVERIFIED] the claim could not be checked. IS = in-sample only; OOS = out-of-sample.

Checks on the leads named in the brief:
- Gao, Han, Li & Zhou (2018, JFE), "Market intraday momentum": confirmed. The claim that the effect is stronger on volatile, high-volume and news days is confirmed.
- Lundström's ORB results across volatility states: confirmed (working paper, futures).
- Zarattini et al. 2023-2024 ORB papers: confirmed (SSRN 4729284, read in full; SSRN 4416622, title only because SSRN returned 403). Also found and read: Zarattini, Aziz & Barbon's SPY intraday-momentum paper (2024, revised 2025).
- Baltussen, Da, Lammers & Martens (2021, JFE): confirmed and read in full.
- Ni, Pearson, Poteshman & White (2021, RFS): title, venue and main finding confirmed. Effect sizes come from a 2006 draft.
- Lucca & Moench (2015): confirmed. The drift is reported to have disappeared after 2015.
- Crabel NR4/NR7: not verified. Crabel's 1990 book was not accessible. The only data found is one SPY study, below.

## 1. Volatility: how do ORB and intraday-momentum returns depend on VIX, realized volatility and VIX term structure?

### Takeaway
Every primary source agrees on the direction. Intraday momentum and breakout payoffs are larger and more predictable on high-volatility and high-volume days, on news days and in crises, and close to zero on quiet days. The strongest evidence conditions on same-day volatility or volume (first 30 minutes), not on yesterday's VIX. It also mostly concerns the index (SPY or S&P 500 futures) and is in-sample.

### Cited Findings
- [PEER] Gao, Han, Li & Zhou, "Market intraday momentum", Journal of Financial Economics 129(2):394-414, Aug 2018 ([WUSTL record](https://profiles.wustl.edu/en/publications/market-intraday-momentum/); [RePEc](https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414)). The numbers below come from the Dec-2015 working paper, "Intraday Momentum: The First Half-Hour Return Predicts the Last Half-Hour Return", and the published tables may differ slightly ([working paper PDF, third-party mirror](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf)).
  - Data: SPY high-frequency data, Feb 1993 - Dec 2013, plus 10 other ETFs and 2 international index futures. Method: regress the last half-hour return (r13) on the first half-hour return r1 (previous close to 10:00 ET) and on the 12th half-hour return r12.
  - Fit: R2 = 1.6% for r1 alone and 2.6% for r1 + r12. Out-of-sample R2 = 1.2% (r1), 0.7% (r12) and 1.8% (both). Starting the forecasts after 3 Jan 2004 raises these to 2.08%, 1.19% and 3.18%.
  - Volatility terciles, using realized volatility of the same day's first half-hour: R2 = 0.6% on low-volatility days (r1 not significant), 1.0% on medium days and 3.3% on high days.
  - Volume terciles, using first half-hour volume de-trended by year: R2 = 1.1% (low), 2.3% (medium) and 3.1% (high).
  - 2007-2009 crisis: r1 slope 13.6 and R2 4.1% (6.9% with r12). Excluding crisis days, r1's R2 falls to 0.8% (1.1% with r12). Much of the full-sample effect came from the crisis.
  - Recessions vs expansions: R2 6.6% vs 1.0%. The timing strategy using both signals earned 16.79% p.a. (Sharpe 2.10) in recessions and 2.35% p.a. (Sharpe 0.66) in expansions.
  - Timing strategy eta(r1), long or short SPY over the last half-hour by the sign of r1: 6.67% p.a., SD 6.19%, Sharpe 1.08, success rate 54.37%.
  - Timing strategy eta(r1, r12), trading only when both signs agree: 4.39% p.a., Sharpe 0.98, success rate 77.05%.
  - Benchmarks: always long over the last half-hour returned -1.11% p.a.; daily buy-and-hold returned 6.04% p.a. (Sharpe 0.29).
  - Costs, using 3:30 pm bid/ask quotes after July 2001: eta(r1) drops 2.47 points to 4.46% p.a., and eta(r1, r12) drops 1.22 points to 4.30% p.a. The SPY proportional spread settled near 1.2 bp after 2005.
- [PEER] Baltussen, Da, Lammers & Martens, "Hedging demand and market intraday momentum", Journal of Financial Economics 142(1):377-403, 2021 ([paper PDF](https://academicweb.nd.edu/~zda/intramom.pdf); [RePEc](https://ideas.repec.org/a/eee/jfinec/v142y2021i1p377-403.html)).
  - Data: more than 60 futures (equity, bond, commodity, FX), 1974 - May 2020. The return from the previous close to 30 minutes before the close (rROD) predicts the last 30 minutes. Pooled OOS R2 = 2.88%.
  - Equity-index futures by subperiod: first half-hour slope 3.73 (R2 0.53%) in 1974-1999 and 4.97 (R2 1.67%) in 2000-2020. The effect did not weaken over time up to 2020.
  - Equity-index strategies (equal-weighted, Dec 1974 - May 2020, before costs):
    - eta(rONFH): 4.21% p.a., SD 3.95%, Sharpe 1.07, success rate 55%.
    - eta(rONFH, rROD): 5.47% p.a., Sharpe 1.60, success rate 61%.
    - eta(rROD): 6.86% p.a., Sharpe 1.73, success rate 55%.
    - Always long: 0.44% p.a. (Sharpe 0.11). Buy-and-hold: 8.76% p.a. (Sharpe 0.51).
  - The authors say S&P 500 futures keep a positive net Sharpe at a one-tick cost. The predictability partly reverses over the next days and was especially strong in Feb-May 2020.
- [PEER, KOSPI index, non-US] Lai, Lin, Eom & Tsai (2022, Journal of Risk and Financial Management): market intraday momentum results are broadly robust to quoted and effective spreads ([RePEc](https://econpapers.repec.org/RePEc:gam:jjrfmx:v:15:y:2022:i:11:p:523-:d:966717)). Known only from a search-result summary; the paper was not opened.
- [PEER, 16 developed markets] Li, Sakkas & Urquhart, "Intraday time series momentum: Global evidence and links to market characteristics", Journal of Financial Markets 57, 2022 ([RePEc](https://ideas.repec.org/a/eee/finmar/v57y2022ics138641812100001x.html)). Intraday time-series momentum is significant in- and out-of-sample in most countries and is stronger "when liquidity is low, volatility is high, and new information is discrete". Sample period and numbers not extracted.
- [PEER, crude-oil futures] Holmberg, Lönnbark & Lundström, "Assessing the profitability of intraday opening range breakout strategies", Finance Research Letters 10(1):27-33, 2013 ([RePEc](https://ideas.repec.org/a/eee/finlet/v10y2013i1p27-33.html)). The ORB earns returns significantly above zero, with a success rate above a fair game. Numbers not extracted.
- [WP, crude-oil and S&P 500 futures] Lundström, "Day trading returns across volatility states", Umeå Economic Studies No. 861 (2013, revised Mar 2017); Paper II of his 2017 thesis ([RePEc](https://ideas.repec.org/p/hhs/umnees/0861.html); [thesis abstract](https://swopec.hhs.se/umnees/abs/umnees0948.htm)). Average daily ORB returns, sorted by the underlying's volatility state, differ between the highest and lowest states by about 200 bp/day (crude oil) and 150 bp/day (S&P 500). State definitions, costs and OOS status were not verified because the full-text host failed TLS.
- [WP] Zarattini, Barbon & Aziz summarise Lundström (2017) as finding that "the profitability of ORB grows with the volatility of the underlying asset" ([SSRN 4729284 PDF](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)).
- [WP/PRACT, SPY] Zarattini, Aziz & Barbon, "Beat the Market: An Effective Intraday Momentum Strategy for S&P500 ETF (SPY)", Swiss Finance Institute RP 24-97, first version 10 May 2024, revised 3 Feb 2025 ([PDF](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content); [RePEc](https://ideas.repec.org/p/chf/rpseri/rp2497.html)).
  - Rules: SPY, 2007 - early 2024. Enter when price leaves a "noise area" (the average move at the same time of day over the previous 14 days); check every 30 minutes from 10:00; trailing stop at the band or VWAP; flat at the close.
  - Costs: $0.0035/share commission plus $0.001/share slippage. The slippage was measured on more than 1,000 live SPY market orders, about $50M notional.
  - Base version: 178% total, 6.2% p.a., volatility 10.9%, Sharpe 0.61.
  - With the VWAP trailing stop: 9.7% p.a., volatility 7.7%, Sharpe 1.24. The hit ratio fell to 43% because stops were tighter.
  - With sizing scaled to 14-day volatility (max 4x leverage): 1,985% total, 19.6% p.a., volatility 14.3%, Sharpe 1.33, max drawdown 25%, daily hit ratio about 43%, best trade +9.1%, worst trade -2.9%.
  - VIX regime, using VIX at the open with cumulative thresholds (IS): Sharpe about 1.50 for all days (VIX > 6), rising to about 3.50 when VIX > 40, then falling at even higher VIX where observations are few.
  - Noise-band "volatility multiplier" sweep (IS): best risk-adjusted result near 1.5x. Total return falls as the band widens.
- [PRACT] SqueezeMetrics, "Gamma Exposure (GEX)" white paper (Mar 2016, revised Dec 2017): VIX quartiles separate next-day SPX volatility poorly at low levels. The next-day SD of SPX returns is 0.51% after the lowest VIX quartile and 0.66% after the second-lowest ("A VIX of 12 means about the same as 15") ([white paper](https://squeezemetrics.com/download/white_paper.pdf)).

### Inferences
- Volatility conditioning points the same way for index intraday momentum (Gao; Baltussen; Zarattini's SPY study), for futures ORB (Lundström) and across 16 countries (Li et al.). Quiet days carry little or no edge, so a bot that pays costs on every trade gives back most of its edge on quiet days.
- The best-documented gate is same-day activity: first-half-hour volatility and volume, or the Stocks-in-Play opening relative volume (section 6). A prior-day VIX level is a weaker gate, because low VIX readings barely separate next-day volatility (SqueezeMetrics, practitioner).
- High volatility raises average payoff and Sharpe more than it raises win rate. The success and hit rates reported stay at 41-55% for single-signal strategies.

### Gaps
- VIX term structure (VIX/VIX3M backwardation) as a gate for intraday breakouts: no primary source found (search budget exhausted).
- No paper found that tests a VIX filter on single-stock ORB. The Stocks-in-Play paper reports no VIX split.

## 2. Trend: does trading only in the broad-market direction improve single-stock breakout results?

### Takeaway
There is strong peer-reviewed evidence that the index's direction from the previous close through the session persists into the last half-hour, and that this market momentum carries over into individual stocks' late-day returns. I found no published test of a "trade only with SPY" filter on single-stock ORB. Two more points matter: requiring two independent direction signals to agree raised the index success rate from 54% to 77% (on fewer trades), and a stock's own outperformance or underperformance against other stocks tends to reverse in the last 30 minutes.

### Cited Findings
- [PEER] Gao et al. (SPY 1993-2013): the sign of the market's return from the previous close to 10:00 gives a 54.37% success rate for the last half-hour; requiring agreement with the 12th half-hour sign gives 77.05% (trading only on days when the two agree) ([working paper PDF](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf)).
- [PEER] Baltussen et al. (1974-2020 futures): the strongest single predictor is the return from the previous close to 30 minutes before the close (rROD), not the opening move alone. Requiring rONFH and rROD to agree raised the equity success rate to 61% with Sharpe 1.60 ([paper PDF](https://academicweb.nd.edu/~zda/intramom.pdf)).
- [WP] Baltussen, Da & Soebhag, "End-of-Day Reversal" (version dated September 2026; US stocks Jan 1993 - Dec 2024) ([PDF](https://academicweb.nd.edu/~zda/EOD.pdf)).
  - A stock's return over the early part of the day negatively predicts its cross-sectional return over the last 30 minutes. Long-short strategies earn 3.55-6.15 bp/day (8.9%-15.4% annualized, gross); the value-weighted spread is 3.55 bp/day and the equal-weighted spread is 5.81 bp/day (t = 17.75).
  - The effect comes mainly from buying pressure on intraday losers: the losers' decile gained 4.8 bp in the last half-hour, while the winners' decile earned about zero. The authors attribute it to "buy-the-dip" retail buying near the close and to short sellers' risk management, not to liquidity or gamma hedging.
  - In the same regressions, the market-level early-day return "positively predicts stock-level LH, indicating that market intraday momentum spills positively over into stock-level last hour returns".
- [WP, SPY] The SPY momentum strategy's daily returns, regressed on SPY's 5-day RSI at the prior close, give a slope of -3.25 bp per RSI point (p = 0.001). Profits were higher after recent market declines and lower after rallies. The authors read RSI as a rough proxy for dealer gamma ([Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)).
- [WP] The 5-minute ORB on US Stocks in Play (top 20 by relative volume, trading both directions) had beta 0.00 to the S&P 500 and annualized alpha of 35.8% (2016-2023, IS). Trade direction came from the stock's first 5-minute candle, with no market filter ([Zarattini, Barbon & Aziz 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)).
- [PRACT, anecdotal] In the QuantConnect replication thread of the Stocks-in-Play ORB, one user reports that adding momentum filters lowered returns by keeping the strategy out of the market. No numbers are posted ([QuantConnect research 18444](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)).

### Inferences
- For a single-stock short, the market component helps only when the market itself is falling on the day. The stock-specific part (being a relative loser) tends to be bought back into the close. A short-only bot should therefore want SPY's day-to-date return (from the previous close) to be negative, and should be wary of holding idiosyncratic shorts through 15:30-16:00 on days when SPY is not falling.
- The only large win-rate change in this literature comes from requiring two direction signals to agree (Gao: 54% to 77%; Baltussen: 55% to 61%). That is the strongest published basis for a "confirmation" filter, but it was measured on index last-half-hour returns, not on stock breakouts.
- Stocks-in-Play results show that a news-driven, high-relative-volume stock can work without any market filter (beta near 0). A strict market-direction veto may cut good news-driven trades, so an exception for very high relative volume or confirmed catalysts deserves a test.

### Gaps
- No published test of SPY-trend filters (e.g., above or below 50/200-day averages, or SPY's first-30-minute direction) on single-stock ORB results was found. Sector-direction filters were not found either.
- Rosa (2022) finds that index intraday-momentum predictability disappears out of sample (section 6), so market-direction persistence after 2013-2020 is not guaranteed.

## 3. Options hedging and 0DTE: does negative dealer gamma amplify intraday momentum and positive gamma dampen it?

### Takeaway
Yes for the S&P 500 before 2020: market intraday momentum appeared only when estimated dealer gamma was negative. For individual stocks, hedgers' net gamma is negatively related to volatility. At stock level, negative gamma combined with illiquidity produces late-day momentum, and leveraged-ETF rebalancing has a larger effect still. In the 0DTE era (2022+), most studies find dealers net long 0DTE gamma, which dampens volatility and produces short-horizon reversal; one study links higher 0DTE volume to higher volatility.

### Cited Findings
- [PEER] Baltussen et al. (2021 JFE), S&P 500 futures, Jan 1996 - May 2020. Option market makers' net gamma exposure (NGE) comes from OptionMetrics, extended to May 2020 with SqueezeMetrics data ([paper PDF](https://academicweb.nd.edu/~zda/intramom.pdf)).
  - When the previous day's NGE >= 0, the slope of the last-half-hour return on the rest-of-day return is 0.82 (t = 1.03, R2 0.05%), i.e. no momentum.
  - When NGE < 0, the slope is 6.63 (t = 4.78, R2 3.58%).
  - There were 2,930 negative-NGE days and 3,158 positive-NGE days.
  - In a continuous version, the NGE x rROD interaction is -123.04 (t = -3.42): the more negative NGE, the stronger the momentum. Leveraged-ETF rebalancing contributes as well.
- [PEER] Ni, Pearson, Poteshman & White, "Does option trading have mechanical effects on stock prices?", Review of Financial Studies 34(4):1952-1986, 2021. The net gamma of likely delta-hedgers is negatively related to underlying stock volatility ([RePEc](https://ideas.repec.org/a/oup/rfinst/v34y2021i4p1952-1986..html)).
  - Effect sizes from the July-2006 draft (Pearson, Poteshman & White, "Does Option Trading Have a Pervasive Impact on Underlying Stock Prices?", CBOE data 1990-2001; published numbers may differ) ([2006 draft](https://ou.edu/dam/price/Finance/CFS/paper/pdf/pearsonPoteshmanWhite.pdf)):
    - The average daily absolute stock return is 310 bp. A one-SD change in hedgers' net gamma goes with a 37 bp change in absolute return, about 12% of the average.
    - Stocks in the lowest market-maker net-gamma decile move 100 bp more per day in absolute terms than those in the highest decile.
    - The result holds in both halves of the sample, for large and small stocks, and outside expiration week.
- [WP, US stocks] Barbon, Beckmeyer, Buraschi & Moerke, "The Role of Leveraged ETFs and Option Market Imbalances on End-of-Day Price Dynamics", Swiss Institute of Banking and Finance WP 2021/14 (Sept 2021) ([PDF](https://www.alexandria.unisg.ch/server/api/core/bitstreams/5a99db31-0d37-4f86-9502-8cb0f3bff4fe/content)).
  - A large negative (positive) gamma imbalance relative to dollar volume produces significant end-of-day momentum (reversal) in individual stocks. Leveraged-ETF rebalancing has the larger effect, and both effects revert at the next open.
  - Size: a one-SD increase in gamma hedging pressure moves end-of-day returns by -211% of the average last-30-minute return; leveraged-ETF flows move them by +403%. When both sources agree, joint rebalancing adds +/-2.87 bp, against an average close return of 0.24 bp.
  - Strategy (Jan 2012 - Dec 2019, costs not stated in the extract): the decile long-short using both signals earned 11.00% p.a. (Sharpe 5.09, success rate 61.91%) equal-weighted and 6.21% p.a. (Sharpe 3.14, success rate 58.13%) value-weighted.
- [WP, SECONDARY] Barbon & Buraschi, "Gamma Fragility" (rev. 2021): intraday momentum (reversal) in stocks comes from negative (positive) aggregate dealer gamma imbalance interacting with illiquidity. The effect is strongest in the least liquid names, and flash crashes are more frequent and larger on negative-gamma days. No numbers on the page ([paper page](https://abarbon.com/papers/gamma-fragility)).
- [WP, SECONDARY] Adams et al., "Do S&P500 Options Increase Market Volatility? Evidence from 0DTEs", SSRN 5641974 (full author list and date not verified) ([Quantpedia summary](https://quantpedia.com/do-sp500-0dtes-options-increase-market-volatility/); [SSRN](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5641974)).
  - S&P 500 volatility is about 60 annualized bp lower on days with 0DTE trading. This is identified from Tuesday/Thursday expirations before May 2022.
  - Market makers "maintain a positive portfolio net gamma throughout the 0DTE expiration day". A 1 bp rise in hedging needs goes with a 4 bp fall in realized volatility.
  - Higher net gamma predicts lower volatility over the next 10 minutes, stronger E-mini order-flow reversals and negative high-frequency momentum. These effects fade after about 1 hour.
- [WP, SECONDARY] Dim, Eraker & Vilkov (2024), "0DTEs: Trading, Gamma Risk and Volatility Propagation", SSRN 4692190 ([Oxford seminar abstract](https://www.maths.ox.ac.uk/node/67396); [Harbourfront summary](https://harbourfrontquant.substack.com/p/impact-of-zero-dte-options-on-the)).
  - High open-interest gamma in 0DTEs does not propagate past volatility, and aggregate 0DTE gamma is inversely correlated with realized intraday volatility.
  - 0DTE volume shocks do not amplify recent index returns. The return response grew in recent years but stays small, about 0.1 SD of absolute returns.
- [WP, UNVERIFIED] Brogaard, Han & Won (2023), "How Does Zero-Day-to-Expiry Options Trading Affect the Volatility of Underlying Assets?": per a Bloomberg excerpt, a one-SD rise in 0DTE volume goes with almost 14% higher S&P 500 daily volatility ([Bloomberg excerpt via Readwise](https://readwise.io/reader/shared/01hdsk5sncbn8w94mb14gc6w85)). Paper not read.
- [Central-bank staff blog] Bank Underground (Bank of England, Bowen Xiao, 4 Dec 2024) ([post](https://bankunderground.co.uk/2024/12/04/zero-day-options-and-financial-market-vulnerability/)):
  - Studies cited: SSRN 4426358 finds 0DTE trading has a "significantly higher impact on intraday volatility than trading other options". SSRN 4881008 finds more 0DTE trading goes with higher intraday volatility, but market-maker hedging dampens it and can fully offset it.
  - Market data cited: 0DTE was about 49% of S&P 500 options trading, falling to 26% on 5 Aug 2024 against a yearly average of 48%. Cboe put market-maker net 0DTE gamma at 0.04%-0.17% of daily S&P futures liquidity.
- [PRACT, exchange with a commercial interest] Cboe, "0DTEs Decoded" (Mandy Xu, 2 May 2025) ([Cboe](https://www.cboe.com/insights/posts/0-dt-es-decoded-positioning-trends-and-market-impact)):
  - SPX 0DTE volume is "almost 2M contracts a day" (more than 5x in 3 years); retail is about 50-60% of it.
  - Customer flow is "extremely balanced". Net market-maker gamma hedging is "at best, just 0.2% of the SPX daily liquidity". More than 95% of 0DTE trades are long options or spreads.
  - The 2023 Cboe study found no rise in the frequency of large gap moves ([Cboe 2023](https://www.cboe.com/insights/posts/volatility-insights-evaluating-the-market-impact-of-spx-0-dte-options)).
- [PRACT] SqueezeMetrics GEX (Dec 2017) ([white paper](https://squeezemetrics.com/download/white_paper.pdf)):
  - Construction: GEX assumes dealers are long the calls and short the puts in open interest, and is computed as gamma x OI x 100 (x -100 for puts).
  - Claim: the next-day SD of SPX returns is 0.55% after the highest GEX quartile and 0.85% after the second-highest, with volatility rising "exponentially" as GEX falls below zero.
  - Baltussen et al. used SqueezeMetrics data to extend their NGE series, so this vendor series has been used in peer-reviewed work.
- [Undergraduate thesis, weak] Princeton senior thesis (2026): 0DTE trading is related to intraday volatility, but the evidence does not support gamma-hedging feedback as the main channel ([Princeton repository](https://theses-dissertations.princeton.edu/entities/publication/61115cd1-cb09-4a8b-9230-ff488fc2a386)).

### Inferences
- A gamma-regime flag has the best-identified mechanism of any regime filter here. However, the clean result (no momentum when NGE >= 0) ends in May 2020, before 0DTE options became dominant. Since 2022 the evidence says index-level 0DTE dealer gamma is mostly positive or negligible and dampens moves within about an hour. Index-level intraday breakouts may therefore follow through less on calm, positive-gamma days than the pre-2020 papers suggest.
- For single stocks, the published channel runs through stock-level gamma and illiquidity (Barbon et al.; Ni et al.) and through leveraged-ETF rebalancing near the close. Leveraged ETFs and their large underlyings (e.g., semiconductor names held by SOXL) are where late-day momentum on big down days is best documented.
- A cheap proxy needs no options data: recent market declines (low SPY 5-day RSI) coincide with stronger intraday momentum (slope -3.25 bp per RSI point). This matches the idea that dealers turn short gamma after selloffs, but it was tested in one in-sample study.

### Gaps
- No post-2022 replication of Baltussen's NGE split for intraday momentum was found.
- Stock-level gamma numbers from "Gamma Fragility" were not extracted.
- Full texts of Adams et al., Dim-Eraker-Vilkov and Brogaard-Han-Won were not read; their numbers come from summaries.

## 4. Scheduled events: FOMC, CPI, payrolls, pre-FOMC drift, earnings season

### Takeaway
The evidence does not support skipping macro-release days. On the index, intraday momentum and timing profits were two to four times higher on CPI, GDP, Michigan-sentiment and FOMC days (1993-2013). The pre-FOMC upward drift was large in 1994-2011 but reportedly disappeared after 2015. Announcement days carry a higher average index return, a small headwind for shorts. For single stocks, company news is the strongest documented regime: news-driven, high-relative-volume "Stocks in Play".

### Cited Findings
- [PEER] Gao et al., release days vs other days (SPY 1993-2013) ([working paper PDF](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf)).
  - Predictive R2 on release vs non-release days: Michigan sentiment (10:00) 5.5% vs 2.6%; GDP (8:30) 3.0% vs 2.7%; CPI (8:30) 5.0% vs 2.5%; FOMC (2:15 pm) 11.0% vs 2.5%.
  - The paper labels the FOMC events "FOMC minutes released at 2:15 pm", but 2:15 pm was the time of the policy statement, so the label is ambiguous.
  - Timing-strategy return on release vs non-release days:

    | Release | Release days, p.a. (Sharpe) | Other days, p.a. (Sharpe) |
    |---|---|---|
    | Michigan sentiment | 19.09% (3.86) | 6.05% (0.97) |
    | GDP | 14.40% (2.35) | 6.28% (1.01) |
    | CPI | 18.03% (3.11) | 6.10% (0.98) |
    | FOMC | 20.04% | 6.24% (1.01) |
- [PEER] Lucca & Moench, "The Pre-FOMC Announcement Drift", Journal of Finance 70(1), 2015 (NY Fed Staff Report 512, rev. Aug 2013) ([staff report](https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr512.html)).
  - Since 1994, the S&P 500 rose on average 49 bp in the 24 hours (2 pm to 2 pm) before scheduled FOMC announcements (131 meetings, t > 4.5). Other 24-hour windows averaged under 0.5 bp.
  - The pre-FOMC window earned 3.89% p.a. against 0.88% p.a. on all other days, about 80% of realized excess returns since 1994. Holding only in that window gave a Sharpe above 1.1.
  - After the 2:15 pm announcement the S&P 500 was flat on average. Other US macro releases showed no pre-announcement drift. In 1980-1993 the effect was 20 bp.
- [PEER] Kurov, Wolfe & Gilbert, "The disappearing pre-FOMC announcement drift", Finance Research Letters 40, 2021 ([RePEc](https://ideas.repec.org/a/eee/finlet/v40y2021ics1544612320315956.html)). The authors extend the Lucca-Moench sample (Sept 1994 - Mar 2011) through Dec 2019. The drift "essentially disappeared after 2015" for announcements with and without press conferences; reduced uncertainty is the suggested cause.
- [PEER] Savor & Wilson, "How Much Do Investors Care About Macroeconomic Risk? Evidence from Scheduled Economic Announcements", JFQA 48(2):343-375, 2013 ([RePEc](https://ideas.repec.org/a/cup/jfinqa/v48y2013i02p343-375_00.html)). From 1958 to 2009, the average excess return was 11.4 bp on inflation, unemployment and interest-rate announcement days against 1.1 bp on other days. That is over 60% of the annual equity premium, at a Sharpe ratio about 10 times higher.
- [SECONDARY] A later review (Ai, Bansal & Guo, "Macroeconomic Announcement Premium", NBER WP 31923, Nov 2023) is described in a search summary as reporting 10.68 bp vs 0.93 bp for 1961-2023, about 71% of the annual premium on about 44 announcement days. The NBER abstract page I read confirms only the paper and its qualitative claim ([NBER page](https://www.nber.org/papers/w31923)). The 10.68/0.93 figures are UNVERIFIED.
- [WP] Company news: in the Stocks-in-Play ORB (2016-2023, IS), the average trade was -0.02R when first-5-minute relative volume was below 100%, +0.08R above 100% and +0.38R above 30x. The authors describe Stocks in Play as mostly driven by company news ([Zarattini, Barbon & Aziz 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)).
- [WP] Zarattini et al. speculate that the strength of Wednesdays in their SPY strategy "may be linked to significant intraday trends often triggered on" FOMC days. This is not tested ([Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)).

### Inferences
- Skipping CPI, payrolls or FOMC days would, on the index evidence, remove some of the best intraday-momentum days. The 8:30 releases are fully inside the opening range of a bot that enters at 09:45 or later.
- The pre-FOMC long drift is a decayed anomaly (published 2013-2015, gone after 2015). It is no reason to block shorts on FOMC mornings.
- Holding through the 2:00 pm FOMC statement is a separate jump risk. No study found measures its effect on single-stock ORB positions.
- Announcement-day index drift (about +10-11 bp/day historically) is a small headwind for short-only bots compared with the 1-3% daily ranges of the bots' candidates.

### Gaps
- No study found on single-stock ORB results on CPI, payrolls or FOMC days, or on FOMC-afternoon reversals in 2016-2026.
- Earnings-season effects (calendar weeks of heavy reporting) on breakout follow-through: not found. Only the news and relative-volume evidence above applies.
- CPI-day behaviour in 2022-2025, when CPI moved markets strongly: not searched (search budget exhausted).

## 5. Day types and calendar: NR4/NR7, inside days, opening-range width vs ATR, day of week, turn of month, options expiration, half-days

### Takeaway
Only one data source covers prior-day patterns: Zarattini et al.'s SPY momentum study, in-sample. In it, NR4 and NR7 days (prior-day range contraction) improved results; inside days, outside days and days after a "trend day" did not. Day-of-week results conflict across the same authors' studies, which suggests noise. Option-expiration mechanics (hedgers' net gamma, pinning) suppress volatility in optioned stocks, which argues against breakouts on expiration days for heavily optioned names. No evidence was found for opening-range width vs ATR, turn of month or half-days.

### Cited Findings
- [WP] SPY intraday momentum by prior-day pattern (2,620 days, 2007-2024, IS) ([Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)):

  | Prior-day pattern | Days | Avg P&L/day (bp) | t | Hit ratio | Sharpe |
  |---|---|---|---|---|---|
  | Unconditional | 2,620 | 12 | 5.34 | 43% | 1.7 |
  | NR4 | 660 | 22 | 5.14 | 45% | 3.2 |
  | NR7 | 367 | 16 | 3.07 | 43% | 2.5 |
  | Inside day | 260 | 5 | 0.85 | 41% | 0.8 |
  | Outside day | 260 | 7 | 1.05 | 43% | 1.0 |
  | Triangle | 664 | 14 | 3.19 | 43% | 2.0 |
  | Prior trend day | 215 | -2 | -0.24 | 40% | -0.3 |
  | Big tail | 85 | 19 | 1.17 | 47% | 2.0 |
  | Strong/weak close | 422 | 14 | 2.04 | 43% | 1.6 |

  The unconditional Sharpe of 1.7 here differs from the headline 1.33, so the tables may use a different return series.
- [WP] Same study by weekday ([Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)):

  | Day | Avg P&L/day (bp) | t | Hit ratio | Sharpe |
  |---|---|---|---|---|
  | Monday | 9 | 1.84 | 43% | 1.4 |
  | Tuesday | 9 | 2.00 | 42% | 1.4 |
  | Wednesday | 18 | 3.42 | 45% | 2.4 |
  | Thursday | 12 | 2.39 | 43% | 1.6 |
  | Friday | 13 | 2.39 | 44% | 1.7 |

  The authors note that their earlier 5-minute ORB papers found Monday the most profitable day. They also warn that weekday analysis "runs the risk of data-mining".
- [WP] The "Contraction-Expansion principle" is a keyword of Lundström's volatility-state work, but the abstract gives no NR-day numbers ([thesis abstract](https://swopec.hhs.se/umnees/abs/umnees0948.htm)).
- [PEER] Option expiration and pinning. The 2006 draft of Ni et al. notes that, before their work, the only convincing evidence of option trading moving stock prices was at expiration. Ni, Pearson & Poteshman (2005) document closing prices clustering at strike prices on expiration dates, linked to delta-hedgers' net gamma. The volatility-dampening effect of hedgers' net long gamma also holds outside expiration week ([2006 draft](https://ou.edu/dam/price/Finance/CFS/paper/pdf/pearsonPoteshmanWhite.pdf)).
- [WP, SECONDARY] Baltussen, Da & Soebhag cite Baltussen, Terstegge & Whelan (2023) as documenting "strong overnight and intraday reversals at the market level around option expiries" ([EOD paper](https://academicweb.nd.edu/~zda/EOD.pdf)). The 2023 paper itself was not read.
- [WP] Stocks-in-Play ORB by opening-range length (2016-2023, IS) ([Zarattini, Barbon & Aziz 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)):

  | Opening range | Sharpe | Total return | Daily hit ratio |
  |---|---|---|---|
  | 5-min | 2.81 | 1,637% | 48.4% |
  | 15-min | 1.43 | 272% | 44.7% |
  | 30-min | 0.21 | 21% | 42.4% |
  | 60-min | 0.40 | 39% | 42.3% |
  | Equal-weight combo | 1.99 | 234% | — |

### Inferences
- NR4/NR7 on the prior day is the only day-type signal with a high t-statistic. It is plausible under the contraction-then-expansion idea, but it rests on one in-sample SPY study that tested 8 patterns. Treat it as a sizing tilt to be validated, not as an on/off switch.
- Day-of-week filters look overfit: the best day changes between strategies from the same authors (Monday for ORB, Wednesday for momentum).
- On monthly option-expiration Fridays, large, heavily optioned names (and SPY/QQQ) are where pinning and dealer long gamma are most likely to absorb breakouts. That is a reason to test reduced size there, not proof of an effect on ORB.
- Opening-range length matters more than most regime filters in the only single-stock test: longer ranges did much worse.

### Gaps
- Opening-range width relative to ATR (e.g., skip if the OR is under X% or over Y% of daily ATR): no primary study found (search budget exhausted). The QuantConnect replication only swept the universe ATR filter ($0-$2), with Sharpe 1.5-2.7 in 2016 alone ([QuantConnect](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)).
- Turn of month and pre-holiday or half-day sessions: not searched.
- Crabel's original NR4/NR7 statistics: not verified.

## 6. Which regime filters improved out-of-sample results, by how much, and which look overfit?

### Takeaway
Very few regime filters have true out-of-sample evidence. The index intraday-momentum effect had positive OOS R2 through 2013 (Gao) and 2020 (Baltussen), but Rosa (2022) reports that predictability disappears in a later out-of-sample period, and that trading only strong signals beats trading every day. The pre-FOMC drift decayed after publication. The single-stock ORB results that look most impressive (Stocks in Play, VIX buckets, NR4, weekday) are in-sample, with no published post-2023 validation found.

### Cited Findings
- [PEER] Rosa, "Understanding intraday momentum strategies", Journal of Futures Markets 42(12):2218-2234, 2022 ([RePEc](https://ideas.repec.org/a/wly/jfutmk/v42y2022i12p2218-2234.html)). The abstract says that for the strategy where the overnight return predicts the last half-hour, "The predictability disappears in the out-of-sample period". A Markov-switching model finds that "the predictability depends on the strength of the signal", and "a strategy with thresholds delivers higher returns than a strategy that is always active". The sample and OOS period were not verified.
- [PEER] Out-of-sample R2 for the index effect was positive: 1.2-1.8% for SPY 1993-2013 (Gao) and 2.88% pooled across futures to 2020 (Baltussen). Baltussen's 2000-2020 equity subsample was not weaker than 1974-1999 ([Gao WP](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf); [Baltussen PDF](https://academicweb.nd.edu/~zda/intramom.pdf)).
- [PEER] Li, Sakkas & Urquhart (2022): intraday time-series momentum is significant both in- and out-of-sample in most of 16 developed markets ([RePEc](https://ideas.repec.org/a/eee/finmar/v57y2022ics138641812100001x.html)).
- [PEER] The pre-FOMC drift (Lucca-Moench, sample to 2011) disappeared after 2015 (Kurov et al.), a textbook case of post-publication decay ([RePEc](https://ideas.repec.org/a/eee/finlet/v40y2021ics1544612320315956.html)).
- [WP, IS] Stocks-in-Play filter: all eligible stocks returned 29% total (3.2% p.a., Sharpe 0.48, daily hit ratio 41.4%, max drawdown 13%). The top 20 by relative volume returned 1,637% total (41.6% p.a., Sharpe 2.81, daily hit ratio 48.4%, max drawdown 12%, worst day -1.61%).
  - Rules: price > $5; 14-day average volume >= 1M; ATR(14) > $0.50; trade in the direction of the first 5-minute candle; stop at 10% of ATR(14); exit at the close; 1% risk per trade; 4x max leverage; $0.0035/share commission. No slippage is mentioned in the text.
  - "Hit ratio" appears to be the share of positive days, not per-trade win rate: the S&P 500 row shows 54.9% ([Zarattini, Barbon & Aziz 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)).
- [PRACT, weak] The public QuantConnect replication of the Stocks-in-Play ORB covers 2016 only (Sharpe 2.396 vs SPY 0.836; 1,000-stock universe, costs not stated). Commenters claim, without figures, that "The backtest doesn't look good for other years", and one cites a 17% win rate. No verified post-publication (2024-2026) performance was found ([QuantConnect](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)).
- [WP, IS] VIX thresholds, 8 day-type patterns, 5 weekdays and a volatility-multiplier sweep were all tested on the same 2007-2024 SPY sample, without a hold-out ([Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)).

### Inferences
- Most robust (many markets and decades, a mechanism, peer-reviewed): condition on volatility or activity, and on dealer-gamma sign for the index.
- Plausible but in-sample only: relative volume or Stocks in Play, NR4/NR7, the RSI gamma proxy.
- Likely overfit or decayed: weekday filters, VIX > 40 "Sharpe 3.5" (few observations), patterns with under 100 observations (big tail, 85 days), the pre-FOMC long bias, and assuming the 1993-2013 last-half-hour effect still holds unchanged (Rosa).
- Rosa's threshold result supports gating on signal strength (a large first-30-minute move) rather than trading every day.

### Gaps
- No independent, published out-of-sample test of any regime filter on single-stock ORB was found.
- Rosa's numbers (sample, OOS period, threshold rule) were not extracted.

## Implications for the ORB bots

Tailored to the "Strategy at a glance" section of `bot_strategies.md` (effective settings 2026-11-24 to 11-30) ([bot_strategies.md](/home/admin/trading/bot/research_notes/ORB%20win%20rate%20and%20loss%20control/bot_strategies.md)):
- Direction: all three bots trade shorts only (ORB_LONGS=false).
- Opening range and entry: 15-minute OR (09:30-09:45); entries 09:45-11:30 when a 5-minute close is below the OR low, with no buffer and no range-width filter.
- Universe: picked at 09:00 from prior-session range and move (≤6 names), with no opening relative-volume test.
- Regime gate: shorts are vetoed when SPY's last 5-minute close is at or above a VWAP anchored at UTC midnight, which includes pre-market bars. regime.js is not applied; the shadow gate and the beta-cluster cap are log-only.
- Exits:
  - bot b: trailing stop of max(2xATR14 on 5-minute bars, 2% of entry), with no OR stop.
  - bot c: OR-high stop; target min(1.25R, 2xATR14), giving 0.38-0.99R as observed.
  - bot f: OR-high stop; 5R target, in practice a hold to the 15:50 flatten.
- Risk: $50 per trade, max 4 positions, $150 daily-loss kill switch.

### Takeaway
The best-supported regime changes do not raise win rate much. In every momentum study the hit or success rate stays around 41-55%, and the gain comes from avoiding low-payoff days and letting the right days run. The one documented large win-rate lift comes from requiring two independent direction signals to agree (index: 54% to 77%, on fewer trades). For short-only bots the priorities are:
1. Trade only on days with enough volatility and activity.
2. Short only when the market itself is falling from the prior close.
3. Fit exit style to the gamma regime.

Validate each change in shadow or log mode first. Each one was evidenced on the index or in-sample, never on these bots' single-stock shorts.

### Ranked, testable changes (strongest evidence first)

1. Same-day activity and volatility gate (skip or halve size on quiet days).
   - What to test: at 09:45, compute (a) SPY's absolute move from the prior close, or its 09:30-09:45 range, divided by its 14-day average for the same window, and (b) each candidate's 09:30-09:45 volume divided by its 14-day average for the same window (opening relative volume). Skip a short when the stock's relative volume is < 1.0. Halve size when SPY's ratio is < 1.0. Set the thresholds at 1.0 in advance; do not optimise them.
   - Evidence: index predictability rises with same-day volatility (R2 0.6% to 3.3%) and volume (1.1% to 3.1%) [PEER, Gao]. Futures ORB returns rise with volatility state [WP, Lundström]. 16-market evidence [PEER, Li et al.]. Single-stock ORB: -0.02R below relative volume 1.0 vs +0.08R above it [WP, IS].
   - Expected effect:
     - Win rate: little change (hit ratios moved only about 2-7 points across buckets in these studies).
     - Average loss in R: unchanged, since the stops do not change.
     - Number of losing trades: lower on quiet days.
     - Expectancy per trade: higher (the sign of average R flipped across the relative-volume-1.0 line in the only single-stock test).
     - Trade count: lower.
   - Trade-offs: fewer trades slow statistical validation. Wider ranges on active days mean fewer shares at fixed $50 risk. The scanner runs at 09:00 on prior-session data, so this gate must run at 09:45.

2. Short only when SPY is falling on the day, using the published predictor, with two-signal agreement as a variant.
   - What to test: replace or augment the current VWAP veto with "SPY return from the prior close to the decision bar < 0". A second variant also requires "SPY below its 09:30 open". Run both in the existing shadow-gate logging next to the live VWAP gate.
   - Why: the published predictors are measured from the previous close (Gao: close to 10:00; Baltussen: close to 15:30), not from a VWAP that starts at 19:00 ET the evening before.
   - Evidence: [PEER] market day-to-date direction predicts the last half-hour (success rate 54-55%; 61-77% when two signals agree). [WP] market momentum carries over into stocks' last-hour returns, while stock-specific losers are bought back near the close (losers' decile +4.8 bp in the last half-hour). No single-stock ORB test of the filter exists.
   - Expected effect:
     - Win rate: likely up. Two-signal agreement is the only filter in the literature with a large success-rate lift, though on index returns.
     - Average loss: unchanged.
     - Expectancy: up modestly.
     - Trades: fewer.
   - Trade-offs: on down days many candidates break down together, giving correlated shorts. Enforce the log-only beta-cluster cap (2 per day per direction) before relying on this. A hard veto may block news-driven breakdowns that work regardless of the market (Stocks-in-Play beta ≈ 0); consider an exception for opening relative volume ≥ 3-5x, set in advance.

3. Dealer-gamma regime: size and exit style.
   - What to test: a pre-open flag. "Negative-gamma" means SqueezeMetrics GEX < 0 or in its lowest quartile [PRACT data, used in Baltussen's sample extension], or SPY 5-day RSI < 30. "Positive-gamma" means high GEX, or RSI > 70 with low VIX.
     - Negative-gamma days: full size and let winners run (bot b trailing, bot f hold-to-flatten).
     - Positive-gamma days: half size and quick targets (bot c's capped target), or skip shorts.
   - Evidence:
     - [PEER] No index momentum when NGE >= 0 (slope 0.82, R2 0.05%), strong momentum when NGE < 0 (slope 6.63, R2 3.58%), 1996-2020.
     - [PEER] Stock volatility falls with hedgers' net gamma (37 bp per SD; 100 bp decile spread, 2006 draft numbers).
     - [WP] RSI slope -3.25 bp per point (p = 0.001).
     - [SECONDARY] Dealers net long 0DTE gamma since 2022, with reversal and negative momentum within about 1 hour.
   - Expected effect: in a short-only book this removes many shorts in grinding, low-VIX up-markets.
     - Win rate: small change, likely up on positive-gamma days if targets are tightened there.
     - Average win: larger on negative-gamma days with trailing exits.
     - Average loss: can be larger on negative-gamma days through gaps and slippage.
     - Expectancy: up if the regime split holds after 2022.
   - Trade-offs: GEX rests on vendor assumptions (dealers long calls, short puts) that 0DTE-era flow may break (Cboe: flows are "extremely balanced"). The clean evidence ends in 2020. RSI thresholds are arbitrary, so fix them before testing.

4. Macro-event days: do not skip; manage the FOMC 2:00 pm jump.
   - What to test: keep trading on CPI, payroll and GDP days. The 8:30 release sits inside the 09:30-09:45 opening range. On the 8 FOMC days a year, compare in logs "flatten or tighten stops at 13:55" against "hold".
   - Evidence: [PEER] index momentum and timing Sharpe were roughly 2-4x higher on release days (CPI Sharpe 3.11 vs 0.98; FOMC R2 11.0% vs 2.5%; 1993-2013). The pre-FOMC drift is gone after 2015. Announcement days averaged +11.4 bp, a small headwind for shorts.
   - Expected effect: keeping these days preserves high-payoff days. The FOMC rule mainly cuts tail losses (lower average loss on 8 days a year) at the cost of some winners. Win rate is unclear.
   - Trade-offs: too few FOMC days for statistical validation within a year of paper trading. No single-stock evidence exists.

5. Prior-day NR4/NR7 on SPY as a size tilt (not a switch).
   - What to test: size 1.0x normally and up to 1.25-1.5x after an SPY NR4 day (fixed in advance). Optionally compute NR4/NR7 on the stock itself and log it for a later check.
   - Evidence: [WP, IS, one study] NR4 22 bp vs 12 bp unconditional (t 5.14; hit ratio 45% vs 43%); NR7 16 bp. Inside days and post-trend days showed no edge.
   - Expected effect: win rate +~2 points at most (per that study); expectancy up on those days. Larger size also raises the dollar average loss on those days.
   - Trade-offs: multiple-testing risk (8 patterns tested), index-level evidence only.

6. Monthly option-expiration Fridays: reduce size on heavily optioned large caps and ETFs.
   - What to test: halve size on the third Friday for SPY/QQQ-linked ETFs and mega-caps. Log breakout follow-through on opex days against other days.
   - Evidence: [PEER] hedgers' net long gamma lowers stock volatility; strike pinning at expiration (Ni-Pearson-Poteshman 2005, as cited). [SECONDARY] Market-level reversals around option expiries (Baltussen, Terstegge & Whelan 2023, not read).
   - Expected effect: fewer failed breakdowns on pinned names, so average loss count falls. Size of the effect unknown.
   - Trade-offs: without options open-interest data the bot cannot tell which names are pinned.

7. Earlier exit for shorts that are stock-specific losers on days when SPY is not falling.
   - What to test: for bot b and bot f (which hold toward 15:50), close shorts at 15:30 when SPY's return from the prior close is ≥ 0. Keep holding to 15:50 when SPY is down on the day.
   - Evidence: [WP, 1993-2024] cross-sectional end-of-day reversal: 3.55-6.15 bp/day long-short; intraday losers +4.8 bp in the last half-hour, from retail dip-buying and short covering. Market momentum carries over positively to stocks. [WP] At stock level, leveraged-ETF and negative-gamma flows produce late-day momentum on joint selling days.
   - Expected effect: small. A few bp per position is under $3 on $5,000 notional. Fewer late-day give-backs; the win rate of held trades rises slightly.
   - Trade-offs: cuts some trend-day winners; the evidence is gross of costs.

8. Half-days: operational, not evidence-based.
   - "Strategy at a glance" records that the 11-27 session (13:00 close) still flattened at a fixed 15:50 in the version that ran live. The new code uses min(15:50, next_close - 10).
   - What to do: confirm in logs on the next half-day, and consider stopping new entries by about 11:00 on those days.
   - No academic evidence on ORB in shortened sessions was found.

### What not to do (evidence says overfit or decayed)
- Weekday filters: the best weekday flips between strategies from the same authors.
- Long bias or short vetoes based on the pre-FOMC drift: decayed after 2015.
- VIX-threshold switches tuned on extremes (VIX > 40 rests on few observations).
- Patterns with under ~100 historical observations.
- Treating 1993-2013 last-half-hour predictability as a fixed edge (Rosa 2022: it vanishes out of sample).
- Optimising any threshold on the bots' own short history: the 27 post-migration trades cannot separate these effects. Set thresholds before testing and judge them on shadow logs over months.

### Gaps
- None of these filters has been tested on single-stock short-only ORB with a 15-minute opening range. All expected effects above are directional inferences from index, futures or in-sample studies, not measured on these bots.
- Missing evidence (search budget exhausted): VIX term structure, opening-range width vs ATR, turn of month, half-day sessions, CPI days in 2022-2025, and post-2023 out-of-sample performance of the Stocks-in-Play ORB.
