# ORB core evidence: published studies of opening-range-breakout day trading (US stocks/ETFs first)

**Status.** Complete as of 2026-11-30.

**How the research ended.** The web-search budget ran out in the final phase, so some leads remain unverified; they are listed under each Gaps section.

**Where the numbers come from.**
- Every number below was read in the cited source.
- Primary PDFs were read in full for these studies:
  - Zarattini/Barbon/Aziz 2024
  - Zarattini & Aziz 2023 (April 2023 version)
  - Zarattini/Aziz/Barbon 2024/25
  - Holmberg et al. (working-paper version)
  - Lundström 2017
  - Cekirdekci & Iliev 2010
  - Baltussen et al. 2021
- Practitioner pages were read via a fetch-and-summarize tool, so their figures are relayed as reported.

**Evidence labels.**

| Label | Meaning |
|---|---|
| [PEER] | Peer-reviewed journal |
| [WP] | Working paper with data (SSRN, university series) |
| [STUDENT] | Undergraduate project |
| [PRACT] | Practitioner blog, forum, or vendor replication; weak evidence |
| [BOOK] | Trading book |

**Key caveat.** The three headline US ORB/intraday-breakout papers all come from one author group, Zarattini/Aziz/Barbon. That group is affiliated with Concretum Research, Peak Capital Trading and Bear Bull Traders, which are commercial trading and education firms. All three papers are in-sample backtests.

## Q1. Which studies test ORB strategies, with what rules, universes, periods and results?

### Takeaway
Only one study tests ORB at scale on US single stocks: Zarattini, Barbon & Aziz (2024), with about 7,000 stocks from 2016 to 2023.
- A plain 5-minute ORB across all liquid stocks barely makes money after commission: Sharpe 0.48, 3.2% a year.
- Restricting it to the top 20 "stocks in play", ranked by opening relative volume, reports Sharpe 2.81 and 41.6% a year.
- That result is net of commission only. There is no slippage, no out-of-sample test, and no independent replication over a long period.

The academic ORB papers test open ± threshold breakouts on daily OHLC futures data (Holmberg et al. 2013 [PEER]; Lundström 2013/2017 [WP]). They find:
- profits concentrated in high-volatility periods;
- results that are "not robust to time";
- costs that consume most of the S&P 500 edge.

Independent replications from 2026 [PRACT] reproduce the gross edge of the QQQ-style 5-minute ORB at about +0.12–0.13R per trade, but find roughly zero or negative net results after spreads and slippage.

### Cited Findings

**Comparison table** (only numbers found in the sources; "n/r" = not reported):

| Study (label) | Market, sample | Range / entry | Stop | Exit | Costs assumed | Win rate | Return / edge | Sharpe | MDD | Out-of-sample / replication | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Zarattini, Barbon & Aziz 2024, stocks in play [WP] | All US stocks (~7,000), 2016–2023 | 5-min range; side set by first candle; buy/sell-stop at range high/low; RV ≥ 100%, top 20 by RV | 10% of 14-day ATR | End of day (EoD) | $0.0035/share; no slippage stated | Daily 48.4%; trade-level 17–24% for the best 25 stocks | 1,637% total, 41.6%/yr | 2.81 | 12% | None; in-sample | [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content) |
| Same paper, base version (no RV filter) [WP] | Same | 5-min range, all filtered stocks | 10% ATR | EoD | Same | Daily 41.4% | 29% total, 3.2%/yr | 0.48 | 13% | None | [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content) |
| Zarattini & Aziz 2023, QQQ [WP] | QQQ, Jan 2016 – Feb 17, 2023 | First 5-min candle sets side; enter at 9:35 open (no breakout needed) | Opposite extreme of first candle (1R) | 10R or EoD | $0.0005/share; no slippage | 24% | +0.13R/trade; 675% total | 1.12 | n/r in version read | Net ≈ 0 in the 2026 NQ replication | [PDF](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf) |
| Zarattini, Aziz & Barbon 2024/25, "Beat the Market" [WP] | SPY, May 2007 – Apr 2024 | Noise-band breakout, checked every 30 min from 10:00 | max(band, VWAP) trailing stop | EoD | $0.0035/share + $0.001/share slippage | Trades 37%; days 43% | 9.7%/yr (1x); 19.6%/yr (volatility-targeted) | 1.24 / 1.33 | 12% / 25% | Authors' own update positive through Jan 2025; 2016–17 negative | [paper](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content) |
| Holmberg, Lönnbark & Lundström 2013 [PEER] | Crude oil futures, 1983–2011, daily OHLC | Open ± ρ, with ρ a normal-tail quantile of the sample (set after the fact) | None | Close | Zero (0.08% round trip estimated, not deducted) | 54–80% | ≈0.14–0.52% per trade | n/r | n/r | Profits only in 2001–2011 | [WP PDF](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845) |
| Lundström 2013/2017 [WP] | Crude oil and S&P 500 futures, 1991–2010/11 | Open ± ρ, both sides ("long strangle") | Opposite threshold | Close | 3 bp (S&P) / 8 bp (crude) round trip tested | S&P 49–53%; crude 57–67% | S&P +4–6 bp/day gross; net 1.35%/yr at ρ = 0.5% (buy-and-hold 2.12%) | Annual mean/SD 0.09 net (S&P, ρ = 0.5%) | Worst year −14.2% net (S&P, ρ = 0.5%) | Fixed ρ applied 1991 onward, after Crabel's 1990 publication | [PDF](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf) |
| Cekirdekci & Iliev 2010 [STUDENT] | 250 US stocks (22 reported), 2005–2010 | 30-min range + filters; trade after 10:00 | Range-high/low stops tested; they hurt | EoD | $8 per trade | Basic: winners ≈ losers in number | Final in-sample profit factor 1.45; ROI 131.9% vs buy-and-hold 92.9% | n/r | n/r | Selection-biased, in-sample | [PDF](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf) |
| Tsai et al. 2019 [PEER] | DJIA, S&P, Nasdaq, HSI, TAIEX index futures, 2003–2013, 1-min | "Timely" ORB; range timed to underlying stock-market open | n/r in summary | n/r in summary | n/r | n/r | >8%/yr in all five markets (p < 3%); TAIEX ≈20.28%/yr | n/r | n/r | n/r | [NTU record](https://scholars.lib.ntu.edu.tw/entities/publication/d69ecf33-892c-4f8a-9a88-2af1bcc4efcd/details) |
| Krueger 2026, MQL5 [PRACT] | NQ, SPX, Dow, DAX, FTSE CFDs, 2015 – Jun 2026 | QQQ-paper rules unchanged | First-candle extreme | 10R or close | Spread + slippage in points | Gross 20.1–23.2% | Gross +0.048 to +0.131R; net −0.081 to +0.002R | n/r | n/r | 2021–2026 ≤ +0.06R on NQ | [MQL5](https://www.mql5.com/en/blogs/post/776235) |
| Fortuna 2026, TradingEdge Journal [PRACT] | ES and NQ futures 1-min, 2010–2026 | 480 variants (5/15/30/60-min ranges; breakout and fade) + one published "PDF" variant | Opposite side / midpoint / 1.4×ATR | 1R, 2R, or close | 0.62 pt (ES) / 0.79 pt (NQ) round trip | 37% (ES 5-min PDF variant) | ES 5-min: −0.23R net 2010–2024; −0.02R Jan 2025 – May 2026 | n/r | n/r | 0 of 480 variants survived a multiple-testing correction | [TradingEdge](https://tradingedgejournal.com/blog/opening-range-breakout-futures-backtest/) |
| TraderPier 2026 [PRACT, vendor] | SPY, QQQ, IWM, AAPL, MSFT; Mar 2024 – Sep 2026 | 30-min range; 5-min close beyond it | Opposite side | 5 min before close | $0.005/share + $0.01/share slippage | n/r | SPY +8.1% (buy-and-hold +46.4%); QQQ +19.8% (+65.8%); IWM −12.8%; AAPL −7.5%; MSFT +2.5% | n/r | Largest drops −8.1% to −26.1% | Beat buy-and-hold on none of five | [TraderPier](https://traderpier.com/backtesting/strategies/opening-range-breakout) |
| QuantConnect forum replication [PRACT] | Top 1,000 liquid US stocks; 2016 | Stocks-in-play rules (RV > 1, top 20) | ATR multiple | EoD | Not stated | Commenter: "17% win rate" | n/r | 2.396 (2016) | n/r | Users say it "doesn't look good for other years" | [QuantConnect](https://www.quantconnect.com/forum/discussion/18444/opening-range-breakout-for-stocks-in-play/) |
| Papers With Backtest 2026 [PRACT] | Replication of the QQQ paper; rules and costs not stated | — | — | — | — | n/r | n/r | −0.06 (2010–2026); −0.84 over ~11 months after publication | n/r | Out-of-sample negative | [PwB](https://paperswithbacktest.com/strategies/orb-trading-strategy) |

**A. Zarattini, Barbon & Aziz (2024), "A Profitable Day Trading Strategy For The U.S. Equity Market"** [WP]. Swiss Finance Institute Research Paper 24-98 / SSRN 4729284, version dated Feb 16, 2024. Sources: [full text](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [IDEAS record](https://ideas.repec.org/p/chf/rpseri/rp2498.html).
- **Data:** all NYSE and Nasdaq stocks, Jan 1, 2016 to Dec 31, 2023, about 7,000 names. Daily data from CRSP (survivorship-bias-free); intraday data from IQFeed, left unadjusted. — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Filters:** open above $5; 14-day average volume of at least 1,000,000 shares; 14-day ATR above $0.50. — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Side:** set by the first 5-minute candle (9:30–9:35 ET).
  - Bullish candle: buy-stop at the 5-minute high; long trades only.
  - Bearish candle: sell-stop at the 5-minute low; short trades only.
  - Doji (open equals close): no trade.
  — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Stop and exit:** stop at 10% of the 14-day ATR from the fill; otherwise exit at 16:00. No profit target. — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Sizing and costs:** 1% of capital at risk per trade; leverage capped at 4x; starting capital $25,000; commission $0.0035 per share. The paper states no slippage assumption. — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Base version, all filtered stocks (Table 1):** total return 29%, IRR 3.2%, volatility 6.6%, Sharpe 0.48, daily hit ratio 41.4%, max drawdown 13%, worst day −0.8%, alpha 3.3%, beta 0.01. The S&P 500 over the same period returned 198% (14.2%/yr), with Sharpe 0.78 and max drawdown 34%. — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Relative volume (RV)** is first-5-minute volume divided by the average first-5-minute volume of the prior 14 days. Average net PnL per trade by RV (Fig. 4):
  - RV below 100%: −0.02R.
  - RV above 100%: +0.08R.
  - RV above 30x: +0.38R.
  — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Main result, RV ≥ 100% and top 20 by RV (Table 2):** total return 1,637%, IRR 41.6%, volatility 14.8%, Sharpe 2.81, daily hit 48.4%, max drawdown 12%, worst day −1.61%, alpha 35.8% a year, beta 0.00. — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Trade-level win ratios (Tables 4–5):**
  - The 25 best 5-minute-ORB stocks won only 17–24% of trades (NVDA +309R at 19%, TSLA +183R at 18%, DDD +385R at 21%).
  - The 25 worst won 10–15% (CMC −154R at 12%).
  — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Authors' robustness claim:** they say the parameters were "minimal and based on economic rationale rather than retrospective optimization". The paper has no out-of-sample period. — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)

**B. Zarattini & Aziz (2023), "Can Day Trading Really Be Profitable? Evidence of Sustainable Long-term Profits from Opening Range Breakout (ORB) Day Trading Strategy vs. Benchmark in the US Stock Market"** [WP]. SSRN 4416622, first published April 10, 2023.
- SSRN refused automated access ([SSRN record](https://papers.ssrn.com/abstract=4416622)). The text was read from the April 2023 version at [wealth-lab.com](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf).
- **Data:** QQQ and TQQQ, Jan 1, 2016 to Feb 17, 2023, Interactive Brokers data, backtested in MATLAB. — [PDF](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **Rules:**
  - The first 5-minute candle sets the side; entry at the open of the second 5-minute candle, so no break of the range is required.
  - Stop at the low (long) or high (short) of the first candle; that distance is 1R.
  - Target 10R, otherwise exit at the close.
  - 1% risk per trade, 4x maximum leverage, $25k start.
  - Commission $0.0005 per share; "We assumed no slippage in fills."
  — [PDF](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **QQQ results:**
  - $25k grew to $192,806, a 675% total return.
  - Alpha 33% a year (p = 0.0025); beta not significant.
  - 1,795 trades, 51% long and 49% short.
  - Sharpe 1.12; stated annualized return 31%.
  - **Win rate 24%; average +0.13R per trade.**
  — [PDF](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **Leverage cap:** about 60% of trades were sized roughly 40% below the 1%-risk size because of the 4x cap. Without the cap the return would have been 1,630%. — [PDF](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **TQQQ:** 1,485% total (the summary says 1,484%), alpha 47%, Sharpe 1.18, 46% a year, average +0.18R. — [PDF](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **Stop and target sensitivity:**
  - Tested stops as fractions of the 14-day ATR, and targets of 1R–10R or EoD.
  - The best average R came from a **5%-of-ATR stop with an EoD exit**.
  - TQQQ with that stop showed +9,350%.
  - The authors themselves call this possibly unrealistic: the stop was about $0.08 wide and slippage was not modelled.
  — [PDF](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **Later revisions:** sources disagree on when the paper was revised.
  - Search snippets gave either Apr 21, 2025 or Sept 2025.
  - Papers With Backtest says it was "published September 2025".
  - QuantInsti notes that the tested rule is "a more simplistic version" of ORB, not a true breakout.
  - The revised text was not read.
  — [PwB](https://paperswithbacktest.com/strategies/orb-trading-strategy); [QuantInsti](https://www.quantinsti.com/articles/opening-range-breakout-strategy/)

**C. Zarattini, Aziz & Barbon (2024/2025), "Beat the Market: An Effective Intraday Momentum Strategy for S&P500 ETF (SPY)"** [WP]. Swiss Finance Institute Research Paper 24-97; first version May 10, 2024; version read dated Feb 3, 2025. Sources: [full text](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content); [SFI page](https://www.sfi.ch/fr/publications/n-24-97-beat-the-market-an-effective-intraday-momentum-strategy-for-s-p500-etf-spy).
- **Rules:**
  - σ is the average absolute move from the open to each clock time over the prior 14 days.
  - Bands: upper = max(Open, prior Close) × (1+σ); lower = min(Open, prior Close) × (1−σ).
  - Signals are checked only at HH:00 and HH:30, so the first possible entry is 10:00.
  - Positions close at the close, or reverse when price crosses the opposite band.
  - Improved stop: long = max(upper band, VWAP); short = min(lower band, VWAP).
  - Volatility-targeted sizing aims at 2% daily, with a 4x cap.
  — [paper](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- **Costs:** commission $0.0035 per share plus slippage $0.001 per share. The slippage figure comes from more than 1,000 live SPY market orders (over $50M notional, April 2024): mean about $0.001, median $0.0005. — [paper](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- **Results:**

  | Version | Total | IRR | Vol | Sharpe | Daily hit | MDD | Worst day |
  |---|---|---|---|---|---|---|---|
  | Opposite-band stop, 1x | 178% | 6.2% | 10.9% | 0.61 | 54% | 21% | −10.3% |
  | Band + VWAP stop, 1x | 380% | 9.7% | 7.7% | 1.24 | 43% | 12% | −4.8% |
  | Band + VWAP, volatility-sized | 1,985% | 19.6% | 14.3% | 1.33 | 43% | 25% | n/r |
  | SPY buy-and-hold | 227% | 7.2% | — | 0.45 | — | 56% | — |

  — [paper, Tables 1–3, A1](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- **Trade level (Table 4):**
  - Opposite-band stop: 5,494 trades, 53% hit rate, $0.10 per share on average.
  - Band + VWAP stop: 7,668 trades, 37% hit rate, $0.09 per share.
  - Worst trade −2.9%, best +9.1% (volatility-sized version).
  — [paper](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- **Conditioning results:**
  - **By VIX at the open:** Sharpe about 1.50 overall and about 3.50 when VIX exceeds 40.
  - **NR4 days** (narrowest range of the last 4 days): 660 days, +22 bps a day, t = 5.14, Sharpe 3.2.
  - **All days:** +12 bps a day, t = 5.34.
  - **Day after a "trend day":** −2 bps, t = −0.24.
  - **Prior 5-day RSI of SPY** (regressed against daily returns): coefficient −3.25 (p = 0.001), so returns were higher after market weakness.
  - **Volatility multiplier:** a band multiplier of about 1.5 gave the best Sharpe.
  — [paper](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- **Authors' FAQ:**
  - Both long and short legs were profitable, with longs slightly more.
  - A VWAP-only stop had Sharpe 1.17 vs 1.35 for band + VWAP (May 2007 – Dec 2024).
  - On 33 futures (2007 – Sep 2024), only 2 were negative. Average Sharpe was 0.60; a diversified portfolio reached 1.65. By market: S&P 500 1.32, Nasdaq 1.23, MidCap 400 0.80, Russell 0.45.
  — [paper FAQ](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)

**D. Holmberg, Lönnbark & Lundström (2013), "Assessing the profitability of intraday opening range breakout strategies"** [PEER]. Finance Research Letters 10(1):27–33, DOI 10.1016/j.frl.2012.09.001. Sources: [IDEAS](https://ideas.repec.org/a/eee/finlet/v10y2013i1p27-33.html); working-paper version, Umeå Economic Studies 845 (Aug 23, 2012): [abstract](https://swopec.hhs.se/umnees/abs/umnees0845.htm), [PDF](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845).
- The journal version is paywalled; the numbers below come from the working paper. — [WP PDF](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)
- **Data:** crude oil futures from Commodity Systems Inc., Mar 30, 1983 to Jan 26, 2011, 6,976 days of daily OHLC. — [WP PDF](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)
- **Rule:**
  - Enter at Open × (1 ± ρ), where ρ = μ̂ + σ̂·q_α, estimated on the sample itself (so the thresholds are set after the fact).
  - Exit at the close; no stop or target.
  - Zero costs and perfect fills.
  — [WP PDF](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)
- **Full-sample results (Table 2).** Returns are read as percent per trade; the paper's ρ and return descriptives are in percent.

  | α | Side | Trades | Win rate | Average return |
  |---|---|---|---|---|
  | 10% | Long | 738 | 60.6% | 0.20 |
  | 10% | Short | 826 | 54.2% | 0.14 |
  | 1% | Long | 188 | 61.2% | 0.26 |
  | 1% | Short | 224 | 62.1% | 0.24 |
  | 0.1% | Long | 80 | 71.3% | 0.40 |

  All p-values ≤ 0.015. — [WP PDF](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)
- **Sub-periods:**
  - 1983–1992: mostly insignificant.
  - 1992–2001: weak; shorts insignificant or negative at tight thresholds.
  - 2001–2011: strong. Long at α = 10%: 245 trades, 66.1% wins, 0.28. Long at α = 1%: 50 trades, 80% wins, 0.52.
  - The authors call the finding "not robust to time", driven by the most volatile period.
  — [WP PDF](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)
- **Costs:** estimated at 0.04% per side but not deducted. — [WP PDF](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)

**E. Lundström (2013, revised 2017), "Day trading returns across volatility states"** [WP]. Umeå Economic Studies 861 (June 17, 2013; revised June 12, 2014 and March 3, 2017); also Paper II of his 2017 licentiate thesis. Sources: [abstract](https://swopec.hhs.se/umnees/abs/umnees0861.htm); [PDF](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf); [thesis](https://swopec.hhs.se/umnees/abs/umnees0948.htm).
- **Data:** crude oil futures (Jan 2, 1991 – Jan 26, 2011) and S&P 500 futures (Jan 2, 1991 – Nov 29, 2010), daily OHLC during US hours. The sample deliberately starts after Crabel's 1990 publication. — [PDF](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
- **Rule:** buy-stop at Open × (1+ρ) and sell-stop at Open × (1−ρ). The opposite threshold acts as the stop, so the maximum loss is 2ρ. Exit at the close. — [PDF](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
- **By volatility decile (in-sample, ρ = 0.5%):**
  - Returns are significantly negative in the low deciles (τ ≤ 3) and significantly positive in the high deciles (τ ≥ 7).
  - Top-minus-bottom difference: about 200 bp a day for crude and about 150 bp a day for the S&P 500.
  — [PDF](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
- **Fixed ρ, without knowing the volatility state in advance (no costs):**

  | Market | ρ | Trades | Win rate | Avg per day | p |
  |---|---|---|---|---|---|
  | S&P 500 | 0.5% | 3,314 | 49% | 4 bp | 0.006 |
  | S&P 500 | 1.0% | 1,572 | 53% | 6 bp | 0.027 |
  | S&P 500 | 1.5% | 749 | 52% | 6 bp | 0.18 |
  | S&P 500 | 2.0% | 368 | 52% | 6 bp | 0.49 |
  | Crude oil | 0.5% | 2,827 | 57% | 13 bp | <0.001 |
  | Crude oil | 2.0% | 189 | 67% | 36 bp | 0.0001 |

  — [PDF, Table 2](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
- **After costs** (3 bp round trip a day for S&P, 8 bp for crude, from the author's own Interactive Brokers trading in 2010):
  - S&P, ρ = 0.5%: mean annual return 1.35% (mean/SD 0.09), worst year −14.2%, versus buy-and-hold 2.12%.
  - S&P terminal wealth fell 80%, 47%, 49% and 64% (ρ = 0.5%, 1.0%, 1.5%, 2.0%) versus the no-cost case.
  — [PDF, Table 4](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
- **Forecasting volatility did not help.** ARCH/GARCH forecasts did not improve results. Expansion days "tend to come unexpectedly after a number of contraction days" and rarely occur two days in a row. — [PDF](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
- **Author's conclusion:** profitability is "not robust to time". A trader who starts after a crisis "could take a long time, sometimes years," to profit. — [PDF](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)

**F. Cekirdekci & Iliev (2010), "Trading System Development: Trading the Opening Range Breakouts"** [STUDENT]. WPI Interactive Qualifying Project, Apr 29, 2010, advisor Prof. M. J. Radzicki. Sources: [Digital WPI](https://digitalcommons.wpi.edu/iqp-all/1450/); [PDF copy](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf).
- **Setup:** 30-minute opening range; TradeStation; 250 stocks; Apr 21, 2005 to Apr 21, 2010; $25,000 per trade; $8 commission per trade. — [PDF](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf)
- **Selection bias:** results are reported only for the 22 of 250 stocks "that perform well". — [PDF](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf)
- **Basic ORB on those 22 stocks:**
  - 15 of 22 were profitable, with about as many losing trades as winners.
  - Average ROI 26.5% vs buy-and-hold 92.19%.
  - **Shorts lost money on 13 of 22 stocks** (short profit factor 0.94).
  — [PDF](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf)
- **Filters:**
  - "Buy-easier/sell-easier day" filter (based on the prior day): profit factor 1.05 → 1.26 with 40% fewer trades.
  - Volume filter (bar volume at least 1.3× the 10-bar average): net profit +37.9% with 10.75% fewer trades, "mostly the losing ones".
  — [PDF](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf)
- **Exits and stops:**
  - The EoD exit had the highest profit and profit factor but the lowest percent profitable.
  - An ATR-ratchet exit had the highest win rate, but its average loss exceeded its average win by $0.10.
  - Range-high/low stops cut average net profit by 7.63%; a "V-box" stop cut it by 9.71%.
  — [PDF](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf)
- **Final in-sample system:** all 22 stocks profitable, profit factor 1.45. — [PDF](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf)

**G. Tsai, Wu, Lei, Wu, Ho & Wang (2019), "Assessing the Profitability of Timely Opening Range Breakout on Index Futures Markets"** [PEER]. IEEE Access 7, DOI 10.1109/ACCESS.2019.2899177. Sources: [Crossref](https://api.crossref.org/works/10.1109%2FACCESS.2019.2899177); [NTU record](https://scholars.lib.ntu.edu.tw/entities/publication/d69ecf33-892c-4f8a-9a88-2af1bcc4efcd/details).
- The sources disagree on two details:
  - **Pages:** Crossref gives 32061–32071; the NTU record gives 160–170.
  - **Authors:** Crossref also lists Jia-Hao Syu; the NTU record omits him.
- Tsai et al. propose "timely" ORB (TORB). It uses 1-minute data for DJIA, S&P 500, Nasdaq, HSI and TAIEX futures from 2003 to 2013, with the range timed to the underlying stock-market open.
  - All five markets earned more than 8% a year (p < 3%); TAIEX about 20.28%.
  - The best "probing time" was relatively short for US markets.
  — [NTU record](https://scholars.lib.ntu.edu.tw/entities/publication/d69ecf33-892c-4f8a-9a88-2af1bcc4efcd/details)
- According to Zarattini et al.'s summary, the most significant profits came with ranges within 5 minutes of the open, and no stop or target was used. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)

**H. Syu/Wu/Ho group, Taiwan index futures** [conference papers]
- "Modified ORB Strategies with Threshold Adjusting on Taiwan Futures Market" (CIFEr 2019). — [dblp](https://dblp1.uni-trier.de/rec/conf/cifer/SyuWLH19.html)
- "Threshold-Adjusted ORB Strategies with Genetic Algorithm and Protective Closing Strategy on Taiwan Futures Market" (ICASSP 2020). — [dblp](https://dblp.org/rec/conf/icassp/SyuWCH20)
- Zarattini et al. cite Wu, Syu, Lin & Ho (2021), "Evolutionary ORB-based model with protective closing strategies". Per that summary:
  - Taiwan index futures, 2007–2018.
  - Adding a **profit target was "detrimental"** to profitability.
  - A **stop loss improved it**.
  - I could not confirm the venue or the numbers.
  — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)

**I. Crabel (1990), *Day Trading with Short Term Price Patterns and Opening Range Breakout*** [BOOK]. Traders Press, Greenville SC; the bibliographic details are confirmed in Holmberg et al.'s reference list. — [Holmberg et al. WP](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)
- Crabel's "range" was the open plus or minus a distance based on prior days' volatility. It did not use intraday bars, and it was tested on futures. So the "ORB" of the academic papers (D, E) is an open-anchored volatility breakout, not an n-minute high/low breakout. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- Crabel introduced the Contraction–Expansion principle. — [Holmberg et al. WP](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)

**J. Related mechanism evidence (not ORB): Baltussen, Da, Lammers & Martens (2021), "Hedging demand and market intraday momentum"** [PEER]. Journal of Financial Economics 142:377–403. — [DOI](https://doi.org/10.1016/j.jfineco.2021.04.029)
- Across more than 60 futures from 1974 to 2020, the return before the last 30 minutes predicts the last 30 minutes "everywhere". — [DOI](https://doi.org/10.1016/j.jfineco.2021.04.029)
- The effect is present in both the 1974–1999 and 2000–2020 subsamples. — [DOI](https://doi.org/10.1016/j.jfineco.2021.04.029)
- It is linked to gamma hedging by options and leveraged-ETF market makers. Momentum exists when market makers' net gamma exposure is negative and strengthens as it becomes more negative. — [DOI](https://doi.org/10.1016/j.jfineco.2021.04.029)

### Inferences
- **The US single-stock evidence rests on one paper.** It says the edge comes almost entirely from *which* stocks are traded (opening relative volume), not from the breakout rule itself, since the unfiltered rule had Sharpe 0.48.
- **The QQQ gross edge replicates.** Its +0.13R per trade matches the independent NQ replication's +0.131R gross almost exactly. That suggests the signal is real but small, and that execution costs relative to R decide whether it is tradeable.
- **"ORB" means two different things in this literature:**
  - Crabel-style open ± volatility threshold, tested in the academic futures papers.
  - First-n-minute high/low breakout, used in the Zarattini papers and the bots.
  - Results should not be pooled across the two definitions.

### Gaps
- **Crabel (1990):** no statistics verified; the book is not online.
- **Wu et al. (2021):** venue and numbers not confirmed.
- **Tsai et al. (2019):** costs, stop and exit details, and the range length used not confirmed from the primary text.
- **Revised SSRN versions:** the 2025 revisions of the QQQ paper and any revision of the stocks-in-play paper were not read.
- **arXiv preprint:** a 2026 preprint on Micro E-mini Nasdaq-100 ORB (947 days, 2021–2025) appeared only in a search snippet; results unverified.
- **Non-US stocks and crypto:** no ORB studies were found or verified before the search budget ran out.

## Q2. How do results change with opening-range length and universe?

### Takeaway
In the only large US-stock test, a 5-minute range on stocks in play clearly dominates. Universe choice matters more than range length: across all liquid stocks the strategy is roughly break-even, while on high-RV stocks it is strongly positive in-sample. The index-futures literature also favours very short probing windows for US markets. Practitioner tests of 30-minute ORBs on liquid ETFs and mega-caps (2024–2026) underperformed buy-and-hold after costs.

### Cited Findings
- **Stocks in play by range length** (RV ≥ 100% measured over the same window; Table 3) — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content):

  | Range | Total return | IRR | Sharpe | Daily hit | MDD |
  |---|---|---|---|---|---|
  | 5-min | 1,637% | 41.6% | 2.81 | 48.4% | 12% |
  | 15-min | 272% | 17.4% | 1.43 | 44.7% | 11% |
  | 30-min | 21% | 2.3% | 0.21 | 42.4% | 35% |
  | 60-min | 39% | 4.1% | 0.40 | 42.3% | 21% |
  | Equal-weight combo | 234% | 15.8% | 1.99 | 47.3% | 7% |

- **Universe effect:**
  - Same rules without the RV filter: Sharpe 0.48.
  - By RV: below 1x, −0.02R per trade; above 1x, +0.08R; above 30x, +0.38R.
  — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Index futures:** the best probing time was "relatively short" for US index futures. — [NTU record of Tsai et al.](https://scholars.lib.ntu.edu.tw/entities/publication/d69ecf33-892c-4f8a-9a88-2af1bcc4efcd/details)
- **Single index ETF (QQQ), 5-minute:** Sharpe 1.12 with commission only. — [Zarattini & Aziz 2023](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **ES futures, cost-inclusive tests of 5/15/30/60-minute ranges:** 0 of 480 variants survived. — [TradingEdge](https://tradingedgejournal.com/blog/opening-range-breakout-futures-backtest/)
- **30-minute ORB, Mar 2024 – Sep 2026:** worse than buy-and-hold on SPY, QQQ, IWM, AAPL and MSFT after $0.005 + $0.01 per share in costs. — [TraderPier](https://traderpier.com/backtesting/strategies/opening-range-breakout)
- **30-minute ORB on large-cap stocks (2005–2010):** even on hand-picked names the basic version returned 26.5% vs 92.19% buy-and-hold. — [Cekirdekci & Iliev](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf)
- **Small vs large caps (futures proxy):** using the noise-band variant, Russell 2000 futures had Sharpe 0.45 vs S&P 500 1.32 and Nasdaq 1.23 (authors' FAQ). — [Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- **Anecdotes from the replication forum:**
  - Raising the price floor to $50 and adding momentum filters reduced performance.
  - A 1-minute range on a 2,000-stock universe did better from 2010 onward.
  - In a 25-run sweep (range 5–25 min, universe 500–1,500 stocks), 17 of 25 beat SPY's Sharpe in 2016.
  — [QuantConnect](https://www.quantconnect.com/forum/discussion/18444/opening-range-breakout-for-stocks-in-play/)

### Inferences
- The direction of the evidence is consistent: shorter ranges, plus a filter for unusual opening activity, beat longer ranges on broad or mega-cap universes.
- Shorter ranges also mean tighter stops. That raises the share of R consumed by spread and slippage, so the gain is most fragile exactly where it is largest.

### Gaps
- No study splits US single-stock ORB results by market cap, or compares random stocks with stocks in play out-of-sample.
- No independent replication of Table 3's range-length ranking was found.

## Q3. What win rates and payoff ratios do ORB strategies show, and how do long and short compare?

### Takeaway
ORB is a low-win-rate, high-payoff strategy when built the modern way: a tight stop and holding to the close.
- Trade win rates are about 17–24% for Zarattini's 5-minute designs and 20–23% gross in replications.
- Wider or threshold stops with close-only exits give 49–67% win rates and small average edges.

In the one US study that varied the stop, tightening it lowered the win rate but doubled Sharpe.

Long vs short: evidence is thin and mixed. No study supports a shorts-only stock ORB. Where sides were compared, shorts were weaker or equal:
- 30-minute single-stock test: shorts lost on 13 of 22 stocks.
- S&P futures: shorts weaker at wide thresholds.
- SPY noise-band strategy: both legs profitable, longs slightly more.

### Cited Findings
- **QQQ:** 24% win rate, average +0.13R, losses capped near −1R, gains up to 10R. "A low accuracy was compensated by the asymmetry between gains and losses." — [Zarattini & Aziz 2023](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **Stocks in play:** win ratios of 17–24% for the 25 best stocks, 10–15% for the 25 worst. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **SPY, switching from opposite-band to band+VWAP stop:**
  - Trade hit rate 53% → 37%; daily hit rate 54% → 43%.
  - Sharpe 0.61 → 1.24; worst day −10.3% → −4.8%.
  — [Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- **Replication gross hit rates:** NQ 23.2%, SPX 20.1%, DAX 20.8%, Dow 22.6%, FTSE 23.2%. 10R hits occur on only 2.2–3.7% of trades. — [MQL5](https://www.mql5.com/en/blogs/post/776235)
- **ES 5-minute variant with 1.4×ATR stop and 2R target:** win rate 37%, average win +1.78R, average loss −1.05R; break-even win rate about 37.5%. — [TradingEdge](https://tradingedgejournal.com/blog/opening-range-breakout-futures-backtest/)
- **Crude oil, close-only exit, no stop:** success rates of 54–80%, rising as thresholds tighten. — [Holmberg et al.](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)
- **Opposite-threshold stop:** 49–53% on S&P futures and 57–67% on crude. — [Lundström](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
- **Long vs short:**
  - QQQ: 51% long / 49% short trades, no per-side PnL reported. — [Zarattini & Aziz 2023](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
  - SPY: both legs profitable, the long leg "slightly more". — [Beat the Market FAQ](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
  - 30-minute single-stock test: shorts unprofitable on 13 of 22 stocks (profit factor 0.94); a final filter made both sides profitable in-sample. — [Cekirdekci & Iliev](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf)
  - S&P futures: short returns fell for ρ > 1% while long returns rose with ρ. — [Lundström](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
  - Crude oil 1992–2001: shorts insignificant or negative at tight thresholds. — [Holmberg et al.](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)

### Inferences
- **Changes that raise the win rate by cutting winners lowered expectancy in every study that tested them.** Examples: profit targets, ATR-ratchet exits, and keeping a wide stop instead of tightening it.
- **The win-rate gains that came with better expectancy all came from selecting trades, not managing them:**
  - RV filter: daily hit 41.4% → 48.4%.
  - Volume filter (fewer losing trades).
  - Tighter volatility thresholds in crude oil: win rate and average return rose together.

### Gaps
- No study reports average win and average loss in dollars, or profit factor, for the US stock ORB.
- No study reports per-side PnL for single stocks in 2016–2026.
- No ORB study covers short-sale frictions: borrow fees, hard-to-borrow names, or the short-sale restriction rule.

## Q4. Which stop and exit rules did the best-documented studies use, and how sensitive were results to them and to costs?

### Takeaway
**Exits:** every study that compared exits found the end-of-day exit at least as good as profit targets.
- QQQ sensitivity grid: best at EoD.
- 30-minute single-stock test: EoD best.
- Taiwan futures (as summarized): targets "detrimental".

**Stops:** volatility-scaled stops beat fixed range-based stops in the Zarattini studies.
- 5–10% of the 14-day ATR; band/VWAP trailing stops.
- Fixed range-high/low stops reduced profit in the 2010 WPI study.

**Costs:** the edge is fragile.
- Commission-only backtests look strong.
- Spread- and slippage-inclusive replications fall to about zero or below.
- 3 bp of round-trip cost removed most of the S&P futures ORB's wealth.

### Cited Findings
- **QQQ/TQQQ:** across stops of fractions of the 14-day ATR and targets of 1R–10R or EoD, the best average R came from a 5%-ATR stop with an EoD exit, with no slippage modelled. — [Zarattini & Aziz 2023](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **Stocks in play:** 10%-ATR stop and EoD exit; stop sensitivity not reported. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **SPY stop choice:**
  - Trailing max(band, VWAP) vs opposite band: Sharpe 1.24 vs 0.61.
  - VWAP-only stop: Sharpe 1.17 vs 1.35, and fewer trades (6,728 vs 7,964).
  — [Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- **30-minute single-stock test:**
  - EoD exit best; percent-trailing, ATR-ratchet and RSI exits caused "premature exits".
  - Range-high/low stop −7.63% and V-box stop −9.71% to net profit.
  — [Cekirdekci & Iliev](https://thechartist.com.au/wp-content/uploads/2024/12/504/Veselin_Iliev_IQP.pdf)
- **Taiwan futures (Wu et al. 2021, as summarized):** profit target detrimental; stop loss improves profitability. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Cost sensitivity:**
  - S&P futures, 3 bp round trip: terminal wealth −47% to −80%. — [Lundström](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
  - QQQ-paper rules on CFDs: net average R +0.002 to −0.081. The replication also dropped trades whose initial risk was under 2× the round-trip cost. — [MQL5](https://www.mql5.com/en/blogs/post/776235)
  - Measured live slippage on SPY market orders: mean about $0.001 per share. — [Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
  - Tight-stop warning: on TQQQ a 5%-ATR stop is about $0.08, which "will likely be exceeded" with size. — [Zarattini & Aziz 2023](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **Sizing caps distort results:** under the 4x leverage cap, 60% of QQQ trades were undersized, and the uncapped version roughly doubled the return. — [Zarattini & Aziz 2023](https://wealth-lab.com/api/discussion/download/pdf/6590-ORB-Strategy-pdf)
- **Alpaca practicality:** one forum user reports that Alpaca paper trading rejected stop orders as "wash trade". — [QuantConnect](https://www.quantconnect.com/forum/discussion/18444/opening-range-breakout-for-stocks-in-play/)

### Inferences
- **The cost that matters is round-trip cost divided by R.** Tight volatility-scaled stops improve gross expectancy in R units but raise that ratio. Any stop change has to be evaluated net of measured slippage.

### Gaps
- No US single-stock study measures ORB slippage on stop-market entries or stop exits for volatile small and mid caps.
- No study tests breakeven stops or partial exits for ORB.

## Q5. Has ORB performance decayed after publication or in 2020–2026 data? Any evidence of crowding?

### Takeaway
There is no clean evidence of crowding, but the time-series record is unstable.
- **Before publication:** Crabel-style ORB profits in futures depended on the regime: crude oil only paid in 2001–2011, and the S&P edge was roughly erased by costs.
- **Zarattini's own SPY strategy** lost in 2016–2017. Its post-publication record through Jan 2025 is positive, but self-reported.
- **Independent cost-inclusive tests published in 2026** find:
  - the QQQ-style 5-minute ORB about flat net on Nasdaq futures/CFDs (≤ +0.06R in 2021–2026);
  - a negative post-publication Sharpe;
  - ES 5-minute ORB variants negative every year 2010–2020 and near zero in 2021–2026.
- **Mechanism research** ties intraday trend persistence to dealer gamma hedging, which varies over time. That predicts unstable, not steadily decaying, profits.

### Cited Findings
- **Crude oil ORB by sub-period:** 1983–1992 insignificant; 1992–2001 weak; 2001–2011 strong. — [Holmberg et al.](http://www.econ.umu.se/DownloadAsset.action?contentId=196616&languageId=3&assetKey=ues845)
- **S&P ORB after Crabel's publication** (from 1991, after costs): 1.35%/yr vs buy-and-hold 2.12% at ρ = 0.5%. "Profitability is not robust to time." — [Lundström](http://www.usbe.umu.se/digitalAssets/194/194520_ues861.pdf)
- **SPY noise-band strategy, yearly returns:** 2016 −12.8%; 2017 −6.9%; 2018 +61.1%; 2019 +6.9%; 2020 +26.8%; 2021 +34.8%; 2022 +24.4%; 2023 +37.2%; 2024 +32.2%; Jan 2025 −1.2%.
  - Post-publication months, May 2024 – Jan 2025: −4.3, +1.6, +8.2, −2.8, +4.1, +6.7, −2.6, +5.7, −1.2%.
  - These are the authors' own figures.
  — [Beat the Market FAQ Q24](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- **QQQ-paper rules on CFDs:** 2015–2017 negative in every market; no market or period significantly positive net; 2021–2026 +0.06R on NQ at best. — [MQL5](https://www.mql5.com/en/blogs/post/776235)
- **ES 5-minute ORB variant, net R per trade by year:**
  - 2010–2020: −0.22 to −0.45 each year.
  - 2021: −0.04; 2022: +0.05; 2024: +0.04; 2025: +0.02; 2026: −0.06.
  - NQ 5-minute: −0.06R (2010–2024) and −0.04R (Jan 2025 – May 2026).
  — [TradingEdge](https://tradingedgejournal.com/blog/opening-range-breakout-futures-backtest/)
- **QQQ-paper replication (rules not disclosed):**
  - Sharpe 0.16 in-sample, −0.84 over ~11 months after publication, −0.06 for 2010–2026.
  - The same site reports Gao et al.'s first-half-hour momentum at Sharpe −0.57 over ~11 years out-of-sample.
  — [Papers With Backtest](https://paperswithbacktest.com/strategies/orb-trading-strategy)
- **30-minute ORB 2024–2026 on SPY, QQQ, IWM, AAPL, MSFT:** below buy-and-hold on all five. — [TraderPier](https://traderpier.com/backtesting/strategies/opening-range-breakout)
- **Market intraday momentum** is present in both 1974–1999 and 2000–2020, and is stronger when dealer gamma exposure is more negative. — [Baltussen et al. 2021](https://doi.org/10.1016/j.jfineco.2021.04.029)
- **SPY strategy and recent market weakness:** returns were higher after a low 5-day RSI (coefficient −3.25, p = 0.001), which the authors attribute to dealer gamma. — [Beat the Market](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)

### Inferences
- **Expect long flat or losing stretches.** The best-supported reading is "regime-dependent and thin after costs", not "decayed to zero". Even the strongest in-sample US results include losing years (2016–17).
- **Sample sizes needed (my arithmetic):** with TradingEdge's ES statistics (37% wins, +1.78R / −1.05R), the per-trade standard deviation is about 1.37R. Detecting a +0.1R edge at t ≈ 2 then needs roughly (2 × 1.37 / 0.1)² ≈ 750 trades. Low-win-rate EoD designs have higher variance, so they would need more.

### Gaps
- No independent, cost-inclusive, out-of-sample replication of the stocks-in-play 5-minute ORB on US stocks for 2024–2026 was found. This is the single most important missing piece.
- No direct crowding measures were found, such as ORB-related order flow or the post-2023 spread of retail ORB bots.

## Implications for the ORB bots

### Takeaway
The bots' current design matches the published evidence in several places, but it differs from the best-documented version in ways the evidence specifically warns against:
- **Selection:** prior-session movers chosen at 09:00, instead of today's opening relative volume.
- **Range:** 15 minutes instead of 5.
- **Direction:** shorts only, instead of both sides with the first candle setting the side.
- **Exits:** bot c uses a profit target below 1R; the literature favours letting winners run to the close.

The literature's main lesson for "higher win rate, smaller losses":
- Raise the win rate by **choosing better days and stocks**: high opening relative volume, high-volatility regimes.
- Do **not** raise it by truncating winners. In ORB studies, small targets raise the win rate and lower expectancy.

### Cited Findings (bot parameters, from the bots' own notes)
- **Universe and range** — [bot_strategies.md](bot_strategies.md):
  - All three bots run identical code.
  - Universe: Alpaca most-actives (40) + movers (40), filtered to price $5–500, prior-session volume ≥ 1M, prior range ≥ 3% and prior move ≤ 15%; ranked top 3 by range% + top 3 by absolute move, giving ≤ 6 names, chosen at 09:00 ET.
  - Opening range: 15 minutes from IEX 5-minute bars; no range-width filter.
- **Entry and gates** — [bot_strategies.md](bot_strategies.md):
  - **Shorts only** (ORB_LONGS = false).
  - Entry when a 5-minute close is below the range low, with no buffer.
  - Entry window 09:45–11:30, one entry per symbol per day.
  - Gate: shorts are vetoed when SPY is at or above VWAP.
- **Exits by bot** — [bot_strategies.md](bot_strategies.md):

  | Bot | Exit design | Effect |
  |---|---|---|
  | b | Trailing stop only: max(2 × ATR14 on 5-min bars, 2% of entry); no range stop, no target | Trail is the only protection |
  | c | Bracket: stop at range high; target min(1.25R, 2 × ATR14 on 5-min bars) | Realized targets 0.38–0.99R |
  | f | Bracket: stop at range high; target 5R | "Practically unreachable", so effectively an EoD exit |

  All bots flatten at 15:50.
- **Risk and sizing** — [bot_strategies.md](bot_strategies.md):
  - $50 risk per trade; quantity = floor($50 / stop distance), minimum 1 share forced.
  - Notional cap min($5,000, 7% of equity).
  - At most 4 positions; $150 daily-loss kill switch.
  - ATR is computed from 14 five-minute IEX bars, not the daily ATR the papers use.
- **Evidence anchors:** see Q1–Q5 above.

### Inferences — testable changes, ranked by strength of evidence

1. **Drop bot c's sub-1R profit target; hold to EoD or trail.** Evidence: strongest available, with consistent direction across four independent sources: the QQQ stop/target grid, the 30-minute single-stock test, the SPY trailing-stop result, and Wu et al. on Taiwan futures.
   - **Why:** with realized targets of 0.38–0.99R against a full 1R stop, break-even win rates are 1/(1+0.38) ≈ 72.5% down to 1/(1+0.99) ≈ 50.3%. Every ORB study with a stop reports trade win rates of 17–53%.
   - **Win rate:** will fall.
   - **Average loss:** unchanged in R and in dollars, since the stop is the same.
   - **Average win:** rises.
   - **Expectancy:** should rise if the signal has any positive drift; bot f's design (target practically never hit) is the closest to the published one.
   - **Trade-offs:** longer losing streaks and more day-to-day variance; the evidence says expectancy, not win rate, is what improves.
   - **Test:** run bot c and bot f side by side on identical signals and compare average R per trade net of fills.

2. **Re-rank candidates at 09:35 by opening relative volume.** Use first-5-minute volume divided by the average first-5-minute volume of the prior 14 days; require ≥ 1.0x and keep the top N by RV. This could replace, or be added after, the 09:00 prior-session ranking. Evidence: moderate. It rests on one large in-sample study with conflicted authors, plus a short-sample forum replication and the WPI volume-filter result.
   - **Paper's effect:** per-trade expectancy −0.02R → +0.08R; Sharpe 0.48 → 2.81; daily hit 41.4% → 48.4%. Trade-level win rate stays low (≈ 20%).
   - **Average loss:** unchanged, since the stop rule is unchanged.
   - **Trade-offs:**
     - Needs 14 days of history for the first-5-minute bar per symbol.
     - Needs volume that represents the whole market. The bots use IEX-only bars, which may make RV noisy or biased (my inference; verify against consolidated data).
     - The current ≤ 15% prior-move cap and the 6-name limit may exclude the highest-RV names; RV above 30x had the best average R (+0.38R) in the paper.

3. **Gate or scale by volatility state.** Evidence: moderate, from four sources:
   - Lundström: negative ORB returns in low-volatility deciles.
   - Holmberg: profits only in the volatile decade.
   - SPY strategy: Sharpe about 3.5 when VIX > 40, NR4 days best, days after trend days about zero.
   - Lundström also found that GARCH forecasts did **not** help.

   Test simple variables measured before the trade: VIX at the open, the stock's RV and gap, and narrow-range (NR4/NR7) setups. Avoid fitted volatility models.
   - **Expected effect:** fewer trades, higher win rate and average R per trade on the days traded (Holmberg: tighter thresholds raised both success rate and return).
   - **Average loss:** unchanged in dollars under fixed $50 risk, though slippage rises on volatile days.
   - **Trade-offs:** lower trade count, so slower validation; regime filters can be overfitted.

4. **Shorten the opening range from 15 to 5 minutes, only together with item 2.** Evidence: moderate-to-weak. The paper's Table 3 shows Sharpe 1.43 at 15 minutes vs 2.81 at 5 minutes, and Tsai et al. found short probing best for US index futures. But the ES funnel test (5/15/30/60-minute ranges) found no variant that survived costs.
   - **Expected effect:** earlier entries and more trades.
   - **Win rate:** likely lower, because a range-based stop gets tighter.
   - **Expectancy:** higher per the paper, but uncertain net of slippage.
   - **Trade-offs:** opening-auction noise; wider IEX spreads at 09:30–09:40. The bots' 5-minute polling with a close-based trigger means the first entry could not come before about 09:40.

5. **Use the first candle to set the side, and re-test longs** (with this rule, in one bot only). Evidence: weak but one-directional:
   - Every Zarattini design is long/short, with the side set by the opening candle.
   - In the SPY strategy both legs were profitable, longs slightly more.
   - Shorts were the weaker side in the single-stock 2005–2010 test and in S&P futures at wide thresholds.
   - No study supports shorts-only.

   - **Expected effect:** expectancy uncertain; trade count roughly doubles. Near-zero market beta was achieved only by the two-sided designs (beta about 0.00–0.01).
   - **Trade-offs:** long trades in a falling tape; the existing SPY-VWAP gate would need a mirror rule for longs. There is no direct ORB evidence on gating single-stock trades by SPY versus its VWAP.

6. **Switch from range-based stops to volatility-scaled stops** (5–10% of the *daily* 14-day ATR, not ATR on 5-minute bars). Test this only after measuring slippage. Evidence: weak-to-moderate. The QQQ grid favours it but ignores slippage; the stocks-in-play paper uses 10% ATR; replications show costs relative to R decide the outcome.
   - **Win rate:** falls toward 15–25%.
   - **Average loss:** fixed in dollars by sizing, but stop overshoot rises, so it creeps above 1R.
   - **Expectancy:** positive in gross terms in the paper; ambiguous net.
   - **Trade-offs:** tighter stops mean more shares. The $5,000 / 7%-of-equity notional cap would then bind more often and cut realized risk below $50, which is the same undersizing problem that halved the QQQ paper's leveraged return.

7. **Add a minimum-R-versus-cost rule and log slippage in R units.** Skip a trade if the stop distance is below k × (spread + expected slippage); the MQL5 replication used k = 2. Evidence: moderate that costs dominate the edge (Lundström, MQL5, TradingEdge, TraderPier); the k value itself is untested.
   - **Effect:** fewer trades with tiny R, a lower average loss in R, and higher net expectancy.
   - **Trade-off:** fewer trades.
   - **Related risk-control point (not literature-based):** the forced minimum of 1 share can make the realized loss exceed $50 when the stop distance per share is more than $50.

8. **Evaluate before believing.** Evidence: strong in the sense that every study shows multi-year regime dependence. Judge any change on several hundred to more than a thousand trades of historical backtest, net of costs, before trusting paper-trading P/L. By my arithmetic above, a +0.1R edge needs about 750 trades to reach t ≈ 2 at a 37% win rate, and more for low-win-rate EoD designs.
   - **Trade-off:** slower iteration, but the alternative is fitting to noise.

### Gaps
- **Direct evidence missing:**
  - Shorts-only stock ORB.
  - Gating single-stock trades by SPY versus VWAP.
  - Kill switches or daily-loss limits for ORB.
  - Entries on a 5-minute close beyond the range versus stop-order entries at the range edge. The ES funnel tested both and neither survived costs.
  - Effects of IEX-only data on range levels and relative volume.
- **Commercial authorship:** the strongest US evidence (items 2 and 4) comes from authors with commercial ties and is in-sample. Treat its effect sizes as upper bounds.
