# Position sizing and portfolio-level risk controls for an intraday ORB strategy (US stocks)

Scope: which sizing and portfolio risk rules cut drawdowns and tail losses without destroying expectancy, for
three Alpaca paper-trading opening-range-breakout (ORB) bots (bot b, bot c, bot f). Written 2026-11-30.

Evidence labels: **[PEER]** peer-reviewed journal; **[WP]** working paper with data (SSRN/NBER/arXiv);
**[DOC]** official broker documentation; **[PRAC]** practitioner/vendor/blog material (weak evidence);
**[SECONDARY]** a number taken from a summary of the paper, not from the paper itself; **[MY CALC]** my own
calculation (not from any source); **[UNVERIFIED]** could not be confirmed in this session.

Method note: primary texts were read in full where possible (ORB stocks-in-play paper, SPY intraday momentum
paper, Cederburg et al., Harvey et al., MacLean-Thorp-Ziemba, Busseti-Ryu-Boyd, Almgren et al., Garvey-Murphy-Wu,
Moreira-Muir NBER version, Baltussen et al.). Other papers were checked at abstract level. The session's
web-search budget ran out partway through, so 2025-2026 literature could not be searched further; newer evidence
found is limited to 2024 papers listed below.

## 1. Fixed-fractional risk per trade vs volatility-scaled (ATR) sizing vs equal-dollar positions

### Takeaway
I found no peer-reviewed head-to-head test of fixed-fractional, ATR-scaled and equal-dollar sizing for intraday
US stock breakouts. The one detailed ORB-on-US-stocks study sizes each trade so that a stop-out costs 1% of
equity, with the stop at 10% of the 14-day ATR and a 4x gross-leverage cap. That is stop-distance
(volatility-normalized) sizing, and in practice the leverage cap, not the 1% rule, probably limits most trades.
The broader volatility-targeting evidence (60+ assets, 1926-2017) shows one robust benefit: a thinner left tail and
lower vol-of-vol. Sharpe gains appear only for "risk assets" such as equities. When vol targeting is allowed to
lever up in calm periods, drawdowns can rise: in a 2024 intraday SPY momentum study, maximum drawdown went from
12% to 25%.

### Cited Findings
- **Zarattini, Barbon & Aziz (2024), "A Profitable Day Trading Strategy For The U.S. Equity Market"** [WP],
  SSRN 4729284 / Swiss Finance Institute RP 24-98 — [SSRN](https://ssrn.com/abstract=4729284);
  [PDF](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content);
  [IDEAS](https://ideas.repec.org/p/chf/rpseri/rp2498.html).
  - Market and sample: all US stocks (NYSE and Nasdaq), 1 Jan 2016 - 31 Dec 2023, more than 7,000 stocks. Filters:
    opening price > $5, 14-day average volume >= 1,000,000 shares, 14-day ATR > $0.50.
  - Method: 5-minute ORB. Long only if the first 5-minute candle is bullish, short only if it is bearish. Entry is a
    stop order at the 5-minute high or low. The stop loss sits at 10% of the 14-day ATR from the entry; otherwise
    the position is closed at the end of the day.
  - Sizing: "Each stock was traded such that in case of the stop loss being hit, the resulting loss incurred on the
    capital deployed for that position would be 1%." The study also imposes "a maximum leverage constraint at 4x".
    Footnote 3: "The leverage constraint may imply that in some trades, the maximum loss per trade is less than 1%."
    Starting capital $25,000; commission $0.0035 per share; no other slippage is modelled.
  - Results, Tables 1-3:

    | Strategy | Total return | IRR | Volatility | Sharpe | Hit ratio | MDD | Worst day | Alpha | Beta |
    |---|---|---|---|---|---|---|---|---|---|
    | ORB base (all stocks) | 29% | 3.2% | 6.6% | 0.48 | 41.4% | 13% | -0.8% | 3.3% | 0.01 |
    | 5-min ORB, RVol >= 100%, top 20 | 1,637% | 41.6% | 14.8% | 2.81 | 48.4% | 12% | -1.61% | 35.8% | 0.00 |
    | 15-min ORB, RVol, top 20 | 272% | 17.4% | 12.2% | 1.43 | 44.7% | 11% | n/a | 16.9% | -0.01 |
    | 30-min ORB, RVol, top 20 | 21% | 2.3% | 11.1% | 0.21 | 42.4% | 35% | n/a | 2.8% | 0.01 |
    | 60-min ORB, RVol, top 20 | 39% | 4.1% | 10.2% | 0.40 | 42.3% | 21% | n/a | 4.4% | 0.01 |
    | S&P 500 buy and hold | 198% | 14.2% | 18.3% | 0.78 | 54.9% | 34% | -10.9% | 0 | 1.00 |

    The S&P 500 row shows a 54.9% hit ratio, so "hit ratio" is probably the share of positive days, not the
    per-trade win rate (my reading; the definition is not given in the text I extracted).
  - Relative volume (Fig. 4): average PnL per trade was -0.02R when opening-range relative volume was below 100%,
    0.08R above 100%, and 0.38R above 30x.
  - The authors note that the worst day "slightly deteriorated, likely due to the more concentrated nature of the
    portfolio (in fact, in the ORB + Rel Vol portfolio we traded only the top 20 stocks)."
  - Status: in-sample backtest, not peer reviewed. The co-authors run day-trading education and prop businesses
    (Bear Bull Traders, Peak Capital Trading), so there is a potential conflict of interest. Weak replications: a
    QuantConnect forum replication reportedly got a Sharpe of 2.4 with beta near zero under its own setup
    [PRAC][SECONDARY] ([QuantConnect](https://www.quantconnect.com/forum/discussion/18444/opening-range-breakout-for-stocks-in-play/)).
    An MQL5 blog replication of the authors' earlier index ORB on five index CFDs reported that gross results
    reproduced but net results were about zero [PRAC][SECONDARY], in a different market
    ([MQL5](https://www.mql5.com/en/blogs/post/776235)). I found no post-2023 out-of-sample test.
- **Zarattini, Aziz & Barbon (2024), "Beat the Market: An Effective Intraday Momentum Strategy for S&P500 ETF
  (SPY)"** [WP], Concretum Research / University of St. Gallen. The full text was read from a PDF copy; the exact
  SSRN URL is [UNVERIFIED] because SSRN blocked automated access. The paper is related to, but not the same as,
  [Zarattini & Aziz's QQQ ORB paper](https://papers.ssrn.com/abstract=4416622).
  - Market and sample: SPY, May 2007 - April 2024, IQFeed intraday data. Costs: $0.0035 per share commission plus
    $0.001 per share slippage.
  - Sizing rule: Shares_t = AUM_{t-1} x min(4, sigma_target / sigma_SPY,t) / Open_t,9:30, where sigma_target = 2%
    daily and sigma_SPY,t is the 14-day standard deviation of daily returns. In the authors' words, if recent daily
    volatility "is 4%, we would trade with half of the capital; conversely, if it is 1%, we would utilize a leverage
    of 2"; leverage is capped at 4x.
  - Results (Table 3):

    | Variant | Total return | IRR | Volatility | Sharpe | Hit ratio | MDD |
    |---|---|---|---|---|---|---|
    | Opposite-band stop | 178% | 6.2% | 10.9% | 0.61 | 54% | 21% |
    | Current band + VWAP trailing stop | 380% | 9.7% | 7.7% | 1.24 | 43% | 12% |
    | Same, plus dynamic vol-targeted size | 1,985% | 19.6% | 14.3% | 1.33 | 43% | 25% |
    | SPY buy and hold | 227% | 7.2% | 20.2% | 0.45 | 54% | 56% |

    Volatility targeting with up to 4x leverage roughly doubled volatility and maximum drawdown, while Sharpe rose
    only from 1.24 to 1.33.
  - By VIX at the open (Fig. 8): Sharpe is about 1.50 when VIX > 6 and about 3.50 when VIX > 40, then falls at even
    higher VIX levels.
  - Status: in-sample, not peer reviewed, same author group as the ORB paper.
- **Harvey, Hoyle, Korgaonkar, Rattray, Sargaison & Van Hemert (2018), "The Impact of Volatility Targeting",
  Journal of Portfolio Management 45(1):14-33** [PEER] —
  [PDF](https://people.duke.edu/~charvey/Research/Published_Papers/P135_The_impact_of.pdf).
  - Market and sample: 60+ assets, with daily data from 1926 for US equities, 5-minute S&P 500 futures data from
    1988, plus bonds, credit, commodities, FX, 60-40 and risk-parity portfolios.
  - Method: scale exposure by the inverse of exponentially weighted realized volatility (various half-lives) to a
    constant target.
  - US equities 1927-2017: Sharpe rises from 0.40 unscaled to 0.48-0.51 when vol-scaled, "not very sensitive to the
    choice of volatility estimate". The regression intercept is 0.64 bp per day (t = 3.05). Vol-of-vol and the left
    tail (mean shortfall) "materially improve", most of all with the most responsive estimators, and "volatility
    scaling cuts both the left and right tails".
  - Vol targeting "also reduces the maximum drawdowns for both the balanced and risk parity portfolios".
  - For bonds, currencies and commodities the Sharpe effect is "negligible". The one effect seen across all assets
    is that it "reduces the likelihood of extreme returns (and the volatility of volatility)".
  - Mechanism: the leverage effect (returns and volatility are negatively related) gives vol scaling some
    "momentumness". One-month momentum explains R^2 = 45% (20-day half-life) to 60% (90-day half-life) of the
    cross-asset variation in Sharpe improvement.
  - Costs: about 0.066% per year for a 10%-volatility strategy with a 10-day half-life.
  - Status: long samples and a simple rule, but in-sample. Most authors are from Man AHL (practitioners).
- **Moreira & Muir, leverage needed for vol scaling** [WP version of a PEER paper]: in the volatility-managed market
  portfolio the median weight is near 1, but the 75th, 90th and 99th percentiles are 1.6, 2.6 and 6.4. Using
  volatility instead of variance brings the 99th percentile down to about 3. Capping weights at 1 or 1.5 leaves
  Sharpe ratios unchanged but lowers alphas
  ([NBER w22208](https://www.nber.org/papers/w22208); see section 3).

### Inferences
- Sizing does not change the per-trade win rate; it changes how much each trade weighs in dollars.
  - Stop-distance (fixed-R) sizing makes every stop-out cost about 1R in dollars, apart from slippage and gaps.
  - Equal-dollar sizing makes the dollar loss proportional to stop width in %, so wide-range, high-volatility names
    dominate the loss tail and the R-statistics no longer map to dollars.
  - The ORB paper's evidence (PnL measured "in R") presumes R-normalized sizing.
- The 4x cap probably binds in the ORB paper [MY CALC]. With a stop at 10% of ATR and ATR at 4% of price, the stop
  is 0.4% of price. A 1% equity risk then needs a notional of 250% of equity per position, so a 4x gross cap allows
  only about 1.6 full-risk positions. With up to 20 names a day, most trades must have been sized by the leverage
  cap, consistent with footnote 3 and the -1.61% worst day. The "1% risk per trade" headline overstates realized
  per-trade risk; the portfolio-level cap does the real risk control.
- Vol targeting lowers tail risk when it only scales down. If it may scale up (leverage in calm regimes), it raises
  average exposure, and drawdowns can grow (SPY study: maximum drawdown 12% to 25%).
- Fixed-fractional (compounding) and fixed-dollar (non-compounding) risk give the same expectancy in R. They differ
  only in how dollar drawdowns and growth compound, which is immaterial at small risk levels.

### Gaps
- No peer-reviewed, out-of-sample comparison of fixed-fractional vs ATR vs equal-dollar sizing for intraday US stock
  breakouts was found.
- The ORB paper does not report the realized distribution of per-trade risk under the 4x cap, the per-trade win
  rate, or average win and loss in R.
- The ORB stocks-in-play result has not been independently replicated out of sample in peer-reviewed form. Only
  weak forum and blog replications were found.

## 2. Kelly and fractional Kelly under estimation error; risk-of-ruin and drawdown formulas

### Takeaway
Kelly maximizes long-run growth but is dangerous with estimated inputs:
- Errors in means cost about 10-20 times more than errors in variances.
- Betting twice the Kelly amount gives roughly zero growth.
- Half Kelly keeps about 75% of the growth and, in the continuous approximation, cuts the chance of ever halving
  from 50% to 12.5%.

For realistic ORB statistics (win rate 35-60%, payoff 1-3R), full Kelly asks for 2.5-47% of equity per trade. That
is absurd for correlated, simultaneous intraday positions with gap risk. A prudent ceiling is at most 1/4 Kelly,
computed from a conservative (lower-confidence) edge estimate and divided by the effective number of simultaneous
bets. In practice that means about 0.25-1% of equity per trade. Drawdown-constrained Kelly (Busseti, Ryu & Boyd)
beats plain fractional Kelly for the same drawdown risk. For the bots, with a fixed $50 risk and 27 live trades,
ruin is not the binding risk; the risk is not knowing whether expectancy is positive.

### Cited Findings
- **MacLean, Thorp & Ziemba (2010), "Long-term capital growth: the good and bad properties of the Kelly and
  fractional Kelly capital growth criteria", Quantitative Finance 10(7):681-687, doi:10.1080/14697688.2010.506108**
  [PEER] — open companion text "Good and bad properties of the Kelly criterion" (Jan 2010):
  [PDF](https://www.stat.berkeley.edu/~aldous/157/Papers/Good_Bad_Kelly.pdf).
  - Kelly "maximizes the limiting exponential growth rate of wealth", but "its suggested wagers may be very large.
    Hence, the Kelly criterion can be very risky in the short term."
  - In continuous time, "betting exactly double the Kelly criterion amount leads to a growth rate equal to the risk
    free rate".
  - "Given the extreme sensitivity of E log calculations to errors in mean estimates, these estimates must be
    accurate and to be on the safe side, the size of the wagers should be reduced."
  - "Practitioners who wish to protect capital above all, sharply reduce risk as their drawdown increases."
  - Blackjack example (p = 0.51, 2% edge; table attributed to MacLean & Ziemba 1999):

    | Kelly fraction | P(doubling before halving) | Relative growth |
    |---|---|---|
    | 0.1 | 0.999 | 0.19 |
    | 0.2 | 0.998 | 0.36 |
    | 0.3 | 0.98 | 0.51 |
    | 0.4 | 0.94 | 0.64 |
    | 0.5 | 0.89 | 0.75 |
    | 0.6 | 0.83 | 0.84 |
    | 0.7 | 0.78 | 0.91 |
    | 0.8 | 0.74 | 0.96 |
    | 0.9 | 0.70 | 0.99 |
    | 1.0 | 0.67 | 1.00 |
    | 1.5 | 0.56 | 0.75 |
    | 2.0 | 0.50 | 0.00 |

  - Bad property: "for coin tossing, any fixed fraction strategy has the property that if the number of wins equals
    the number of losses then the bettor is behind", W_2n = W_0(1 - f^2)^n.
- **Chopra & Ziemba (1993)**, as tabulated in the MacLean-Thorp-Ziemba paper [PEER, via MTZ]: in cash-equivalent
  loss, errors in means vs variances vs covariances matter roughly 20:2:1. At risk tolerance 50 the ratios are 22.50
  (means vs covariances), 10.98 (means vs variances) and 2.05 (variances vs covariances)
  ([MTZ PDF](https://www.stat.berkeley.edu/~aldous/157/Papers/Good_Bad_Kelly.pdf)).
- **Baker & McHale (2013), "Optimal Betting Under Parameter Uncertainty: Improving the Kelly Criterion", Decision
  Analysis 10(3):189-199, doi:10.1287/deca.2013.0271** [PEER]. Kelly "ignores uncertainty in the probability of
  winning"; shrunken Kelly stakes beat "raw" Kelly in a simulation study and on tennis betting data. One
  approximation gives a "back of envelope" shrinkage factor. The exact formula was not verified
  ([EconPapers](https://econpapers.repec.org/RePEc:inm:ordeca:v:10:y:2013:i:3:p:189-199)).
- **Busseti, Ryu & Boyd (2016), "Risk-constrained Kelly gambling"** [WP], arXiv:1603.06183. A journal version
  (Journal of Investing, 2016) is [UNVERIFIED] — [arXiv](https://arxiv.org/abs/1603.06183).
  - Drawdown risk is defined as Prob(W_min < alpha).
  - Bound: for lambda = log(beta)/log(alpha), the condition E[(r^T b)^(-lambda)] <= 1 implies
    Prob(W_min < alpha) < beta. This makes the risk-constrained problem convex. Example: alpha = 0.7 and beta = 0.1
    give lambda = 6.456.
  - Numerical example (10,000 Monte Carlo paths, 100 periods):

    | Bet | Growth | P(drawdown > 30%) |
    |---|---|---|
    | Kelly | 0.062 | 0.397 |
    | RCK, lambda = 6.456 | 0.043 | 0.073 (bound 0.100) |
    | RCK, lambda = 5.5 | 0.047 | 0.099 |

  - The bound is "typically around 30% or so higher than the actual risk". The method "yields bets that out perform
    fractional-Kelly bets for the same drawdown risk level or growth rate."
- **Thorp's fractional-Kelly drawdown formula** P(V(t)/V0 <= x for some t) = x^(2/c - 1) is widely attributed to
  Thorp (2006), "The Kelly criterion in blackjack, sports betting and the stock market". The primary text was
  [UNVERIFIED] (the fetch redirected to an archive that was not used). I re-derived it below [MY CALC]; it
  reproduces the MacLean-Ziemba table exactly.
- **Ralph Vince's "optimal f" / leverage-space work** (practitioner books) was not reviewed in this session
  [UNVERIFIED].

### Inferences
#### Formulas (standard results; derivations and numbers are [MY CALC])
- Expectancy per trade in R: E = p·b - (1 - p), where p is the win rate, b the average win in R, and a loss = -1R.
  Breakeven win rate p_BE = 1/(1 + b):

  | b | 0.5 | 0.7 | 1.0 | 1.25 | 1.5 | 2.0 | 3.0 |
  |---|---|---|---|---|---|---|---|
  | p_BE | 66.7% | 58.8% | 50% | 44.4% | 40% | 33.3% | 25% |

- Kelly risk fraction for a two-outcome trade, as the fraction of equity lost at the stop: f* = p - (1 - p)/b = E/b.
- Growth per trade: g(f) = p·ln(1 + b·f) + (1 - p)·ln(1 - f). In the continuous approximation the relative growth
  at Kelly multiple c is c(2 - c): 0.75 at half Kelly, 0.44 at quarter Kelly, 0 at 2x Kelly.
- Drawdown probability in the continuous lognormal approximation: P(equity ever falls to fraction x of its start
  or peak) = x^(2/c - 1). Similarly P(double before halving) = (2^g - 1)/(2^g - 2^(-g)) with g = 2/c - 1. This
  reproduces the MTZ table: c = 1 gives 0.67, c = 0.5 gives 0.89, c = 2 gives 0.50.
- Ruin with fixed-dollar risk per trade (non-compounding, like the bots' $50): P(ever losing a budget of B R)
  = e^(-theta·B), where theta solves p·e^(-theta·b) + (1 - p)·e^(theta) = 1. The Brownian approximation is
  e^(-2·mu·B/sigma^2), with mu = E and sigma^2 the variance per trade in R^2.
- Simultaneous correlated bets: N_eff = N / (1 + (N - 1)·rho). In the small-bet mean-variance approximation, each
  position's Kelly fraction is about mu / (sigma^2·(1 + (N - 1)·rho)). Four positions at rho = 0.6 therefore get
  about 36% of the single-bet Kelly fraction each.

#### Table A — expectancy and full-Kelly risk per trade [MY CALC]
Each cell shows E per trade / f*.

| win rate | b = 1.0 | b = 1.5 | b = 2.0 | b = 2.5 | b = 3.0 |
|---|---|---|---|---|---|
| 0.35 | -0.30R / 0 | -0.125R / 0 | +0.05R / 2.5% | +0.225R / 9.0% | +0.40R / 13.3% |
| 0.40 | -0.20R / 0 | 0.00R / 0 | +0.20R / 10.0% | +0.40R / 16.0% | +0.60R / 20.0% |
| 0.45 | -0.10R / 0 | +0.125R / 8.3% | +0.35R / 17.5% | +0.575R / 23.0% | +0.80R / 26.7% |
| 0.50 | 0.00R / 0 | +0.25R / 16.7% | +0.50R / 25.0% | +0.75R / 30.0% | +1.00R / 33.3% |
| 0.55 | +0.10R / 10.0% | +0.375R / 25.0% | +0.65R / 32.5% | +0.925R / 37.0% | +1.20R / 40.0% |
| 0.60 | +0.20R / 20.0% | +0.50R / 33.3% | +0.80R / 40.0% | +1.10R / 44.0% | +1.40R / 46.7% |

Discrete check of relative growth by Kelly multiple c, across the five (p, b) cases tested [MY CALC]:

| c | 0.1 | 0.25 | 0.5 | 1.0 | 1.5 | 2.0 |
|---|---|---|---|---|---|---|
| Relative growth | 0.19-0.20 | 0.44-0.46 | 0.75-0.77 | 1.00 | 0.75-0.79 | -0.03 to +0.17 |

#### Table B — P(equity ever falls by X), continuous approximation [MY CALC]

| Kelly multiple c | -10% | -20% | -30% | -50% | Relative growth |
|---|---|---|---|---|---|
| 0.10 | 13.5% | 1.4% | 0.1% | ~0 | 0.19 |
| 0.20 | 38.7% | 13.4% | 4.0% | 0.2% | 0.36 |
| 0.25 | 47.8% | 21.0% | 8.2% | 0.8% | 0.44 |
| 0.33 | 58.7% | 32.3% | 16.4% | 3.0% | 0.55 |
| 0.50 | 72.9% | 51.2% | 34.3% | 12.5% | 0.75 |
| 1.00 | 90.0% | 80.0% | 70.0% | 50.0% | 1.00 |
| 1.50 | 96.5% | 92.8% | 88.8% | 79.4% | 0.75 |

Fixed-fractional risk r per trade expressed as a Kelly multiple (c = r/f*) and P(ever -20%) [MY CALC]:

| Case | f* | r = 0.5% | r = 1% | r = 2% |
|---|---|---|---|---|
| p = 0.45, b = 2 | 17.5% | c = 0.029, ~0 | c = 0.057, 0.05% | c = 0.114, 2.5% |
| p = 0.40, b = 2 or p = 0.55, b = 1 | 10% | c = 0.05, 0.017% | c = 0.10, 1.4% | c = 0.20, 13.4% |
| p = 0.35, b = 3 | 13.3% | ~0 | 0.33% | 6.4% |

With a genuinely positive edge, 0.25-1% risk per trade is a tiny Kelly fraction and drawdowns are mild. The danger
is a zero or negative edge, shown next.

#### Table C — Monte Carlo, 250 trades (about one year), i.i.d. two-outcome trades, compounding [MY CALC]
20,000 paths per row.

| Case | E | Risk 0.5%: median MDD / P(MDD>20%) | Risk 1%: median MDD / P(MDD>20%) / 95th pct | Risk 2%: median MDD / P(MDD>20%) |
|---|---|---|---|---|
| p = 0.45, b = 2.0 | +0.35R | 4.9% / 0.0% | 9.7% / 1.0% / 15.9% | 18.7% / 44% |
| p = 0.55, b = 1.0 | +0.10R | 5.4% / 0.0% | 10.5% / 3.5% / 18.6% | 20.2% / 52% |
| p = 0.35, b = 3.0 | +0.40R | 6.4% / 0.0% | 12.4% / 5.9% / 20.6% | 23.6% / 76% |
| p = 0.40, b = 1.5 | 0.00R | 10.2% / 3.8% | 19.8% / 49% / 35.1% | 36.6% / 96% |

At zero edge and 1% risk, the median one-year maximum drawdown is about 20% and the year is a loss about 54% of
the time.

#### Table D — losing streaks: P(at least one run of k or more losses in 250 trades) [MY CALC]

| Win rate | k = 5 | k = 8 | k = 10 | k = 12 | Typical longest run |
|---|---|---|---|---|---|
| 0.35 | 100% | 95% | 70% | 39% | ~10 |
| 0.45 | 99.8% | 61% | 24% | 8% | ~8 |
| 0.50 | 98.6% | 38% | 11% | 3% | ~7 |
| 0.60 | 79% | 9% | 1.5% | 0.2% | ~5-6 |

#### Table E — estimation error [MY CALC]
- Standard error of a 45% win rate:

  | Trades | SE | 95% CI half-width |
  |---|---|---|
  | 27 | ±9.6 pp | ±18.8 pp |
  | 100 | ±5.0 pp | ±9.8 pp |
  | 300 | ±2.9 pp | ±5.6 pp |
  | 1,000 | ±1.6 pp | ±3.1 pp |

- Trades needed to show E > 0 at about 95% confidence, n ≈ (1.96·sd/E)^2:

  | E | Trade sd | Trades needed |
  |---|---|---|
  | 0.05R | 1.2R | ~2,200 |
  | 0.10R | 1.2R | ~550 |
  | 0.20R | 1.3R | ~160 |
  | 0.30R | 1.4R | ~85 |

- Overbetting from an optimistic win-rate estimate:
  - True p = 0.40 but estimated 0.45 (b = 2): Kelly is computed at 17.5% vs a true 10%. That is c = 1.75, and
    growth falls to 48% of the true optimum.
  - True p = 0.45 but estimated 0.50 (b = 2): c = 1.43, growth 83% of optimum.
  - True p = 0.50 but estimated 0.55 (b = 1): the true edge is zero, so any positive stake has negative growth.

#### Table F — ruin of a fixed-dollar budget (non-compounding, like the bots' $50 per trade) [MY CALC]
P(ever losing B R); the Brownian approximation is very close.

| Case | E | 10R | 20R | 30R | 50R |
|---|---|---|---|---|---|
| p = 0.45, b = 1.5 | +0.125R | 19% | 3.7% | 0.7% | 0.03% |
| p = 0.40, b = 1.75 | +0.10R | 32% | 10% | 3.4% | 0.35% |
| p = 0.55, b = 1.0 | +0.10R | 13% | 1.8% | 0.24% | ~0 |
| p = 0.35, b = 2.0 | +0.05R | 61% | 37% | 23% | 8.4% |

Caveats for all tables: they assume i.i.d. two-outcome trades with a loss of exactly 1R. Real ORB outcomes are a
continuum (end-of-day exits at partial R), have fat tails (gaps through stops) and are correlated within a day
(section 4), so real drawdowns will be worse.

### Gaps
- Thorp's primary text with the x^(2/c - 1) formula was not opened in this session; the formula is re-derived
  [MY CALC].
- Baker & McHale's exact shrinkage factor was not verified.
- No study was found that applies Kelly or fractional Kelly to intraday equity breakout trades specifically.
- Vince's optimal-f claims were not reviewed.

## 3. Volatility management (Moreira-Muir, Barroso-Santa-Clara, Daniel-Moskowitz) and what carries over intraday

### Takeaway
Scaling exposure down after high realized volatility reliably cuts tail risk and, in-sample, raises Sharpe for
equity and especially momentum strategies. Out-of-sample and after costs, the Sharpe gain is not systematic: in
Cederburg et al., 53 of 103 strategies improved and 50 got worse, and Barroso and Detzel find the gains outside the
market factor disappear after costs. The part that holds up best is momentum-crash protection: monthly momentum
crashes happen in high-volatility "panic" states, during sharp market rebounds.

For intraday momentum the evidence points the other way on expectancy: intraday market momentum is stronger on
more volatile days, and in the SPY study Sharpe was higher when VIX was high. Cutting exposure on volatile days can
therefore cut the best trades. What carries over:
- Normalize risk per trade by volatility (stop-distance sizing already does this).
- Do not lever up in calm regimes.
- Treat sharp market-rebound days as the main crash risk for a short-biased intraday book. This is an analogy,
  untested intraday.

### Cited Findings
- **Moreira & Muir (2017), "Volatility-Managed Portfolios", Journal of Finance 72(4):1611-1644** [PEER] —
  [NBER w22208](https://www.nber.org/papers/w22208); [PDF](https://www.nber.org/papers/w22208.pdf).
  - Abstract: managed portfolios "that take less risk when volatility is high produce large alphas, substantially
    increase factor Sharpe ratios, and produce large utility gains for mean-variance investors". This holds for the
    market, value, momentum, profitability, ROE and investment factors and for currency carry.
  - Market portfolio (NBER version, numbers may differ from the published version): "an alpha of 4.9%, an Appraisal
    ratio of 0.33, and an overall 25% increase in the buy-and-hold Sharpe ratio".
  - Costs: the strategy survives assumed costs of 1 bp, 10 bps (taken from Frazzini et al. 2015, "which assumes the
    investor is trading about 1% of daily volume") and an extra 4 bps for high-VIX periods.
  - Capping leverage at 1 or 1.5 leaves Sharpe ratios unchanged (weight distribution in section 1).
  - Scaling: monthly factor return times c divided by the previous month's realized variance.
  - Market: US equities, monthly rebalancing.
- **Cederburg, O'Doherty, Wang & Yan (2020), "On the performance of volatility-managed portfolios", Journal of
  Financial Economics 138(1):95-117** [PEER] — [PDF](https://www.lehigh.edu/~xuy219/research/COWY.pdf).
  - Sample: 103 US equity strategies (Moreira-Muir's 9 factors plus 94 anomalies).
  - Direct Sharpe comparison: the volatility-managed version wins in 53 cases and the original in 50. Only 8 are
    significant in favour of vol management, "concentrated among momentum-related strategies".
  - Spanning alphas: 77 of 103 are positive (23 significantly positive, 3 significantly negative). But the implied
    strategies need ex-post weights; real-time combinations earn a lower certainty-equivalent return than the
    original portfolio in 72 of 103 cases. This is robust to window lengths, risk aversion and leverage
    constraints.
  - Cause: "structural instability in the underlying spanning regressions".
  - Momentum factor in-sample (Table 3): alpha 12.39% (t = 7.31), appraisal ratio 0.86. The ex-post combination
    Sharpe is 0.99 vs 0.48 for the original, and CER is 9.74% vs 2.35%. Momentum, ROE and BAB are the factors with
    real out-of-sample utility gains.
- **Barroso & Detzel (2021), "Do limits to arbitrage explain the benefits of volatility-managed portfolios?",
  Journal of Financial Economics 140(3):744-767** [PEER]. Abstract, as quoted in listings: "Even using six
  cost-mitigation strategies, after transaction costs, volatility management of asset-pricing factors besides the
  market return generally produces zero abnormal returns and significantly reduces Sharpe ratios." The managed
  market portfolio is the exception (its outperformance is reported as limited to high-sentiment periods). The full
  text was not read ([EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:140:y:2021:i:3:p:744-767)).
- **DeMiguel, Martín-Utrera & Uppal (2024), "A Multifactor Perspective on Volatility-Managed Portfolios", Journal of
  Finance 79(6):3859-3891** [PEER] — [LBS](https://lbsresearch.london.edu/id/eprint/3716).
  - A conditional multifactor portfolio, with weights that fall as market volatility rises, "outperforms its
    unconditional counterpart ... even out-of-sample and net of costs".
  - A roughly 13% higher out-of-sample net Sharpe comes only from a secondary summary [SECONDARY][UNVERIFIED].
  - This is the main 2024 counterpoint to the critiques.
- **Barroso & Santa-Clara (2015), "Momentum has its moments", JFE 116(1):111-120** [PEER] —
  [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:116:y:2015:i:1:p:111-120).
  - Abstract: momentum risk is time-varying and predictable; managing it "virtually eliminates crashes and nearly
    doubles the Sharpe ratio".
  - Sample: US stocks 1927-2011. Momentum (WML) is scaled by the realized variance of daily returns over the prior
    6 months.
  - Numbers from a secondary source [SECONDARY]: Sharpe 0.53 to 0.97, excess kurtosis 18.2 to 2.7, skewness -2.5
    to -0.4 ([ETF.com / Swedroe](https://www.etf.com/node/94292.md)). The primary PDF was blocked by bot checks.
  - Cederburg et al.'s replication confirms that momentum is where vol management works best.
- **Daniel & Moskowitz (2016), "Momentum crashes", JFE 122(2):221-247** [PEER] —
  [NBER w20439](https://www.nber.org/papers/w20439).
  - Momentum crashes "are partly forecastable. They occur in 'panic' states - following market declines and when
    market volatility is high - and are contemporaneous with market rebounds."
  - An "implementable dynamic momentum strategy ... approximately doubles the alpha and Sharpe Ratio of a static
    momentum strategy".
  - The results are robust across time periods, international equity markets and other asset classes.
  - Monthly cross-sectional momentum, not intraday.
- **Gao, Han, Li & Zhou (2018), "Market intraday momentum", JFE 129(2):394-414** [PEER] —
  [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414).
  - SPY 1993-2013: the first half-hour return (from the prior close) predicts the last half-hour return.
  - The predictability "is stronger on more volatile days, on higher volume days, on recession days, and on major
    macroeconomic news release days".
  - It also appears in ten other heavily traded ETFs.
- **Baltussen, Da, Lammers & Martens (2021), "Hedging demand and market intraday momentum", JFE 142(1):377-403**
  [PEER] ([IDEAS](https://ideas.repec.org/a/eee/jfinec/v142y2021i1p377-403.html)).
  - Sample: more than 60 futures (equities, bonds, commodities, currencies), 1974-2020.
  - The last-30-minute return is "positively predicted by the return during the rest of the day". The effect is
    "economically and statistically highly significant, and reverts over the next days".
  - It is linked to gamma hedging by options market makers and leveraged ETFs.
- **Zarattini, Aziz & Barbon (2024)** [WP]: intraday SPY momentum Sharpe is about 1.50 when VIX > 6 and about 3.50
  when VIX > 40. Vol-targeted sizing with up to 4x leverage raised maximum drawdown from 12% to 25% (section 1).
- **Harvey et al. (2018)** [PEER]: vol targeting reduces extreme returns in every asset class. The Sharpe benefit is
  limited to risk assets and comes from the leverage effect (section 1).

### Inferences
- Carries over to intraday ORB:
  - Per-trade risk normalization: size equals the risk budget divided by stop distance, which is proportional to
    OR height or ATR. This is the trade-level analogue of constant-volatility scaling, and the ORB paper uses it.
  - Never raise exposure above the base level when volatility is low; that is where the SPY study's drawdown grew.
- Does not clearly carry over: monthly-style "scale down when volatility is high" at the day level.
  - Intraday momentum is stronger on volatile days (Gao et al.; SPY study by VIX), so a day-level vol overlay could
    remove the best trading days.
  - The monthly results also decayed or failed out of sample and after costs for most factors (Cederburg; Barroso &
    Detzel). Any overlay should be judged on out-of-sample paper results, not on backtest alpha.
- Plausible analogue, untested intraday: the momentum-crash mechanism (sharp rebounds after declines in
  high-volatility states) maps onto the main tail risk of a short-only breakout book, an intraday market reversal or
  short squeeze. That argues for a down-only risk cut, or a hard cap on aggregate short risk, on high-volatility
  gap-down days rather than general vol targeting.
- Decay: Moreira-Muir's in-sample alphas held in Cederburg's broader sample, but real-time implementation did not.
  DeMiguel et al. (2024) argue that a multifactor conditional design survives. No study tests this for intraday
  strategies.

### Gaps
- No peer-reviewed study of volatility-managed sizing for intraday stock ORB or intraday breakout portfolios was
  found.
- Barroso & Santa-Clara's figures are secondary (primary PDF blocked).
- DeMiguel et al.'s numeric improvement is unverified.
- 2025-2026 follow-ups could not be searched (search budget exhausted).

## 4. Correlation and concentration of simultaneous breakout positions

### Takeaway
Simultaneous same-direction breakout trades are not independent bets:
- Average correlation between stocks rises through the trading day.
- Correlations with the market are higher in down moves.
- Market-wide intraday momentum is a common factor.

Correlation does not change expectancy; it fattens the tail of daily P&L. In my simulation, four same-direction
1R positions all stop out on 9% of days if independent and on 18-42% of days at latent correlation 0.3-0.9. The ORB
study's long/short book had a beta of about zero and a worst day of only -0.8% to -1.61%, and the authors blame the
worse figure on concentration. Evidence-consistent controls are a cap on aggregate open risk measured in R, a cap
on net (same-direction) exposure or beta, and clusters defined by realized correlation rather than sector labels.
Direct ORB-specific tests of these caps were not found.

### Cited Findings
- **Allez & Bouchaud (2011), "Individual and collective stock dynamics: intra-day seasonalities", New Journal of
  Physics 13, 025010** [PEER] — [arXiv 1009.4785](https://arxiv.org/abs/1009.4785).
  - "We find that the average correlation between stocks increases throughout the day, leading to a smaller
    relative dispersion between stocks."
  - The morning is dominated by sector- or stock-specific effects; the market factor gains influence later in the
    day.
  - Sample: large-cap NYSE stocks, minute data. The exact period was not verified.
  - The finding was reportedly reproduced on CAC40 data by Tilak et al. [SECONDARY]
    ([IDEAS](https://ideas.repec.org/p/arx/papers/1009.4785.html)).
- **Ang & Chen (2002), "Asymmetric correlations of equity portfolios", Journal of Financial Economics,
  doi:10.1016/S0304-405X(02)00068-5** [PEER].
  - Correlations between US equity portfolios and the market are higher on the downside. Downside conditional
    correlations differ from those implied by a normal distribution by 11.6%.
  - Small, value and past-loser stocks show more asymmetry.
  - "The value of diversification may be overstated." These details come from working-paper summaries; the final
    text was not verified ([NBER w8643](https://www.nber.org/papers/w8643.pdf)).
- **Zarattini, Barbon & Aziz (2024)** [WP] ([SSRN](https://ssrn.com/abstract=4729284)).
  - The long/short ORB had a beta of 0.01 (all stocks) and 0.00 (top 20) to the S&P 500.
  - Worst day: -0.8% for the diversified book vs -1.61% for the top-20 book, which the authors attribute to "the
    more concentrated nature of the portfolio".
  - These portfolios take both directions, which naturally hedges the market factor.
- **Daniel & Moskowitz (2016)** [PEER]: losses concentrate when the market rebounds after declines in
  high-volatility states (monthly momentum) ([NBER](https://www.nber.org/papers/w20439)).
- **Gao et al. (2018)** [PEER] and **Baltussen et al. (2021)** [PEER]: intraday momentum is a market-wide effect
  linked to hedging flows, so same-direction intraday trades share a common driver
  ([EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414);
  [IDEAS](https://ideas.repec.org/a/eee/jfinec/v142y2021i1p377-403.html)).

### Inferences
#### Table G — daily P&L of N simultaneous same-direction trades [MY CALC]
One-factor Gaussian copula, loss probability 0.55, win = +1.5R, loss = -1R, 200,000 simulated days. rho is the
latent-factor correlation.

| N | rho | N_eff | sd(day P&L) | P(all N lose) | Mean per day |
|---|---|---|---|---|---|
| 4 | 0.0 | 4.0 | 2.5R | 9.1% | +0.50R |
| 4 | 0.3 | 2.1 | 3.1R | 17.8% | +0.51R |
| 4 | 0.6 | 1.4 | 3.7R | 28.0% | +0.49R |
| 4 | 0.9 | 1.1 | 4.4R | 42.0% | +0.48R |
| 6 | 0.0 | 6.0 | 3.0R | 2.8% | +0.76R |
| 6 | 0.3 | 2.4 | 4.3R | 11.1% | +0.74R |
| 6 | 0.6 | 1.5 | 5.3R | 22.2% | +0.74R |

The mean per day is unchanged; only the tail moves.

#### Control methods (formulas standard; application to ORB is my inference)
1. **Aggregate open-risk cap:** the sum over open positions of qty × |entry - stop| is at most K·R. This bounds the
   all-stopped-out day at K·R regardless of correlation.
2. **Correlation-adjusted size for the k-th concurrent same-direction position:** r_k = r_base / sqrt(1 + (k - 1)·rho),
   or simply r_base / sqrt(k) when rho is unknown.
3. **Net beta or exposure cap:** the sum of beta_i × notional_i is at most X% of equity. Count leveraged ETFs at
   leverage × beta.
4. **Cluster caps by realized correlation**, for example trailing 20-day correlation of 5-minute returns above 0.6,
   rather than by sector label. ETFs and their large components (for example a semiconductor ETF and its top
   holdings) behave as one bet.

Trade-off: in this model every control lowers the expected P&L per day in proportion to the risk removed. It helps
only when (a) the tail matters more than the mean, for example under drawdown limits, or (b) the extra same-day,
same-direction trades are worse than the first ones, which must be tested.

### Gaps
- No published measurement of same-day correlation between ORB trade outcomes (or other intraday breakout outcomes)
  in US stocks was found.
- No study tests net-exposure or beta caps for intraday breakout books.
- Allez-Bouchaud's sample period and Ang-Chen's final figures were not verified.

## 5. Daily loss limits, max trades per day, circuit breakers and drawdown de-leveraging

### Takeaway
The best field evidence on behaviour after morning losses concerns humans, and it conflicts in sign:
- CBOT floor traders (Coval & Shumway) and Nasdaq proprietary stock traders (Garvey, Murphy & Wu) take more
  afternoon risk after morning losses; the most affected prop traders did far worse.
- Taiwanese options market makers (Liu et al.) take more risk after morning gains.

This supports hard limits on discretionary traders, and on humans retuning a bot after bad days. It does not show
that a daily stop improves a rules-based strategy that does not tilt. For a systematic strategy, a daily loss limit
is a stop-loss rule on the P&L stream. Theory (Kaminski & Lo) says such rules lower expected return when outcomes
are i.i.d. and add value only when losses predict further losses (momentum or regime persistence). So a limit
truncates the return distribution unless trade outcomes cluster within the day, which each bot can test on its own
logs.

Drawdown-based de-leveraging (Grossman & Zhou: risky exposure proportional to wealth minus a fraction of peak
wealth) is optimal only under idealized continuous-time assumptions, not for discrete-time growth. Prop-firm daily
and trailing limits (practitioner sources) are designed to cap the firm's loss to a trader, not to maximize a
strategy's expectancy. A cap on trades per day helps when it ranks signals by a predictive variable (in-sample ORB
evidence on relative volume) or when trades are correlated (section 4). An arbitrary cap on positive-expectancy
trades just lowers total expectancy.

### Cited Findings
- **Coval & Shumway (2005), "Do Behavioral Biases Affect Prices?", Journal of Finance 60(1):1-34** [PEER]
  ([IDEAS](https://ideas.repec.org/a/bla/jfinan/v60y2005i1p1-34.html)).
  - Sample: CBOT 30-year Treasury-bond futures, 1998 audit trail, more than 5 million transactions, 1,082 traders
    including 426 locals.
  - Traders with morning losses were about 16% more likely to take above-average afternoon risk than traders with
    morning gains [SECONDARY:
    [CFA Institute digest](https://rpc.cfainstitute.org/research/cfa-digest/2005/11/do-behavioral-biases-affect-prices-digest-summary)].
  - The losers' afternoon price-setting trades were less permanent; other traders traded against them.
  - Market: US futures, human floor traders.
- **Liu, Tsai, Wang & Zhu (2010), "Prior Consequences and Subsequent Risk Taking: New Field Evidence from the Taiwan
  Futures Exchange", Management Science 56(4):606-620, doi:10.1287/mnsc.1090.1131** [PEER]
  ([EconPapers](https://econpapers.repec.org/RePEc:inm:ormnsc:v:56:y:2010:i:4:p:606-620)).
  - Sample: market makers in TAIEX index options. The abstract mentions this market even though the title says
    Taiwan Futures Exchange.
  - There is "a strong positive relationship between prior trading outcomes and subsequent risk taking"; above-
    average afternoon risk follows morning gains (house-money effect).
  - The authors note prospect theory can predict either direction depending on parameters.
  - Market: Taiwan.
- **Garvey, Murphy & Wu (2005 working paper), "Do Losses Linger? Evidence from Proprietary Stock Traders"** [WP]
  ([PDF](https://www.nuff.ox.ac.uk/Users/MurphyA/Do%20Losses%20Linger.pdf)). The text thanks JPM editor Frank
  Fabozzi; a Journal of Portfolio Management version is [UNVERIFIED].
  - Sample: 150 proprietary traders at a US Nasdaq market maker, 3 June 2002 - 30 May 2003. Over 1.3 million trades,
    730.4 thousand intraday round trips, 2.5 billion shares, about 0.62% of Nasdaq share volume. 16,260 trader-days,
    a little under 40% with a morning net gain. Morning = 9:30-12:45, afternoon = 12:45-16:00.
  - "When the traders incur morning losses, their desire to recoup these losses before the close of trading leads
    them to trade more aggressively in the afternoon."
  - The most affected traders underperformed the others by $4,300-$14,400 over the year (3 of 4 measures
    significant at 10%); the average trader lost $11,400.
  - The firm already forced flat positions at the close, monitored trades and trained traders to use trailing stops.
    The authors propose automated alerts, for example when a trader with a morning loss trades 10% more than usual
    in the afternoon.
  - Market: US equities, humans.
- **Kaminski & Lo (2014), "When Do Stop-Loss Rules Stop Losses?", Journal of Financial Markets 18:234-254,
  doi:10.1016/j.finmar.2013.07.001** [PEER].
  - Per the abstract version indexed on RePEc: "Under the Random Walk Hypothesis, simple 0/1 stop-loss rules always
    decrease a strategy's expected return, but in the presence of momentum, stop-loss rules can add value." For
    monthly US equities 1950-2004, "certain stop-loss rules add 50 to 100 basis points per month to the buy-and-hold
    portfolio during stop-out periods"
    ([EconPapers](https://econpapers.repec.org/RePEc:eee:finmar:v:18:y:2014:i:c:p:234-254)).
  - The MIT "original manuscript" abstract instead describes daily index-futures data and says that "at longer
    sampling frequencies, certain stop-loss policies can increase expected return" while "substantially reducing
    volatility" ([MIT DSpace](https://dspace.mit.edu/handle/1721.1/114876)). The versions differ; the published
    text was not read.
- **Grossman & Zhou (1993), "Optimal Investment Strategies for Controlling Drawdowns", Mathematical Finance
  3(3):241-276, doi:10.1111/j.1467-9965.1993.tb00044.x** [PEER]
  ([IDEAS](https://ideas.repec.org/a/bla/mathfi/v3y1993i3p241-276.html)).
  - Constraint: W_t >= alpha·M_t, where M_t is the running maximum.
  - Under CRRA utility, the optimal risky holding is proportional to the surplus W_t - alpha·M_t. This is CPPI with a
    ratcheting floor.
- **Klass & Nowicki (2005), "The Grossman and Zhou investment strategy is not always optimal", Statistics &
  Probability Letters 74(3):245-252** [PEER]: the growth-optimality does not carry over to discrete time
  ([EconPapers](https://econpapers.repec.org/RePEc:eee:stapro:v:74:y:2005:i:3:p:245-252)).
- **MacLean, Thorp & Ziemba (2010)** [PEER]: practitioners who prioritize capital "sharply reduce risk as their
  drawdown increases"; this is an observation, not a test
  ([PDF](https://www.stat.berkeley.edu/~aldous/157/Papers/Good_Bad_Kelly.pdf)).
- **Busseti, Ryu & Boyd (2016)** [WP]: an ex-ante alternative to reactive drawdown stops is to choose bets so that
  P(drawdown below alpha) < beta (section 2) ([arXiv](https://arxiv.org/abs/1603.06183)).
- **Prop-firm practice** [PRAC][UNVERIFIED against official rulebooks]. Summaries describe:
  - FTMO: 5% maximum daily loss, measured from the start-of-day balance and reset at midnight CET, plus a 10%
    maximum loss with a static floor.
  - Topstep: an end-of-day trailing drawdown (for example $2,000 on a $50,000 account) rather than a separate daily
    limit; sources disagree.

  Sources: [Tradetanto](https://tradetanto.com/learn/prop-firm-drawdown-rules-trailing-vs-static-vs-eod),
  [Topstep](https://www.topstep.com/?p=23175),
  [Myfxbook](https://myfxbook.com/ar/articles/understanding-drawdown-daily-dd-vs-max-dd/31). These rules exist to
  limit the firm's exposure to funded traders and are not evidence of better expectancy.
- **Trades per day, ORB evidence** [WP]: restricting to stocks in play (relative volume >= 100%) and the top 20 by
  relative volume took Sharpe from 0.48 to 2.81 and the daily hit ratio from 41.4% to 48.4%, in-sample 2016-2023
  ([SSRN](https://ssrn.com/abstract=4729284)).

### Inferences
- **Condition for a daily stop to help a bot (Kaminski-Lo logic applied to daily P&L):** E[R_next | earlier
  same-day stop-outs] < 0, or at least below the unconditional E. If trade outcomes within a day are i.i.d., a stop
  after L losses only removes trades. The expected cost equals the expected number of skipped trades times E; the
  benefit is a thinner left tail of daily P&L.
- **Count open risk, not only realized P&L.** A realized-only limit lets open positions add to the day's loss
  after the limit is hit. A risk-budget form avoids this: stop new entries when realized loss plus open risk to
  stops reaches the limit.
- **Behavioral finding applied to the operators [inference]:** the evidence fits the humans who tune the bots.
  Changing parameters right after losing days is the operator's version of "losses linger" or "house money".
  Pre-registered change rules (minimum sample, out-of-sample check) address it.
- **Grossman-Zhou example [MY CALC]:** peak equity $100k, floor 90% of peak, so the cushion is $10k. Set
  per-trade risk at 5% of the cushion: $500 at the peak, $250 after a $5k drawdown, $50 after a $9k drawdown.
  Discrete trades and gaps need the worst-case open risk to stay below the cushion (Klass-Nowicki caveat). The cost
  is slower recovery after a drawdown.

### Gaps
- No peer-reviewed study was found on whether daily loss limits or caps on trades per day improve or hurt
  systematic intraday equity strategies.
- No study was found on within-day clustering of ORB trade outcomes.
- Prop-firm rules were not verified on official sites.
- Kaminski-Lo's published abstract and numbers differ between versions; the published text was not read.

## 6. Position size relative to liquidity (participation rate, market impact)

### Takeaway
Market impact grows with order size relative to volume. In Almgren et al.'s Citigroup data, temporary impact is
proportional to volatility × (participation rate)^0.6, and the square-root law was rejected. The model is fitted on
large-cap orders from 0.25% to about 10% of ADV. AQR's live data put average impact at about 9 bps for institutional
trades [SECONDARY]. At the bots' maximum notional of $5,000 on stocks priced at $5 or more with 1 million or more
shares of daily volume, orders are at most about 0.1% of ADV, so impact is negligible. Spread, opening volatility,
latency and short borrow dominate, and Alpaca paper fills model none of them. A participation cap is cheap
insurance for future scaling, not a current lever.

### Cited Findings
- **Almgren, Thum, Hauptmann & Li (2005), "Direct Estimation of Equity Market Impact", Risk 18(7):57-62** [PEER,
  trade magazine] ([PDF](https://www.cis.upenn.edu/~mkearns/finread/costestim.pdf)).
  - Data: Citigroup US equity desk orders. About 700,000 orders according to a summary [SECONDARY]; 29,509 orders
    over 19 months in the filtered fitting sample (Fig. 4). Only orders of at least 0.25% of ADV are included.
    Order stats: mean shares/ADV 1.51%, median 0.62%; mean spread 0.14%.
  - Model as I read it:
    - Permanent impact: I/sigma ≈ gamma·(X/V)·(Theta/V)^delta.
    - Temporary impact: K/sigma ≈ eta·(X/(V·T))^beta.
    - X = order shares, V = ADV, T = execution time in day-volume units, Theta = shares outstanding.
  - Estimates: alpha = 0.891 ± 0.10 (set to 1, linear); delta = 0.267 ± 0.22 (about 1/4); beta = 0.600 ± 0.038.
    "The square-root model beta = 1/2 is rejected" in favour of 3/5. gamma = 0.314 ± 0.041; eta = 0.142 ± 0.0062.
  - The model is said to be accurate "within the range of order sizes considered (up to about 10% of daily
    volume)".
  - Market: US large caps, 2001-2003 era.
- **Frazzini, Israel & Moskowitz (2018), "Trading Costs"** [WP], SSRN 3229719 ([SSRN](https://papers.ssrn.com/abstract=3229719)).
  - Data: $1.7 trillion of AQR live executions, 21 developed markets, 19 years.
  - Costs are "an order of magnitude smaller than previous studies suggest". Average market impact is just under
    9 bps, median just over 6 bps, value-weighted mean just over 15 bps.
  - Trade size as a fraction of daily volume is the key driver [SECONDARY, via
    [Alpha Architect](https://alphaarchitect.com/the-best-research-paper-ever-written-on-trading-costs/)].
  - Moreira & Muir cite the earlier version as implying about 10 bps cost when trading about 1% of daily volume
    ([NBER PDF](https://www.nber.org/papers/w22208.pdf)).
- **Alpaca, "Paper Trading"** [DOC] ([docs](https://docs.alpaca.markets/docs/paper-trading)).
  - Paper trading "does not account for": market impact of your orders, information leakage, price slippage due to
    latency, order queue position (non-marketable limits), price improvement, regulatory fees and dividends.
  - "Your order quantity is not checked against the NBBO quantities."
  - Orders fill at the NBBO when marketable; there are random partial fills "10% of the time".
- **Cost assumptions in the ORB literature** [WP]: the ORB stocks-in-play paper uses only $0.0035 per share
  commission; the SPY paper adds $0.001 per share slippage ([SSRN](https://ssrn.com/abstract=4729284)).

### Inferences
- **Participation at the bots' size [MY CALC]:** $5,000 / $5 = 1,000 shares, which is 0.1% of 1,000,000 ADV at
  worst, and about 0.01% for a $50 stock. This is below the Almgren fitting range, so the bid-ask spread and
  slippage at the open are the relevant costs, not impact.
- **Illustration at scale** [MY CALC, uniform-volume assumption, which overstates participation at the open]:
  - A $1M order in a $50 stock with 2M shares ADV and 4% daily volatility, executed over 15 minutes (1% of ADV,
    about 26% of interval volume), has an estimated temporary impact of about 25 bps.
  - A $1M order in a $20 stock with 1M ADV and 6% volatility (5% of ADV) has about 100 bps.
- **Exits matter as much as entries:** stop-market exits during fast moves are where liquidity is thinnest. A
  participation cap should be set using the expected exit volume, not only the entry volume.

### Gaps
- No 2024-2026 evidence on the square-root law or impact at very small order sizes could be searched (search budget
  exhausted).
- No data was found on spreads in the first 15 minutes for the bots' universe.
- Whether Alpaca paper accounts charge short-borrow or hard-to-borrow fees was not verified.

## Implications for the ORB bots

### Bot parameters used, from `bot_strategies.md` 'Strategy at a glance', effective 2026-11-24..30
- **Code and direction:** all three bots run identical code and are shorts only (ORB_LONGS false).
- **Opening range and entry:** a 15-minute opening range. Entries run 09:45-11:30 ET when a 5-minute close is below
  the OR low. Each symbol is traded at most once a day, from at most 6 scanner names a day (top 3 by range%, top 3
  by move).
- **SPY gate:** shorts are vetoed when SPY's last 5-minute close is at or above the session VWAP.
- **Exits by bot:**
  - bot b: trailing stop only, at max(2 × ATR14 on 5-minute bars, 2% of entry).
  - bot c: bracket with stop at the OR high and target min(1.25R, 2 × ATR), observed at 0.38-0.99R.
  - bot f: bracket with stop at the OR high and a 5R target that is practically unreachable, so most trades end at
    the 15:50 flatten.
- **Sizing:** STOCK_RISK_USD $50, qty = floor(50 / stop distance). At least 1 share is forced even if risk per
  share exceeds $50. Notional is capped at min($5,000, 7% of equity).
- **Caps:** at most 4 positions and 2 per sector (never hit). Daily loss limit $150 on realized P&L only (never
  hit). A beta-cluster cap of 2 a day in the same direction exists in log-only mode.
- **Sample:** 27 post-migration trades.

Consequences for this research:
- Every position is short and is entered only when the market is weak, so positions share one market factor.
- A same-direction cap equals a cap on trades per day.
- At this sample size the 95% interval on the win rate is about ±19 percentage points (Table E), so Kelly-type or
  "optimized" sizing cannot be estimated yet.
- Position sizing cannot raise the per-trade win rate. It can only change average loss in dollars, tail days and
  growth. Rules that select trades (items 7 and 8) can move win rate.

All items below are meant to be tested in log-only (shadow) mode first, as the bots already do for the shadow gate
and beta-cluster cap. That keeps the three bots' code identical and leaves `.env` changes to the user.

### Ranked by strength of evidence

**1. Do not scale risk up until expectancy is proven; then use at most 1/4 Kelly from a conservative edge.**
- Evidence: strong. Mathematics plus MacLean-Thorp-Ziemba, Chopra-Ziemba, Baker-McHale and Busseti-Ryu-Boyd;
  Tables A-F [MY CALC].
- Change: keep $50 as the R unit. Report per bot: n, win rate, average win and average loss in R, and expectancy in
  R with a bootstrap 95% CI, net of a cost haircut (item 2).
  - Raise risk only when the lower CI bound is above 0 (roughly 160 trades if E ≈ 0.2R, 550 if E ≈ 0.1R).
  - Then risk per trade ≤ 0.25 × f* computed from the lower-bound win rate and payoff, divided by N_eff for
    concurrent shorts, and never above about 1% of equity.
- Expected effect: win rate unchanged; average loss in R unchanged; expectancy per trade unchanged. It prevents the
  growth collapse from overbetting (about zero growth at 2x Kelly; a 5-point overestimate of the win rate already
  means 1.4-1.75x Kelly; Table E).
- Trade-off: slower dollar growth if the edge is real, and months of paper trades at 6 or fewer signals a day.

**2. Judge every rule on cost-adjusted, execution-realistic results.**
- Evidence: strong. Alpaca documentation; the ORB and SPY papers' cost assumptions.
- Change: subtract an estimated cost per trade in R, (half-spread + slippage + fees) × qty / $50, before any
  comparison. Paper fills ignore impact, latency slippage, queue position and fees, and do not check size against
  the NBBO.
- Expected effect: lower measured win rate (small winners can become losers net of costs), larger average loss by
  the cost, lower but more honest expectancy. Bot c is most exposed: its targets of 0.38-0.99R put its breakeven
  win rate at about 50-73% before costs, and costs are a larger share of a small R.
- Trade-off: measurement effort only.

**3. Liquidity guard for future scaling.**
- Evidence: strong for impact scaling (Almgren et al.; Frazzini et al.). Priority today: low, since there is no
  effect at the current size.
- Change: qty ≤ about 1% of the stock's typical volume in the 15 minutes after entry, and ≤ about 0.1% of ADV, with
  the exit-time volume considered.
- Expected effect: none now (orders are at most about 0.1% of ADV); protects against impact and stop slippage if
  notional grows 10-100x.
- Trade-off: smaller positions in thin names once binding.

**4. Replace count caps with an aggregate same-direction risk budget.**
- Evidence: moderate. Allez-Bouchaud, Ang-Chen, the ORB paper's concentration remark, Daniel-Moskowitz rebound
  risk; Table G [MY CALC]. No direct ORB test.
- Change: cap total open risk at the stops at 2-3R ($100-150) across all shorts, or size the k-th concurrent short
  at $50/√k. Keep the beta-cluster cap in log-only mode and compare the R-expectancy of the 1st-2nd vs 3rd+ shorts
  of the day before enabling it. Because all trades are shorts, it is effectively a 2-trades-a-day cap.
- Expected effect: per-trade win rate unchanged, or higher if later signals prove weaker. Average loss per trade
  unchanged in R. Worst-day loss falls sharply: at latent rho = 0.6, four concurrent stop-outs happen on about 28%
  of days vs 9% if independent, and a 2R budget caps such days at -2R. Expectancy per day falls in proportion to
  the risk removed unless the extra trades are worse.
- Trade-off: smaller gains on strong trend-down days, which are the best days for a short book.

**5. Enforce one risk unit per trade.**
- Evidence: moderate. This is the fixed-fractional/R-sizing logic the ORB study relies on.
- Change: skip the trade when a 1-share position risks more than about 1.5 × $50, instead of forcing qty = 1. Log
  the effective risk (qty × stop distance) and flag trades where the notional cap pushed it below $50. Analyze
  results in R using effective risk.
- Expected effect: win rate unchanged; slightly lower average dollar loss and fewer outsized losers; expectancy per
  R unchanged, with cleaner statistics.
- Trade-off: a few skipped trades in high-priced or wide-range names.

**6. Make the daily loss limit a risk budget, keep it as a brake, and test for clustering before tightening.**
- Evidence: moderate theory (Kaminski-Lo); behavioral evidence for humans (Coval-Shumway, Garvey et al., with Liu
  et al. finding the opposite sign); prop-firm practice [PRAC].
- Change: block new entries when realized loss plus open risk to stops reaches 3R ($150), instead of realized loss
  alone. Optionally add a hard mark-to-market flatten at about 4-5R. In the logs, compare the expectancy of trades
  that follow 1 or 2 same-day stop-outs with the unconditional expectancy; tighten only if the conditional
  expectancy is below 0.
- Expected effect: per-trade win rate unchanged, or higher if clustering exists; average loss per trade unchanged;
  worst days capped; expectancy per day slightly lower without clustering, higher with it.
- Trade-off: misses recoveries after early losses. With 6 or fewer signals and entries only until 11:30 it will
  seldom bind; it has never been hit so far.
- Governance: pre-register parameter changes, with a minimum number of trades and an out-of-sample check, so humans
  do not "chase" after bad days.

**7. No volatility-target leverage; test at most a down-only overlay for squeeze-prone days.**
- Evidence: mixed. Moreira-Muir and Harvey et al. show tails reduced; Cederburg et al. and Barroso-Detzel show the
  Sharpe gain fails out of sample and after costs; the SPY study shows drawdown rising from 12% to 25% under
  leverage while Sharpe is higher at high VIX; Gao et al. show intraday momentum is stronger on volatile days;
  Daniel-Moskowitz show crashes come in rebounds.
- Change: keep per-trade R sizing, which already normalizes for each stock's volatility. Never size above $50 on
  calm days. In log-only mode, tag days by VIX at the open and by SPY's opening gap, and compare short-trade R. Halve
  risk on a day type only if that day type shows negative or highly unstable R, for example high VIX with a large
  gap down, where violent rebounds hurt shorts.
- Expected effect: win rate not directly affected; lower dollar losses on the scaled-down days. Expectancy may
  fall, because volatile days may be the best intraday-momentum days.
- Trade-off: risk of cutting the most profitable regime; small samples per regime.

**8. If trades a day are capped, rank candidates by opening relative volume rather than taking them first come.**
- Evidence: weak to moderate; one in-sample practitioner-academic study.
- Change: compute the 09:30-09:45 relative volume against the 14-day average for the same window, using consistent
  volume data. The bots use the IEX feed, so check whether IEX volume is representative. In log-only mode, bucket
  trade R by relative volume and see whether the paper's ordering replicates (-0.02R below 100%, +0.08R above 100%,
  +0.38R above 30x).
- Expected effect: if it replicates, a higher win rate (the paper's daily hit ratio rose from 41.4% to 48.4%) and
  higher expectancy per trade; average loss in R unchanged; fewer trades.
- Trade-off: fewer trades and data-quality risk. The paper's sample ended in 2023 and was not independently
  replicated in peer-reviewed form.

**9. Drawdown-based de-leveraging as an edge-decay brake.**
- Evidence: weak. Grossman-Zhou theory, the Klass-Nowicki discrete-time caveat and MacLean-Thorp-Ziemba's
  practitioner note.
- Change: risk per trade = $50 × clamp((equity - floor)/(peak - floor), 0.25, 1), with floor = peak - 20R. This
  halves risk at a 10R drawdown. Pair it with item 1: if the expectancy CI turns clearly negative, stop rather than
  shrink.
- Expected effect: win rate and expectancy per trade unchanged; smaller dollar losses during drawdowns.
- Trade-off: path dependence and slower recovery if the edge is intact.

### What the evidence says not to do
- Do not use full Kelly, or Kelly from a few dozen trades (Tables A, E).
- Do not raise size after winning streaks ("house money", Liu et al.) or after losses ("get even", Coval-Shumway,
  Garvey et al.).
- Do not add volatility-target leverage (SPY study drawdown 12% to 25%).
- Do not treat position-count or sector caps as risk caps when all positions are shorts on the same market factor.
