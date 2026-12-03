# ML trade filters and meta-labeling for intraday ORB signals: evidence, data needs, pitfalls, simpler alternatives

Compiled 2026-11-30. Question: can a secondary model that accepts/rejects (or sizes) the bots' opening-range-breakout (ORB) signals raise the win rate and cut losses without overfitting, and what simpler alternatives exist?

How to read these notes:
- Evidence labels: **[PEER]** peer-reviewed journal; **[WP]** working paper with data (SSRN/arXiv/NBER); **[PRACT]** practitioner, vendor or open-source research (weak evidence); **[SECONDARY]** blog, forum or encyclopedia (weakest).
- "(search summary)" means the fact came from a search engine's summary of an abstract or landing page, not from reading the full text. "UNVERIFIED" means I could not confirm it.
- Full texts I read myself: Zarattini, Barbon & Aziz (2024); Singh & Joubert (Hudson & Thames); Zhang, Zohren & Roberts (DeepLOB); Niculescu-Mizil & Caruana (2005). The Journal of Financial Data Science (JFDS) papers are paywalled; I could only read the authors' own descriptions of them.
- The session's shared web-search budget ran out near the end, so a few planned checks were not done. They are listed under Gaps.
- Numbers marked "my arithmetic" are standard statistical calculations I did myself (formula shown). They are not results from any study.

## 1. Meta-labeling: reported gains in precision (win rate), Sharpe and drawdown; data needs; pitfalls

### Takeaway
Meta-labeling is a clear, sensible design: a secondary classifier decides "take or skip" (or how much to size) on signals from a primary rule, and the ML never picks the trade direction. Its proponents' JFDS papers (2022–2023) say it raises precision and risk-adjusted returns, but the independent, real-market, out-of-sample evidence I could check is thin and the gains are modest. In one practitioner study on one futures contract with no costs, out-of-sample precision rose about 3–6 percentage points. In a 2026 practitioner reproduction across 42 instruments, profit factor usually rose but no variant passed a deflated-Sharpe test. In a synthetic test, the gain disappeared when the primary signal was weak and turned negative when it had no edge. I found no peer-reviewed study applying meta-labeling to US-equity ORB or to any intraday breakout strategy.

### Cited Findings
**Origin and claims (López de Prado, *Advances in Financial Machine Learning*, Wiley 2018, ISBN 9781119482086; passages quoted verbatim in the Hudson & Thames report's appendix)**
- First build a primary model with high recall, then "correct for the low precision by applying meta-labeling to the positives predicted by the primary model". The secondary model's job "is to determine whether a positive from the primary (exogenous) model is true or false". — [Singh & Joubert, appendix quoting AFML](https://hudsonthames.org/wp-content/uploads/2022/04/Does-Meta-Labeling-Add-to-Signal-Efficacy.pdf)
- "Higher precision typically means fewer calls, hence lower recall." This is the win-rate versus trade-count trade-off. — same source
- Claimed benefits: it puts ML on top of a "white box" rule; "the effects of overfitting are limited when you apply meta-labeling, because ML will not decide the side of your bet, only the size"; long and short sides can get separate models; it can focus on sizing. The author adds: "In my experience, meta-labeling ML models can deliver more robust and reliable outcomes than standard labeling models." That is an opinion, not a measured result. — same source

**[PRACT] Singh & Joubert, "Does Meta-Labeling Add to Signal Efficacy?" (Hudson & Thames; written about 2019, PDF posted 2022; not peer reviewed)** — [PDF](https://hudsonthames.org/wp-content/uploads/2022/04/Does-Meta-Labeling-Add-to-Signal-Efficacy.pdf)
- Market and period: S&P 500 E-mini futures tick data (Tick Data LLC, about $750), 1 Jul 2011 to 13 Feb 2019, resampled into event-based bars.
- Method: CUSUM-filtered events; triple-barrier labels; random-forest meta-model tuned by cross-validation and grid search; features lagged "to ensure that there was no look-ahead bias"; up-sampling to handle class imbalance; separate train, validation and untouched out-of-sample sets.
- Bollinger mean-reversion primary (1.5-SD bands; meta features were 14-day RSI, volatility, 7/15-day MAs, 1–5-day autocorrelation and momentum):
  - Validation: precision 0.21 -> 0.39; accuracy 20% -> 77%.
  - **Out of sample (2018-01-04 to 2019-01-28): precision 0.17 -> 0.20; accuracy 17% -> 63%.**
- Trend-following primary:
  - Validation: precision 0.37 -> 0.42; accuracy 37% -> 56%.
  - **Out of sample (2018-01-18 to 2019-01-31): precision 0.48 -> 0.54; accuracy 48% -> 55%.** The authors say it "doesn't out perform on all the metrics however it does outperform on a risk adjusted basis".
- The tables of returns, Sharpe and drawdown are images in the PDF and could not be extracted. I found no transaction-cost assumption in the text, and there is no bet sizing yet.
- Weaknesses the authors state themselves: meta-labeling "needs a good primary algorithm"; "If the algorithm is bad then meta-labeling would likely only reduce the downside."
- Status: one instrument, about one year out of sample, not replicated.

**[PEER] The JFDS meta-labeling series.** The full texts are paywalled. The descriptions below are the authors' own, from their code repository. — [hudson-and-thames/meta-labeling README](https://github.com/hudson-and-thames/meta-labeling)
- Joubert, "Meta-Labeling: Theory and Framework", JFDS, Summer 2022. It pulls earlier work into one framework, links binary-classification metrics to strategy performance, splits meta-labeling into three components, and runs a "controlled experiment" showing how each component improves strategy metrics and which features to consider.
- Meyer, Joubert & Alfeus, JFDS, Fall 2022. The README lists the title as "Model Architectures"; the prompt's title "Meta-Labeling Architecture" is not confirmed. It proposes feature-driven and strategy-driven architectures and "inverse meta-labeling" to improve the quantity and quality of side forecasts.
- Thumm, Barucca & Joubert, "Ensemble Meta-Labeling", JFDS, Winter 2022 (the README dates it 2022, not 2023). Ensembles are "especially beneficial when the underlying data consist of multiple regimes" and when the data are nonlinear.
- Meyer, Barziy & Joubert, "Calibration and Position Sizing", JFDS, Spring 2023. Six sizing algorithms, including a new "sigmoid optimal position sizing", are tested on uncalibrated versus calibrated probabilities and scored by Sharpe and maximum drawdown. Finding: "the performance of fixed position sizing methods is significantly improved by calibration"; methods that estimate their sizing function from training data gain nothing significant.
- Citation details conflict between sources. A Wikipedia entry lists Joubert (2022) as JFDS 4(3): 31–44, DOI 10.3905/jfds.2022.1.043 (flagged inactive), and Meyer, Barziy & Joubert (2023) as JFDS 5(2): 23–40, DOI 10.3905/jfds.2023.1.062. The README links Joubert to jfds.2022.1.098. — [Wikipedia: Meta-Labeling](https://en.wikipedia.org/wiki/Meta-Labeling) [SECONDARY; this page returned 404 when I fetched it directly, so the details come from a search summary]; [README](https://github.com/hudson-and-thames/meta-labeling)

**[PRACT] Independent reproductions (open source; not peer reviewed)**
- OpenQuant runbook (undated; labeled "Written against the code; not yet reviewed by a human"). Synthetic two-regime price paths; 10/40-day MA-crossover primary; triple barrier at ±1.5× volatility with a 14-day vertical barrier; L2 logistic-regression meta-model with 3 features; purged 5-fold CV with 1% embargo; trade when p ≥ 0.5; costs 5 bp per unit of one-way turnover. — [OpenQuant runbook](https://open-quant.github.io/openquant/runbooks/meta-labeling-triple-barrier/)
  - Single headline path: the primary took 708 bets (precision 0.572, net Sharpe 0.35, deflated Sharpe ratio (DSR) 0.323). **Primary + meta took 508 bets (precision 0.614, net Sharpe 0.78, DSR 0.924).** A non-tradable oracle took 369 bets (precision 0.650, Sharpe 1.27).
  - Pre-registered tests over 30 paired paths:
    - Precision rose 0.543 -> 0.565 (t = 4.2).
    - Net Sharpe rose 0.18 -> 0.32 (t = 2.7).
    - F1 fell 0.704 -> 0.621.
    - DSR ≥ 0.95 after 10 trials was rejected.
  - By signal strength (precision gain from meta vs primary):
    - Strong (κ = 0.25): +0.022 (t = 4.2); Sharpe +0.14.
    - Weak (κ = 0.12): −0.003 (t = −0.5); Sharpe +0.03.
    - No signal (κ = 0): −0.014 (t = −3.7).
  - The meta-model recovered roughly a quarter of the oracle's precision gain. The authors' conclusion is that meta-labeling "invents no edge on the null".
- Daru Finance (D. V. Gatto, working paper dated 2026; code on GitHub). 42 instruments (27 crypto perpetuals, 7 US-equity ETFs, 8 FX majors); 1-minute data turned into information-driven bars; costs of 2 bp for equities; causal features only; purged k-fold with 1% embargo; results gated by DSR ≥ 0.95. — [Daru Finance review page](https://daru.finance/research-review/lopez-de-prado/labeling-and-cross-validation)
  - EMA-crossover primary: meta-labeling raised profit factor (PF) in 38/42 instruments and DSR in 39/42, but **0/42 cleared DSR > 0.95** with or without meta-labeling. Median equity PF went 0.75 -> 1.03. The best result (SPY) rested on 6 trades.
  - With "edged" primaries across 6 edges × 26 pairs (154 sleeves that traded), the median PF lift was only **+0.02**. The pooled meta-strategy had DSR 0.0 over 14,725 out-of-sample trades.
  - A triple-barrier meta-overlay in a separate study "added no deflated value". The author's verdict: meta-labeling is "a precision filter, not an alpha source".
  - The page does not state the sample period.

### Inferences
- The big "accuracy" jumps in Singh & Joubert (17% -> 63%) are mostly mechanical. Once the meta-model can say "skip", every correctly skipped loser counts as accurate. For a trading bot, the number that matters is precision (the win rate of trades actually taken), and out of sample that moved only +3 and +6 points, over one year, on one instrument, without costs.
- Across all the sources, meta-labeling behaves like a filter that removes some losers along with some winners. It cannot create an edge. If the primary ORB rule has no positive expectancy after costs, a meta-model will mostly cut trade count. In OpenQuant's null case it even lowered precision.
- Realistic expectation for the bots: a few percentage points of win rate at best, with 20–30%+ fewer trades (OpenQuant kept 508 of 708 bets). Effects that small need very large samples to confirm (see section 4).
- Meyer et al.'s (2023) result implies that if the bots ever scale risk by a model probability, the probability should be calibrated first.

### Gaps
- I could not read the JFDS full texts, so I cannot report their Sharpe, drawdown or precision numbers, or whether their experiments use synthetic or real data. UNVERIFIED.
- I found no peer-reviewed 2023–2026 meta-labeling study on real US-equity data, and none on ORB or intraday breakouts. A targeted arXiv/SSRN search could not be run because the search budget ran out, so newer papers may exist.
- The exact title of Meyer, Joubert & Alfeus (2022) is unconfirmed.
- I found no sample-size guidance written specifically for meta-labeling.

## 2. ML for intraday or short-horizon direction: accuracy and net-of-cost profitability

### Takeaway
The famous ML stock-prediction results are mostly measured before costs. Their profits come mainly from hard-to-arbitrage stocks, and they faded after about 2010 or after publication. Deep learning on limit-order books reaches 61–84% "accuracy" over a few order-book events, but those numbers were measured on mid-prices without costs, and later work shows they do not translate into tradable signals. Nothing here suggests a retail bot that polls every 5 minutes can get an edge from short-horizon direction prediction. The realistic role for ML in these bots is a slow-moving accept/reject filter on a rule that already works.

### Cited Findings
- **[PEER] Krauss, Do & Huck (2017)**, "Deep neural networks, gradient-boosted trees, random forests: Statistical arbitrage on the S&P 500", *European Journal of Operational Research* 259(2): 689–702. — [IDEAS](https://ideas.repec.org/a/eee/ejores/v259y2017i2p689-702.html); [FAU working paper](https://www.iwf.rw.fau.de/files/2016/03/03-2016.pdf)
  - Market and method: S&P 500 constituents (survivor-bias free), 1992–2015; daily one-day-ahead long/short of the top/bottom k stocks by predicted probability.
  - Results: the ensemble earned "exceeding 0.45 percent per day for k = 10, prior to transaction costs". The working paper says this falls to 0.25% per day after costs (search summary; cost assumption UNVERIFIED).
  - Out of sample: yes.
  - Decay: "during the last years of our sample period, profitability decreased and even became negative at times."
- **[PEER] Fischer & Krauss (2018)**, "Deep learning with long short-term memory networks for financial market predictions", *EJOR* 270(2): 654–669. — [EconPapers abstract](https://econpapers.repec.org/RePEc:eee:ejores:v:270:y:2018:i:2:p:654-669)
  - Market: S&P 500 constituents, 1992–2015.
  - Results: LSTM earned 0.46% per day with a Sharpe of 5.8 before costs, beating random forest, a deep net and logistic regression.
  - Decay: "as of 2010, excess returns seem to have been arbitraged away with LSTM profitability fluctuating around zero after transaction costs."
- **[PEER] Ghosh, Neufeld & Sahoo (2022)**, "Forecasting directional movements of stock prices for intraday trading using LSTM and random forests", *Finance Research Letters* 46. — [arXiv 2004.10178](https://arxiv.org/abs/2004.10178); [IDEAS](https://ideas.repec.org/a/eee/finlet/v46y2022ipas1544612321003202.html)
  - Market and method: S&P 500 constituents; out of sample January 1993 to December 2018; intraday long the 10 highest / short the 10 lowest predicted stocks.
  - Results before costs: 0.64% per day (LSTM) and 0.54% (random forest) with multiple features (adding opening prices and intraday returns), versus 0.41% / 0.39% with one feature.
  - The abstract reports no net-of-cost or Sharpe figures.
- **[PEER] Avramov, Cheng & Metzker (2023)**, "Machine Learning vs. Economic Restrictions: Evidence from Stock Return Predictability", *Management Science* 69(5): 2587–2619. Monthly horizon, US stocks. — [SSRN 3450322](https://papers.ssrn.com/abstract=3450322); [IDEAS](https://ideas.repec.org/a/inm/ormnsc/v69y2023i5p2587-2619.html)
  - ML strategies earn their profit "primarily from difficult-to-arbitrage stocks".
  - Excluding microcaps, distressed stocks or high-volatility periods "considerably attenuates profitability".
  - Performance "further deteriorates in the presence of reasonable trading costs because of high turnover and extreme positions".
  - Deep-learning signals stay profitable in long positions and in recent years, with low downside risk.
- **[PEER] Gu, Kelly & Xiu (2020)**, "Empirical Asset Pricing via Machine Learning", *Review of Financial Studies* 33(5): 2223–2273. Monthly US stock panel, not intraday. — [NBER w25398](https://www.nber.org/papers/w25398); [SSRN 3159577](https://papers.ssrn.com/abstract=3159577)
  - A value-weighted long-short decile strategy on neural-net forecasts earns an annualized out-of-sample Sharpe of 1.35, per the NBER version (search summary).
  - An early draft claimed Sharpe ratios "in excess of 2.0" (search summary).
  - Monthly out-of-sample R² values: UNVERIFIED.
- **[PEER] Chinco, Clark-Joseph & Ye (2019)**, "Sparse Signals in the Cross-Section of Returns", *Journal of Finance* 74(1): 449–492 (search summary). — [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:74:y:2019:i:1:p:449-492); [NBER w23933](https://www.nber.org/system/files/working_papers/w23933/w23933.pdf)
  - Market and method: NYSE stocks, 2005–2012; LASSO forecasts of one-minute-ahead returns from all lagged returns, re-estimated in rolling 30-minute windows.
  - Results: improves out-of-sample fit over a benchmark. The useful predictors are "unexpected, short-lived, and sparse" and tend to be stocks with fundamental news. Exact R² values UNVERIFIED.
- **[PEER] Zhang, Zohren & Roberts (2019)**, "DeepLOB: Deep Convolutional Neural Networks for Limit Order Books", *IEEE Transactions on Signal Processing* 67(11) (full text read). — [arXiv 1808.03668](https://arxiv.org/abs/1808.03668)
  - FI-2010 benchmark: 5 Nasdaq Nordic stocks over 10 consecutive days, which the authors call "far too short, downsampled and taken from a less liquid market".
    - Horizon k = 10 events: accuracy 84.47%, F1 83.40% (setup 2).
    - Horizon k = 50: F1 80.35% (setup 2); 75.01% accuracy (setup 1).
  - LSE data: 5 stocks, 3 Jan to 24 Dec 2017, 3-month test period.
    - Accuracy 70.17% (k = 20), 63.93% (k = 50), 61.52% (k = 100).
    - On 5 stocks not used in training: 68.62%, 63.44%, 61.46%.
  - The trading simulation enters 5 steps after the signal and uses "mid-prices without transaction costs". The authors call it a way of showing the prediction is "in principle monetisable" and note it is "difficult to design profitable fully aggressive strategies with such short holding periods".
- **[PEER] Briola, Bartolucci & Aste (2025)**, "Deep limit order book forecasting: a microstructural guide", *Quantitative Finance* 25(7): 1101–1131 (arXiv 2024). — [UCL Discovery](https://discovery.ucl.ac.uk/id/eprint/10218102); [arXiv 2403.09267](https://arxiv.org/abs/2403.09267v1)
  - Market: NASDAQ stocks (15 in the arXiv version).
  - A stock's microstructure decides whether DL forecasts work; "high forecasting power does not necessarily correspond to actionable trading signals"; standard ML metrics fail to judge LOB forecasts.
- **[PEER] Prata et al. (2024)**, "LOB-Based Deep Learning Models for Stock Price Trend Prediction: A Benchmark Study" (LOBCAST), *Artificial Intelligence Review*. — [arXiv 2308.01915](https://arxiv.org/abs/2308.01915v2); [Springer](https://link.springer.com/article/10.1007/s10462-024-10715-4)
  - 15 DL models tested; performance "dropped markedly" for every one on new data; most overfit the FI-2010 dataset.
- **[PEER] McLean & Pontiff (2016)**, "Does Academic Research Destroy Stock Return Predictability?", *Journal of Finance* 71(1): 5–32 (search summary). — [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:71:y:2016:i:1:p:5-32); [CFA digest](https://rpc.cfainstitute.org/research/cfa-digest/2016/06/does-academic-research-destroy-stock-return-predictability-digest-summary)
  - Across 97 predictors, returns were 26% lower out of sample and 58% lower after publication.
- **[SECONDARY] Krueger (MQL5 blog, 25 Sep 2026; the author sells trading products; not peer reviewed).** — [MQL5 post](https://www.mql5.com/en/blogs/post/776235)
  - It replicates Zarattini & Aziz's 5-minute ORB on index CFDs (NQ, SPX, Dow, DAX, FTSE), January 2015 to June 2026.
  - Gross: positive, e.g. NQ +0.131R per trade with a 23.2% hit rate, which the author says matches the paper's +0.13R / 24%.
  - Net of estimated spread and slippage: about zero (NQ +0.002R; four of five markets negative, none significantly). The 2015–2017 period was negative in every market.
  - Different market and rule (10R target) from the bots, but a direct warning that costs can erase an ORB edge.

### Inferences
- Every strong ML number above is either before costs, at tick horizons, at monthly horizons, or from before about 2010. None is evidence that an ML model can predict intraday direction for a 5-minute-polling retail bot after costs.
- Expect any edge to decay. Fischer & Krauss lost theirs after 2010, and McLean & Pontiff show an average 58% drop after publication. The ORB "stocks in play" paper was published in 2024 (section 3), so its 2016–2023 results may already overstate the future.
- Avramov et al. suggest ML "edges" sit where trading is costly. Stocks in play are volatile and attention-driven, so entry slippage (fill versus signal price) has to be measured, not assumed.

### Gaps
- I found no peer-reviewed, net-of-cost study of ML filters on US-equity intraday breakout signals.
- Planned checks not done because the search budget ran out: Aït-Sahalia, Fan, Xue & Zhou (high-frequency predictability horizons); Kolm, Turiel & Westray (deep order-flow imbalance).
- Gu, Kelly & Xiu's exact R² values and Krauss et al.'s net-of-cost assumption are UNVERIFIED.

## 3. Which features best predict intraday continuation, and how to build them without look-ahead?

### Takeaway
For ORB specifically, the best-documented feature is opening-range relative volume ("stocks in play"). In the one large study, it alone lifted Sharpe from 0.48 to 2.81 and the hit ratio from 41.4% to 48.4%. Next best:
- firm-specific news: news-driven moves keep drifting, while no-news extreme moves tend to reverse;
- index-level intraday momentum;
- volatility state, which matters a lot for ORB (futures evidence);
- the overnight gap: attention-driven gap-ups tend to reverse during the day, which matters for a short-only bot.

Time of day matters through the opening-range length: a 5-minute range beat 15, 30 and 60 minutes in one study. Every feature must be computed only from data stamped before the signal bar, using the same code live and in backtests.

### Cited Findings
- **[WP] Zarattini, Barbon & Aziz (2024)**, "A Profitable Day Trading Strategy For The U.S. Equity Market", SSRN 4729284 / Swiss Finance Institute RP 24-98, dated 16 Feb 2024 (full text read). — [paper PDF (Univ. St. Gallen repository)](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [SSRN](https://ssrn.com/abstract=4729284); [IDEAS](https://ideas.repec.org/p/chf/rpseri/rp2498.html)
  - Data: about 7,000 NYSE and Nasdaq stocks, 1 Jan 2016 to 31 Dec 2023, survivorship-bias free (CRSP daily plus IQFeed intraday).
  - Base filters: price > $5; 14-day average volume ≥ 1,000,000 shares; 14-day ATR > $0.50.
  - Rule:
    - Trade in the direction of the first 5-minute candle (stop-entry at the opening-range high after an up candle, at the low after a down candle).
    - Stop at 10% of the 14-day daily ATR; exit at the close if not stopped.
    - Size so a stop costs 1% of capital; 4× leverage cap; $25,000 start.
    - Costs: commission of $0.0035/share only. I found no slippage or spread term in the text.
  - **Base 5-minute ORB on all eligible stocks:** total return 29%, IRR 3.2%, Sharpe 0.48, **hit ratio 41.4%**, max drawdown 13%, alpha 3.3%, beta 0.01.
  - **Relative volume (RV)** = opening-range volume divided by the 14-day average for the same window. Average PnL per trade:
    - RV < 100%: **−0.02R**
    - RV > 100%: **+0.08R**
    - RV > 30×: **+0.38R**, but the authors note such stocks are rare, which limits trade count.
  - **"ORB + Rel Vol" (RV ≥ 100%, top 20 by RV):** total return 1,637%, IRR 41.6%, volatility 14.8%, **Sharpe 2.81, hit ratio 48.4%**, max drawdown 12%, worst day −1.61%, alpha 35.8%, beta 0.00.
  - Same filter with longer opening ranges:

    | Opening range | Sharpe | Hit ratio | IRR |
    |---|---|---|---|
    | 15 min | 1.43 | 44.7% | 17.4% |
    | 30 min | 0.21 | 42.4% | 2.3% |
    | 60 min | 0.40 | 42.3% | 4.1% |

  - The authors call stocks in play stocks with unusual activity "mostly because of fundamental news" (asserted, not tested).
  - Status: no out-of-sample hold-out. The authors say the parameters were "minimal and based on economic rationale rather than retrospective optimization". I found no long-versus-short split.
- **[PRACT] QuantConnect replication** (community research post; author and date not shown on the page as I read it). — [QuantConnect](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)
  - Setup: 1,000 most liquid US stocks; top 20 by 5-minute relative volume.
  - Sharpe 2.396 versus 0.836 for SPY; beta −0.042. The period is reported as 2016 and the end date is unclear.
  - 17 of 25 parameter combinations (opening range 5–25 minutes, universe 500–1,500) beat the benchmark Sharpe. ATR thresholds from $0 to $2 all beat buy-and-hold (Sharpe 1.5–2.7).
  - No fee or slippage model is stated.
  - A commenter cites a 17% win rate (UNVERIFIED).
- **[PEER] Berkman, Koch, Tuttle & Zhang (2012)**, "Paying Attention: Overnight Returns and the Hidden Cost of Buying at the Open", *JFQA* 47(4): 715–741. Sample 1996–2008 (search summary). — [Cambridge Core](https://www.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/paying-attention-overnight-returns-and-the-hidden-cost-of-buying-at-the-open/F9AAD159B512C651F09D5D52011D88E0); [KU working paper](https://kuscholarworks.ku.edu/bitstream/1808/10965/1/Koch_Paying%20Attention.pdf)
  - Positive overnight returns tend to reverse during the trading day, driven by an opening price that is high relative to intraday prices.
  - The effect is concentrated in stocks that recently drew retail attention and in hard-to-value, costly-to-arbitrage stocks.
  - The hidden cost of buying high-attention stocks near the open "frequently exceed[s] the effective half spread".
- **[PEER] Jiang, Li & Wang (2021)**, "Pervasive underreaction: Evidence from high-frequency data", *Journal of Financial Economics* 141(2): 573–599 (search summary of the SSRN abstract). — [SSRN 2679614](https://papers.ssrn.com/abstract=2679614); [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:141:y:2021:i:2:p:573-599)
  - After news, prices keep drifting in the direction of the first intraday reaction for several days, with no reversal.
  - A strategy trading that drift earns abnormal returns that survive transaction costs.
  - The drift is stronger when investors are distracted.
- **[PEER] Chan (2003)**, "Stock price reaction to news and no-news: drift and reversal after headlines", *JFE* 70(2): 223–260. Monthly horizon. — [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:70:y:2003:i:2:p:223-260)
  - Prices drift after news, especially bad news, and reverse after extreme moves with no identifiable news.
  - Mainly in smaller, illiquid stocks.
- **[PEER] Gao, Han, Li & Zhou (2018)**, "Market intraday momentum", *JFE* 129(2): 394–414. — [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414)
  - Market: SPY, 1993–2013.
  - The first half-hour market return (from the prior close) predicts the last half-hour return.
  - Predictive R² 1.6%, out-of-sample R² 1.2% (working-paper figures, search summary).
  - Replicated in other markets per later studies (search summary).
- **[WP] Lundström, "Day trading returns across volatility states"** (Umeå Economic Studies No. 861; 2013, revised 2017; search summary). — [IDEAS](https://ideas.repec.org/p/hhs/umnees/0861.html); [SWOPEC](https://swopec.hhs.se/umnees/abs/umnees0861.htm)
  - Market: long crude-oil and S&P 500 futures series.
  - Average ORB returns differ by about 200 bp per day (crude) and 150 bp per day (S&P 500) between the highest and lowest volatility states.
  - Conclusion: ORB success "to a large extent depend[s] on the volatility of the underlying asset".
- **[PEER] Holmberg, Lönnbark & Lundström (2013)**, "Assessing the profitability of intraday opening range breakout strategies", *Finance Research Letters* 10(1): 27–33. — [IDEAS](https://ideas.repec.org/a/eee/finlet/v10y2013i1p27-33.html)
  - ORB returns significantly above zero and a success rate above a fair game.
  - Market not confirmed in the abstract I saw (UNVERIFIED; the same author's thesis uses crude-oil futures).
- How others built look-ahead-safe features:
  - Singh & Joubert lagged all features. — [Hudson & Thames PDF](https://hudsonthames.org/wp-content/uploads/2022/04/Does-Meta-Labeling-Add-to-Signal-Efficacy.pdf)
  - Daru Finance used "causal features only" and purged, embargoed cross-validation. Standard k-fold inflated AUC by +1.69 points (crypto) and +1.07 points (FX) at horizon 150, with no inflation for equities. "Accuracy is too noisy to detect the leak". — [Daru Finance](https://daru.finance/research-review/lopez-de-prado/labeling-and-cross-validation)
  - Zarattini et al. used a survivorship-bias-free universe. — [paper PDF](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)

### Inferences
Candidate features, ranked by documented support for ORB continuation:
1. Opening-range relative volume.
2. Firm-specific news presence and direction relative to the trade.
3. Volatility state (opening-range width relative to daily ATR; ATR as % of price).
4. Overnight gap and attention.
5. Index direction and momentum.
6. Opening-range length / time of day.

Look-ahead rules to apply when building them:
- **Relative volume:** compare cumulative volume up to the decision time with the average cumulative volume up to the same time of day over the previous 14 sessions. Never use full-day volume.
- **Daily ATR:** compute it from completed prior sessions only.
- **Gap:** today's official open divided by the prior close; any pre-market value must carry a timestamp.
- **News:** use only items timestamped before the signal bar, and store the newest item's timestamp with the signal. LLM scores can change between runs, so log the score at decision time rather than recomputing it later.
- **Universe:** a backfilled training set must use the names the scanner would have seen that day (point-in-time), not today's survivors.
- **Same code path:** build features with the same code live and in backtests. Quirks such as the bots' VWAP anchor and their 5-minute ATR must be reproduced exactly, or the model learns from data that differs from what it sees live.
- **Gap direction for a short-only bot:** Berkman et al. imply that shorts after attention-driven gap-ups trade with the documented intraday reversal, while shorts after gap-downs have no such support in that paper. Gap direction should therefore be a conditioning feature, not a blanket filter.

### Gaps
- No source quantified time-of-day effects inside the bots' 09:45–11:30 entry window, apart from Zarattini's comparison of opening-range lengths.
- The gap evidence ends in 2008 and may have decayed.
- The volatility-state evidence is from futures.
- I found no source testing an LLM-derived news score as a trade filter.
- Holmberg et al.'s market is unconfirmed.

## 4. How many labeled trades are needed; probability thresholds; calibration; class imbalance; feature-importance stability

### Takeaway
Financial signals are weak and noisy, so confirming a few points of win-rate improvement needs hundreds to thousands of labeled signals per arm. The bots' 27 live trades cannot settle anything. In practice:
- choose probability thresholds on validation data to trade win rate against trade count, and judge them by expectancy;
- calibrate with Platt scaling (not isotonic regression) while there are fewer than about 1,000 calibration cases;
- do not resample to fix class imbalance; ORB classes are only mildly imbalanced (hit ratio about 41–48%) anyway;
- expect feature rankings to be unstable, and keep the number of configurations tried small.

### Cited Findings
- **Sample size for prediction models (clinical prediction methodology; cross-domain).** pmsampsize, which implements Riley et al. (BMJ 2020; *Statistics in Medicine* 2018), sizes a binary-outcome model to meet three criteria:
  - expected shrinkage of predictor effects of 10% or less (target S = 0.9);
  - a gap of at most 0.05 between apparent and adjusted Nagelkerke R²;
  - the average outcome risk estimated within ±0.05.

  The inputs are the number of candidate predictor parameters, the outcome prevalence, and the expected Cox-Snell R² or C-statistic. — [pmsampsize reference manual (CRAN)](https://cran.r-project.org/web/packages/pmsampsize/refman/pmsampsize.html); [Riley et al., BMJ 2020;368:m441](https://www.bmj.com/content/368/bmj.m441) (the BMJ page returned 403; the formula details are UNVERIFIED)
- The common "10 events per predictor parameter" rule is the heuristic that Riley et al.'s calculation replaces (search summary). — [Keele repository listing of Riley et al. 2020](https://keele-repository.worktribe.com/OutputFile/464599)
- **[PEER] Niculescu-Mizil & Caruana (2005)**, "Predicting Good Probabilities with Supervised Learning", ICML 2005, pp. 625–632 (full text read). — [paper PDF](https://www.cs.cornell.edu/~alexn/papers/calibration.icml05.crc.rev3.pdf); [ML Anthology](https://mlanthology.org/icml/2005/niculescumizil2005icml-predicting)
  - Boosted trees, boosted stumps and SVMs push probabilities away from 0 and 1 (a sigmoid-shaped distortion). Naive Bayes pushes them toward 0 and 1. Neural nets and bagged trees are well calibrated before any correction.
  - After calibration, boosted trees, random forests and SVMs give the best probabilities.
  - Learning curves over calibration sets of 32 to 8,192 cases: "When the calibration set is small (less than about 200-1000 cases), Platt Scaling outperforms Isotonic Regression", because isotonic regression overfits when data are scarce.
- **[PEER] van den Goorbergh, van Smeden, Timmerman & Van Calster (2022)**, "The harm of class imbalance corrections for risk prediction models", *JAMIA* (search summary of the abstract). — [PMC9382395](https://pmc.ncbi.nlm.nih.gov/articles/PMC9382395); [arXiv 2202.09101](https://arxiv.org/abs/2202.09101)
  - Random undersampling, oversampling and SMOTE produced poorly calibrated models that strongly overestimated minority-class probability, with no gain in AUC.
  - Moving the probability threshold gave the same sensitivity/specificity benefits without the harm.
- Carriero et al. (arXiv 2024; reported as *Statistics in Medicine* 2025) found the same for ML models: models without imbalance correction had equal or better calibration in all simulation scenarios (search summary). — [arXiv 2404.19494](https://arxiv.org/abs/2404.19494v1)
- **[PEER] Bailey, Borwein, López de Prado & Zhu (2014)**, "Pseudo-Mathematics and Financial Charlatanism: The Effects of Backtest Overfitting on Out-of-Sample Performance", *Notices of the AMS* (search summary). — [CARMA PDF](https://carmamaths.org/jon/backtest.pdf); [WMU ScholarWorks](https://scholarworks.wmich.edu/math_pubs/40/)
  - With 5 years of daily data, no more than 45 strategy variations should be tried; otherwise the best one is likely overfit.
  - They introduce a minimum backtest length (MinBTL).
  - A companion paper on the probability of backtest overfitting appeared in the *Journal of Computational Finance* (2017).
- **[WP] Man & Chan (2020)**, "The best way to select features? Comparing MDA, LIME, and SHAP" (arXiv 2005.12483; submitted to ICAIF 2020; I found no JFDS version). — [arXiv 2005.12483](https://arxiv.org/abs/2005.12483v1)
  - Data: synthetic, public benchmark and proprietary trading data; random forests.
  - Feature rankings vary between runs. The variability "does decrease as the number of iterations increases, but it does not go to zero".
  - Permutation importance (MDA) is less stable than LIME or SHAP.
  - Features selected by all three methods improved out-of-sample metrics, with no significant difference between them.
- **Threshold trade-off in real data:** Zarattini et al.'s relative-volume buckets (−0.02R / +0.08R / +0.38R) show that higher thresholds buy expectancy with fewer trades. — [paper PDF](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- OpenQuant's p ≥ 0.5 threshold kept 508 of 708 bets. — [OpenQuant](https://open-quant.github.io/openquant/runbooks/meta-labeling-triple-barrier/)
- **Estimate uncertainty:** in Daru Finance's combinatorial purged CV, 15 out-of-sample paths for one instrument spanned about 15.1 points of accuracy, about 50× the leakage bias it was testing for. — [Daru Finance](https://daru.finance/research-review/lopez-de-prado/labeling-and-cross-validation)

### Inferences
**Win-rate uncertainty** (my arithmetic). 95% interval half-width of a measured win rate near 45% = 1.96·√(0.45·0.55/n):

| Trades (n) | ±95% half-width |
|---|---|
| 27 | ±18.8 points |
| 100 | ±9.8 points |
| 400 | ±4.9 points |
| 1,000 | ±3.1 points |

**Detecting a filter's improvement** (my arithmetic; two-proportion test, two-sided α = 0.05, 80% power):
- A 7-point win-rate gain (41.4% -> 48.4%, the size of Zarattini's relative-volume effect) needs about 790 signals per arm.
- A 3-point gain (45% -> 48%, the size of the out-of-sample meta-labeling gains above) needs about 4,300 per arm.

**Estimating the base win rate:** pinning it within ±0.05 (the pmsampsize "overall risk" criterion) needs about 380 signals at p ≈ 0.45 (my arithmetic: (1.96/0.05)²·0.45·0.55).

What this means in practice:
- A meta-model needs thousands of labeled signals. They have to come from a historical backfill of the exact entry rule, not from live paper trades.
- Treat the threshold as a parameter chosen on validation data by expectancy (average R per trade) and drawdown, never by hit rate alone. A threshold that raises win rate but removes the few large winners can lower expectancy, because the ORB edge in Zarattini's data comes from payoff asymmetry with a hit ratio under 50%.
- Feature-importance plots from a few hundred trades will not be stable. Choose features beforehand from the literature, rather than from importance rankings.

### Gaps
- I could not open the BMJ article to confirm Riley's exact shrinkage formula, so I did not compute model-size-specific sample sizes.
- I found no finance-specific sample-size rule for meta-labeling.

## 5. Simple, robust alternatives (logistic regression, shallow trees, scoring rules) versus complex models

### Takeaway
On small, noisy tabular data, logistic regression and simple rules generally match complex ML out of sample when the comparison is done carefully. Complexity pays mainly with very large panels, and even the "virtue of complexity" claim is now disputed. For ORB, a single well-founded filter (relative volume) produced a larger documented improvement than any ML filter I found.

### Cited Findings
- **[PEER] Christodoulou et al. (2019)**, "A systematic review shows no performance benefit of machine learning over logistic regression for clinical prediction models", *Journal of Clinical Epidemiology* 110: 12–22. Cross-domain (search summary). — [Oxford ORA](https://ora.ox.ac.uk/objects/uuid:4167c905-5171-4fc7-b157-ff36d56a73db)
  - 71 studies. In 145 low-risk-of-bias comparisons, the AUC difference between ML and logistic regression was essentially zero. ML looked better only in high-risk-of-bias comparisons.
  - 68% of studies had potential validation bias, and 79% did not address calibration.
- **[PEER] Gu, Kelly & Xiu (2020):** nonlinear ML beat linear models in a very large monthly US panel (search summary). This is evidence for complexity, but with decades of data on thousands of stocks. — [NBER w25398](https://www.nber.org/papers/w25398)
- **[PEER] Kelly, Malamud & Zhou (2024)**, "The Virtue of Complexity in Return Prediction", *Journal of Finance* 79(1): 459–503 (search summary). — [SFI page](https://www.sfi.ch/en/publications/the-virtue-of-complexity-in-return-prediction); [NBER w30217](https://nber.org/system/files/working_papers/w30217/w30217.pdf)
  - Claims forecast accuracy and portfolio performance rise with model complexity.
- **[WP] Nagel (2025)**, "Seemingly Virtuous Complexity in Return Prediction" (NBER June 2025; BFI WP 2025-104; search summary). — [BFI PDF](https://bfi.uchicago.edu/wp-content/uploads/2025/08/BFI_WP_2025-104.pdf)
  - Argues "this apparent virtue of complexity is an illusion": with short training windows the forecast collapses to a recency-weighted average of past returns, and the method mechanically imposes momentum-like timing.
  - No published reply found.
- **[PEER] Fischer & Krauss (2018):** LSTM beat logistic regression before costs, but all profit faded after 2010. — [EconPapers](https://econpapers.repec.org/RePEc:eee:ejores:v:270:y:2018:i:2:p:654-669)
- **[PRACT] OpenQuant:** the documented gains came from an L2 logistic regression on 3 features. Bagging looked better but was post hoc and explicitly "not findings". — [OpenQuant](https://open-quant.github.io/openquant/runbooks/meta-labeling-triple-barrier/)
- **[PRACT] Daru Finance:** meta-labeling is "a precision filter, not an alpha source". — [Daru Finance](https://daru.finance/research-review/lopez-de-prado/labeling-and-cross-validation)
- **[WP] Zarattini et al.:** one feature (relative volume ≥ 100%, top 20) moved Sharpe from 0.48 to 2.81. — [paper PDF](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **[WP] Man & Chan:** different feature-selection methods led to statistically similar out-of-sample performance. — [arXiv](https://arxiv.org/abs/2005.12483v1)
- **[WP] López de Prado, "The 10 Reasons Most Machine Learning Funds Fail"** (SSRN version dated Dec 2017; JPM publication not confirmed in my searches). It lists errors including backtest overfitting and cross-validation leakage (search summary). — [GARP](https://www.garp.org/white-paper/the-10-reasons-most-machine-learning-funds-fail)

### Inferences
- The bots have tiny live samples, a 5-minute decision loop and noisy IEX bars. The sensible order is:
  1. a hand-specified rule (one filter);
  2. a pre-registered additive score of 2–4 literature-backed features with signs fixed in advance;
  3. L2 logistic regression;
  4. a shallow tree or bagged ensemble, only if it beats logistic regression on purged walk-forward data after costs.
- Each step should be compared with the previous one on the same untouched period, and the number of configurations tried should be counted (Bailey et al.).

### Gaps
- Classic robustness evidence for "improper" equal-weight scoring rules (e.g., Dawes 1979) and tree-versus-deep-learning results on tabular data (e.g., Grinsztajn et al. 2022) were not verified in this session (search budget). I have therefore not cited them.

## Implications for the ORB bots

Context comes only from the 'Strategy at a glance' section of `research_notes/ORB win rate and loss control/bot_strategies.md` (read 2026-11-30; effective 11-24 to 11-30). Facts used:
- All three bots run identical code. They are short-only, with a 15-minute opening range built from 5-minute IEX bars (`feed=iex`).
- Scanner: at 09:00 ET it picks ≤6 names from Alpaca most-actives and movers, filtered on price $5–500, previous-session volume ≥ 1M and previous-session range ≥ 3%, and ranked by previous-session range% and absolute move.
- Entry: when a 5-minute bar closes below the opening-range low (no buffer), 09:45–11:30, one entry per symbol per day, market order.
- Gates and filters:
  - No range-width filter and no volume confirmation.
  - The only active gate vetoes shorts when SPY's last 5-minute close is ≥ its VWAP. That VWAP is anchored at UTC midnight, so it includes pre-market bars.
  - The news gate defaults to log mode.
  - A shadow gate and a beta-cluster cap exist but are log-only and have never run live.
- Exits:
  - bot b: trailing stop of max(2×ATR14 on 5-minute bars, 2%).
  - bot c: bracket order, stop at the opening-range high, target min(1.25R, 2×ATR); observed targets were 0.38–0.99R.
  - bot f: bracket order, stop at the opening-range high, 5R target.
- Risk: $50 per trade (minimum 1 share even if that risks more than $50); notional ≤ $5,000 or 7% of equity; everything flattened at 15:50.
- ATR is the mean of the last 14 true ranges of 5-minute bars, which spans pre-market early in the day.
- Only **27 post-migration trades** exist, made by an earlier code version.

Ranked by strength of evidence. "Expected effect" gives the direction and the size seen in the source. The size for the bots is unknown until tested.

### 1. First, log every signal with point-in-time features and R outcomes, and judge changes by expectancy, not win rate (strong, methodological)
- **What to log:** one record per *signal*, including vetoed ones (SPY gate, news gate, shadow gate, cluster cap):
  - signal time and signal price; fill price and slippage;
  - opening-range high/low and width; 1R in dollars;
  - daily ATR(14) from prior sessions and the 5-minute ATR;
  - opening-range relative volume; gap %; previous-session return;
  - SPY return since open and SPY versus VWAP;
  - news flag, score and newest-item timestamp;
  - first-candle direction;
  - the outcome under each exit variant (R multiple, maximum adverse and favorable excursion, exit reason).
- **Labels:** label each signal once, not once per bot. The three bots share entries, so their trades are the same signals with three exits, not three times the sample. A triple-barrier-style label (stop = opening-range high, target = chosen R, time barrier = 15:50) matches the meta-labeling literature. — [Hudson & Thames](https://hudsonthames.org/wp-content/uploads/2022/04/Does-Meta-Labeling-Add-to-Signal-Efficacy.pdf)
- **Effect:** no direct change in win rate, average loss or expectancy. It stops changes that raise win rate while lowering expectancy (bot c's capped 0.38–0.99R targets are exactly that risk). Why the metric matters:
  - ORB profits in Zarattini et al. came with hit ratios of 41–48%. — [paper](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
  - "Accuracy" can jump while precision barely moves. — [Hudson & Thames](https://hudsonthames.org/wp-content/uploads/2022/04/Does-Meta-Labeling-Add-to-Signal-Efficacy.pdf)
  - Sharpe can rise while F1 falls. — [OpenQuant](https://open-quant.github.io/openquant/runbooks/meta-labeling-triple-barrier/)
- **Data needs:** log fields only. Plus a historical backfill of the same entry rule on past intraday bars to reach hundreds or thousands of signals (section 4 arithmetic).
- **Trade-offs:** engineering work. Backfill and live features must come from the same code, including the IEX feed, VWAP anchor and ATR definitions.

### 2. Filter and rank by opening-range relative volume (moderate: one large-sample working paper plus a practitioner replication)
- **Change:** compute relative volume over the bots' opening-range window: 09:30–09:45 volume divided by the 14-day average of the same window. Skip signals with RV < 1.0 and rank candidates by RV. The scanner currently ranks at 09:00 on *previous-session* range and move, which is close to Zarattini's weak "base" universe (price and volume filters only).
- **Expected effect (source sizes):**
  - Win rate: 41.4% -> 48.4% (5-minute range). The 15-minute version had a 44.7% hit ratio and Sharpe 1.43.
  - Average R per trade: −0.02R -> +0.08R (RV < 1 versus RV > 1).
  - Average loss per losing trade: unchanged in R, since the stop rule is unchanged.
  - Expectancy: up.
  - Source: [Zarattini et al.](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); replication: [QuantConnect](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)
- **Data needs:** 14 sessions of same-window volume per candidate. On IEX-only bars, compare IEX with IEX history. My understanding (not verified against Alpaca docs) is that IEX is a single-venue feed, so RV will be noisier than with consolidated volume.
- **Trade-offs and caveats:**
  - The paper has no out-of-sample period, models commissions only, and does not split long from short. It uses a 10%-of-ATR stop, unlike the bots' opening-range stops.
  - With ≤6 candidates a day, the filter may leave 0–2 trades. The scanner may need to rank more names by RV after 09:45.
- **Test:** shadow-log RV for every signal first. Then compare RV ≥ 1 versus RV < 1 on backfilled signals. A 7-point win-rate difference needs about 790 per arm (my arithmetic).

### 3. Use news alignment as a feature; keep the news gate in log mode until tested (moderate for the mechanism; untested for the LLM score)
- **Change:** record for each signal whether firm-specific news came out before the signal and whether its tone agrees with a short.
- **Evidence:**
  - News-driven intraday moves drift with no reversal, net of costs. — [Jiang, Li & Wang 2021](https://papers.ssrn.com/abstract=2679614)
  - Extreme no-news moves reverse (monthly horizon, small illiquid stocks). — [Chan 2003](https://econpapers.repec.org/RePEc:eee:jfinec:v:70:y:2003:i:2:p:223-260)
- **Expected effect:** higher win rate and average R for shorts aligned with negative news; more failed breakouts with no news. Average loss is unchanged unless no-news names are excluded. Size unknown.
- **Data needs:** news timestamps strictly before the signal; the LLM score frozen at decision time.
- **Trade-offs:** LLM scores are noisy and not reproducible; small subgroups; headlines timestamped after entry would leak future information.

### 4. Condition shorts on the overnight gap and attention (moderate, peer-reviewed, but 1996–2008 and possibly decayed)
- **Change:** log the gap (prior close to open) and pre-market activity. Test shorts after attention-driven gap-ups separately from shorts after gap-downs.
- **Evidence:** attention-driven positive overnight returns reverse during the day. — [Berkman et al. 2012](https://www.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/paying-attention-overnight-returns-and-the-hidden-cost-of-buying-at-the-open/F9AAD159B512C651F09D5D52011D88E0)
- **Expected effect:** possibly a higher win rate for gap-up fades. Size unknown.
- **Trade-offs:** short squeezes in attention names can push average losses beyond 1R through gaps and slippage on plain stop orders.

### 5. Check whether the SPY gate earns its keep, using the existing log-only shadow gate (moderate at index level; weak for single-stock ORB)
- **Evidence:** the market's first half-hour return predicts its last half-hour (R² 1.6%, out-of-sample 1.2%). — [Gao et al. 2018](https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414)
- **Change:** compute counterfactual R for vetoed signals. Keep the gate only if vetoed signals have lower expectancy.
- **Expected effect:** small. The predictive R² is low and the bots' window is 09:45–11:30, not the last half-hour.
- **Data:** vetoed-signal outcomes.
- **Trade-off:** the gate removes trades and its value is unproven.

### 6. Volatility state and opening-range width (weak to moderate: futures working paper plus practitioner sweeps)
- **Change:** log opening-range width divided by *daily* ATR(14), and ATR as % of price. Test buckets. The bots currently have no range-width filter, and their 5-minute ATR mixes in pre-market bars.
- **Evidence:**
  - ORB returns differ by about 150–200 bp/day between volatility states. — [Lundström](https://ideas.repec.org/p/hhs/umnees/0861.html)
  - ATR filters: [Zarattini et al.](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [QuantConnect](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/)
- **Expected effect:** fewer very-wide-range trades, whose 1R is large and whose 1-share minimum can push risk above $50. That should lower the average dollar loss. The effect on win rate is unknown.
- **Trade-off:** fewer trades.

### 7. A pre-registered additive score before any ML (moderate cross-domain evidence that simple ≈ complex on small data)
- **Change:** score = sum of 2–4 binary flags from items 2–6, with signs fixed in advance, for example RV ≥ 1, aligned news, and opening-range width within a middle ATR band. Pick the cut-off on validation data by expectancy, and confirm it on an untouched later period.
- **Evidence:**
  - No ML benefit over logistic regression in careful comparisons. — [Christodoulou 2019](https://ora.ox.ac.uk/objects/uuid:4167c905-5171-4fc7-b157-ff36d56a73db)
  - Overfitting grows with the number of configurations tried (no more than 45 for 5 years of daily data). — [Bailey et al. 2014](https://carmamaths.org/jon/backtest.pdf)
  - Expect decay after publication. — [McLean & Pontiff 2016](https://econpapers.repec.org/RePEc:bla:jfinan:v:71:y:2016:i:1:p:5-32)
- **Expected effect:** modest gains in win rate and expectancy if the individual features hold up, with a much lower overfitting risk than ML.
- **Data:** a few hundred to about 1,000 backfilled signals.
- **Trade-off:** may leave some predictive power unused.

### 8. Only after thousands of labeled signals: a calibrated meta-labeling model, in shadow mode first (weak evidence of modest gains; strong evidence of overfitting risk)
- **Change:**
  - Model: L2 logistic regression on the pre-registered features. Try trees or bagging only if they beat it after costs.
  - Validation: purged, embargoed walk-forward.
  - Calibration: Platt scaling while there are fewer than about 1,000 calibration cases. — [Niculescu-Mizil & Caruana](https://www.cs.cornell.edu/~alexn/papers/calibration.icml05.crc.rev3.pdf)
  - Imbalance: no resampling. — [van den Goorbergh 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9382395)
  - Threshold: chosen by expectancy.
  - Rollout: run it log-only next to the live bots before letting it veto.
  - Optionally, scale the $50 risk by calibrated probability. — [Meyer, Barziy & Joubert 2023 via README](https://github.com/hudson-and-thames/meta-labeling)
- **Expected effect:**
  - Win rate up a few points at best: +3/+6 points out of sample in [Singh & Joubert](https://hudsonthames.org/wp-content/uploads/2022/04/Does-Meta-Labeling-Add-to-Signal-Efficacy.pdf); +2.2 points with a strong synthetic edge and none with a weak one in [OpenQuant](https://open-quant.github.io/openquant/runbooks/meta-labeling-triple-barrier/).
  - Trade count down 20–30% or more.
  - Average dollar loss down if sizing uses the probability.
  - Expectancy: uncertain. The median profit-factor lift was +0.02 across 154 edged sleeves, and no variant passed DSR 0.95. — [Daru Finance](https://daru.finance/research-review/lopez-de-prado/labeling-and-cross-validation)
- **Data:** about 4,300 signals per arm to confirm a 3-point win-rate gain (my arithmetic). This is only feasible from a multi-year historical backfill.
- **Trade-offs:** complexity; retraining; differences between backfill and live features; decay; easy to fool yourself without counting trials.

### 9. Not recommended (strong evidence against for this setting)
- **Deep learning on order books or ticks (DeepLOB and similar).** Their accuracy was measured over a few order-book events without costs, it does not turn into actionable signals, and it fails on new data. The bots poll every 5 minutes on IEX bars. — [DeepLOB](https://arxiv.org/abs/1808.03668); [Briola et al. 2025](https://discovery.ucl.ac.uk/id/eprint/10218102); [Prata et al. 2024](https://arxiv.org/abs/2308.01915v2)
- **SMOTE or over/under-sampling.** — [van den Goorbergh 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9382395)
- **Isotonic calibration on small samples.** — [Niculescu-Mizil & Caruana](https://www.cs.cornell.edu/~alexn/papers/calibration.icml05.crc.rev3.pdf)
- **Wide hyperparameter or feature searches.** — [Bailey et al.](https://carmamaths.org/jon/backtest.pdf)
- **Accuracy as the success metric.**
- **Treating the three bots' fills as independent samples.**
- **Concluding anything about win rate from the current 27 trades.** The 95% interval is about ±19 points (my arithmetic).
