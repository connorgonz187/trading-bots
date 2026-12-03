# Validating strategy changes for the ORB bots: sample sizes, backtest overfitting and A/B testing

Researched 2026-11-30. Scope: statistics for deciding whether a change to bot b / bot c / bot f really improves win rate or expectancy.

Labels used below:
- **[own calc]**: my own arithmetic or Monte Carlo simulation (Python, normal approximations or 40k-1M simulated paths). Formulas are given so the numbers can be reproduced.
- **[weak]**: blog, vendor or practitioner material, or a single case study.
- **[unverified]**: a lead I could not confirm from a primary source in this session.

Process note: the session's shared web-search budget ran out partway through. After that I only fetched primary URLs I already had. Leads I could not check are listed under Gaps and were not used as evidence.

---

## 1. How many trades are needed to estimate or detect a change in win rate or expectancy?

### Takeaway
Win rate is a noisy binomial. Pinning it to ±5 percentage points (pp) at 95% confidence takes about 380 trades. Detecting a real 45%→50% improvement at 95% confidence and 80% power takes about 1,565 trades per arm in a two-arm test, or about 780 against a fixed known baseline. Detecting +0.10R of expectancy takes about 1,230 trades against zero, or about 2,450 per arm for two independent arms (σ ≈ 1.25R). A paired design, where the two variants are scored on the same signals and days, cuts these numbers by 2.5-5x. At the bots' rate of about 2.25 trades per bot per day:
- an unpaired win-rate A/B test takes about 2.8 years;
- a paired exit-rule test for +0.1R takes about 5-10 months.

### Cited Findings
- **PSR, MinTRL and DSR depend on sample length and on the skew and kurtosis of returns.** The Probabilistic Sharpe Ratio "computes the probability that the true SR is above a given threshold" and "takes into account the sample length and the first four moments of the returns' distribution." Short or non-normal samples inflate apparent Sharpe ratios. Source: Bailey & López de Prado (2014), "The Deflated Sharpe Ratio: Correcting for Selection Bias, Backtest Overfitting and Non-Normality", *Journal of Portfolio Management* 40(5): 94-107 (SSRN 2460551, version of July 31 2014; full text checked). — [DSR paper PDF (author site)](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf); [SSRN 2460551](https://papers.ssrn.com/abstract=2460551)
- **MinTRL is a single-track-record test.** Bailey & López de Prado (2012) "derived an estimate of the Minimum Track Record Length (MinTRL) needed to reject the hypothesis that an estimated Sharpe ratio is below a certain threshold"; it "was developed to evaluate a strategy's track record (a single realized path, N = 1)." The original is "The Sharpe Ratio Efficient Frontier", *Journal of Risk* (2012; volume and issue not confirmed, publisher page paywalled). — [Notices preprint quoting it](https://carmamaths.org/jon/backtest.pdf); [Risk.net record](https://www.risk.net/journal-risk/2223785/sharpe-ratio-efficient-frontier)
- **Alpaca paper partial fills add a little noise to each arm.** Alpaca paper accounts "will receive partial fills for a random size 10% of the time." — [Alpaca docs: Paper Trading](https://docs.alpaca.markets/docs/paper-trading)
- **Shrink an observed edge toward zero.** Under a skeptical prior, the posterior alpha "lies somewhere between zero and α̂"; a smaller out-of-sample edge is the expected Bayesian outcome. The empirical-Bayes logic carries over to a bot's measured edge. Source: Jensen, Kelly & Pedersen (2023), *Journal of Finance* 78(5) (details in section 3). — [JKP 2023 (open access)](https://research-api.cbs.dk/ws/portalfiles/portal/95651880/theis_ingerslev_jensen_et_al_is_there_a_replication_crisis_in_finance_publishersversion.pdf)

### Inferences

#### Formulas
All are standard normal approximations [own calc].
- z values: two-sided α = 0.05 gives z = 1.95996; one-sided α = 0.05 gives z = 1.64485; power 80% gives z = 0.84162; power 90% gives z = 1.28155.
- **Win-rate margin of error:** n = z²·p(1−p)/E².
  - For small n, report the Wilson interval rather than the plain Wald interval.
- **Two arms, win rate (two-proportion z-test):** n per arm = [z₁₋α/₂·√(2·p̄(1−p̄)) + z₁₋β·√(p₁(1−p₁)+p₂(1−p₂))]² / (p₁−p₂)².
- **One arm against a fixed, known baseline p₀:** n = [z₁₋α/₂·√(p₀(1−p₀)) + z₁₋β·√(p₁(1−p₁))]² / (p₁−p₀)².
  - This understates the real requirement when p₀ was itself estimated from a few hundred trades.
- **Expectancy in R:**
  - one sample: n = ((z₁₋α/₂+z₁₋β)·σ/δ)²
  - two independent arms: n per arm = 2·((z₁₋α/₂+z₁₋β)·σ/δ)²
  - paired (same signals or days): n pairs = 2(1−ρ)·((z₁₋α/₂+z₁₋β)·σ/δ)², where ρ is the correlation between the two variants' outcomes on the same signal.
- **SD of R for a two-outcome trade** (−1R loss, +bR win): σ = (1+b)·√(p(1−p)).
  - p = 0.45, b = 1.0: E = −0.100R, σ = 0.995R
  - p = 0.45, b = 1.5: E = +0.125R, σ = 1.244R
  - p = 0.45, b = 2.0: E = +0.350R, σ = 1.492R

  So σ ≈ 1.0-1.5R is the realistic range used below.
- **Breakeven win rate** = 1/(1+b):
  - b = 0.38R: 72.5%
  - b = 0.5R: 66.7%
  - b = 1.0R: 50.0%
  - b = 1.25R: 44.4%
  - b = 2R: 33.3%
  - b = 5R: 16.7%

#### Table A. Win-rate precision [own calc]

95% CI half-width for p ≈ 0.45:

| n trades | 50 | 100 | 200 | 300 | 500 | 1,000 | 2,000 |
|---|---|---|---|---|---|---|---|
| ± pp | 13.8 | 9.8 | 6.9 | 5.6 | 4.4 | 3.1 | 2.2 |

Trades needed for a given margin:

| true p | ±10pp | ±5pp | ±3pp | ±2pp | ±1pp |
|---|---|---|---|---|---|
| 0.40 | 93 | 369 | 1,025 | 2,305 | 9,220 |
| 0.45 | 96 | 381 | 1,057 | 2,377 | 9,508 |
| 0.50 | 97 | 385 | 1,068 | 2,401 | 9,604 |

Wilson 95% intervals at the bots' actual trade counts, for a hypothetical observed 45% win rate (the real win rates are not computed yet):

| trades | Wilson 95% CI |
|---|---|
| 9 (bot f) | 18.9%-73.3% (for 4/9) |
| 163 (bot c) | 37.4%-52.5% |
| 304 (bot b) | 39.6%-50.7% |
| 476 (all three) | 40.5%-49.4% |

#### Table B. Detecting a win-rate change, α = 0.05, power 80% [own calc]

| change | two arms, per arm (2-sided) | two arms, total | two arms, per arm (1-sided) | vs fixed baseline (2-sided) | vs fixed baseline (1-sided) |
|---|---|---|---|---|---|
| 45→47% | 9,748 | 19,496 | 7,678 | 4,866 | 3,834 |
| 45→48% | 4,338 | 8,676 | 3,417 | 2,164 | 1,706 |
| **45→50%** | **1,565** | **3,130** | 1,233 | **780** | 615 |
| 40→45% | 1,534 | 3,068 | 1,208 | 761 | 600 |
| 50→55% | 1,565 | 3,130 | 1,233 | 783 | 617 |
| 45→55% | 392 | 784 | 309 | 195 | 154 |

At 90% power, 45→50% needs 2,095 per arm.

#### Table C. Detecting an expectancy change δ (in R), α = 0.05 two-sided, power 80% [own calc]

Paired columns assume the stated ρ; it must be measured on the bots' own data.

| σ of R | δ | one-sample vs 0 | two independent arms, per arm (total) | paired ρ = 0.5 | paired ρ = 0.8 | paired ρ = 0.9 |
|---|---|---|---|---|---|---|
| 1.0R | 0.05R | 3,140 | 6,280 (12,560) | 3,140 | 1,256 | 628 |
| 1.0R | 0.10R | 785 | 1,570 (3,140) | 785 | 314 | 157 |
| 1.0R | 0.20R | 197 | 393 (786) | 197 | 79 | 40 |
| 1.0R | 0.30R | 88 | 175 (350) | 88 | 35 | 18 |
| 1.25R | 0.05R | 4,906 | 9,812 (19,624) | 4,906 | 1,963 | 982 |
| **1.25R** | **0.10R** | **1,227** | **2,453 (4,906)** | 1,227 | **491** | **246** |
| 1.25R | 0.20R | 307 | 614 (1,228) | 307 | 123 | 62 |
| 1.25R | 0.30R | 137 | 273 (546) | 137 | 55 | 28 |
| 1.5R | 0.05R | 7,064 | 14,128 (28,256) | 7,064 | 2,826 | 1,413 |
| 1.5R | 0.10R | 1,766 | 3,532 (7,064) | 1,766 | 707 | 354 |
| 1.5R | 0.20R | 442 | 883 (1,766) | 442 | 177 | 89 |
| 1.5R | 0.30R | 197 | 393 (786) | 197 | 79 | 40 |

#### Table D. MinTRL in trades [own calc]

Uses the Bailey-López de Prado form MinTRL = 1 + [1 − γ₃·SR + (γ₄−1)/4·SR²]·(z₁₋α/(SR−SR*))², with per-trade SR = E/σ, SR* = 0 and 95% one-sided. γ₃ (skew) and γ₄ (kurtosis) are those of a two-outcome trade: skew 0.201 and kurtosis 1.04 at p = 0.45.

| setup | true edge 0.05R | 0.10R | 0.20R |
|---|---|---|---|
| 45% WR, +1.5R/−1R (σ 1.244R) | 1,662 | 413 | 103 |
| 45% WR, +2R/−1R (σ 1.492R) | 2,396 | 596 | 148 |

The formula was not re-read from the paywalled 2012 original. Its variance term is the same one used in the DSR, whose worked example I reproduced exactly (section 2).

#### Table E. Wald SPRT on win rate, H₀ p = 0.45 vs H₁ p = 0.50, α = 0.05, β = 0.20 [own calc]

- Boundaries: ln A = ln((1−β)/α) = 2.7726 and ln B = ln(β/(1−α)) = −1.5581.
- Each win adds ln(0.50/0.45) = +0.10536; each loss adds ln(0.50/0.55) = −0.09531.
- Wald's approximation of the average sample number: 268 trades under H₀ and 379 under H₁.
- Simulation (40,000 paths):

| true win rate | P(conclude "improved") | mean trades to decision | median | 90th percentile |
|---|---|---|---|---|
| 0.45 | 0.049 | 279 | 198 | 604 |
| 0.475 | 0.363 | 451 | 332 | 972 |
| 0.50 | 0.808 | 395 | 324 | 756 |

The SPRT needs about 280-400 trades on average versus 615 for the fixed one-sided test. Error rates stay at 5% and 80%. The 90th percentile can exceed the fixed n.

#### Table F. Clustering by day [own calc]

Trades on the same day share market conditions. With m trades per day and intraclass correlation ICC, the variance inflation (design effect) is 1 + (m−1)·ICC.

| trades/day | ICC 0.05 | ICC 0.1 | ICC 0.2 | ICC 0.3 |
|---|---|---|---|---|
| 2 | 1.05 | 1.10 | 1.20 | 1.30 |
| 3 | 1.10 | 1.20 | 1.40 | 1.60 |
| 5 | 1.20 | 1.40 | 1.80 | 2.20 |
| 8 | 1.35 | 1.70 | 2.40 | 3.10 |

At the bots' ~2.25 trades/day, multiply every n above by about 1.1-1.4. Alternatively, analyse daily aggregates.

#### What the tables mean
- **Win rate alone is the wrong target.** The breakeven win rate moves with the payoff ratio. A change that raises win rate by shrinking targets can lower expectancy. Bot c's observed effective targets of 0.38-0.99R need a 72.5%-50.3% win rate just to break even.
- **Use expectancy per trade in R as the primary metric.** Keep win rate and average loss in R as secondary metrics.
- **For filters, score per signal.** A filter that skips trades should be judged on expectancy per signal or per day, with skipped signals counted as 0R. Otherwise "fewer but better trades" can hide a lower total.
- **Paired designs are the main lever.** If two variants see the same entries and differ only in exits, the per-signal difference has variance 2σ²(1−ρ). With ρ = 0.8-0.9 that is 5-10x smaller than two independent arms.

### Gaps
- I could not fetch a statistics-textbook source for the power formulas (search budget exhausted). They are the standard normal-approximation formulas, labeled [own calc].
- The design-effect formula (Kish) and cluster-robust inference (e.g., Cameron & Miller) are standard but were not re-verified here.
- Wald (1945, *Annals of Mathematical Statistics*), Pocock (1977) and O'Brien & Fleming (1979) were not re-verified. The SPRT and group-sequential numbers here come from my own simulations.
- The bots' real win rate, σ of R per trade, and ρ between exit variants on the same signal are not computed yet. `bot_performance.md` lists them as TODO, so the tables use assumed σ ∈ [1.0, 1.5]R and ρ ∈ {0.5, 0.8, 0.9}.

---

## 2. Backtest overfitting and multiple testing: what the classic papers found

### Takeaway
Every extra configuration tried raises the best backtest's expected in-sample Sharpe ratio even when nothing works. With 10 tries the best has an expected in-sample Sharpe of 1.57 from noise alone.

So the number of trials must be counted and charged against the winner. Tools for doing so:
- minimum backtest length (MinBTL);
- Deflated Sharpe Ratio (DSR);
- Harvey-Liu haircuts;
- PBO via CSCV;
- White's Reality Check, Hansen's SPA test and the Romano-Wolf stepdown.

Marginal results take by far the biggest haircut. Strong ones survive.

### Cited Findings
- **Bailey, Borwein, López de Prado & Zhu (2014), "Pseudo-Mathematics and Financial Charlatanism: The Effects of Backtest Overfitting on Out-of-Sample Performance", *Notices of the AMS* 61(5)** (May 2014; article starts p. 458 per the AMS URL). Full text checked from the April 1 2014 preprint. The method is analytic (extreme-value theory plus simulations), not an empirical test.
  - Expected maximum of N independent standard-normal Sharpe estimates: E[max_N] ≈ (1−γ)·Z⁻¹[1−1/N] + γ·Z⁻¹[1−1/(N·e)], with γ ≈ 0.5772 (Euler-Mascheroni) and upper bound √(2 ln N).
  - "if the researcher tries only N = 10 alternative configurations ... he or she is expected to find a strategy with a Sharpe ratio IS of 1.57, despite the fact that all strategies are expected to deliver a Sharpe ratio of zero OOS".
  - Theorem 3.1: MinBTL (years) ≈ ((1−γ)Z⁻¹[1−1/N] + γZ⁻¹[1−1/(Ne)])² / E[max_N]² < 2 ln N / E[max_N]².
  - "if only 5 years of data are available, no more than 45 independent model configurations should be tried, or we are almost guaranteed to produce strategies with an annualized Sharpe ratio IS of 1, but an expected Sharpe ratio OOS of zero". With 2 years the limit is 7 configurations.
  - MinBTL is "a necessary, non-sufficient condition to avoid overfitting".
  - The hold-out method "does not take into account the number of trials attempted before selecting a model".
  - If performance has memory, overfitting can make out-of-sample results negative: "positive backtested performance will often be followed by negative investment results."

  I reproduced their numbers [own calc]: E[max] = 1.575 for N = 10; MinBTL = 5.00 years for N = 45 and 1.92 years for N = 7. — [preprint full text (Borwein site)](https://carmamaths.org/jon/backtest.pdf); [WMU ScholarWorks record](https://scholarworks.wmich.edu/math_pubs/40/)
- **Bailey & López de Prado (2014), "The Deflated Sharpe Ratio", *Journal of Portfolio Management* 40(5): 94-107** (full text checked; PDF extraction lost the math symbols, so the inputs below are reconstructed and confirmed by matching the published outputs). Method: the Probabilistic Sharpe Ratio with the rejection threshold raised for multiple trials. Analytic, with a numerical example; no out-of-sample data.
  - DSR = Z[(SR̂ − SR̂₀)·√(T−1) / √(1 − γ̂₃·SR̂ + (γ̂₄−1)/4·SR̂²)].
  - SR̂₀ = √V[{SR̂ₙ}]·((1−γ)Z⁻¹[1−1/N] + γZ⁻¹[1−1/(Ne)]).
  - Inputs: N independent trials, V = variance of the trials' Sharpe ratios, T = sample length, γ̂₃ = skewness, γ̂₄ = kurtosis.
  - "DSR is a PSR where the rejection threshold is adjusted to reflect the multiplicity of trials".
  - Worked example: annualized SR 2.5 over 5 years of daily data (T = 1,250). The investor declines because there is "only a 90% chance that the true SR ... is greater than zero". After "only N=46 independent trials ... [DSR] would have been 0.9505". With normal returns, DSR reaches 0.95 only after N = 88.
  - My replication with N = 100, V = 0.5, T = 1,250, skew −3, kurtosis 10 gives SR̂₀ = 0.1132 (non-annualized) and DSR = 0.9004. N = 46 gives 0.9505, and normal returns at N = 88 give 0.9505, all matching the paper [own calc].
  - The paper also says the number of trials should be fixed in advance: "every additional trial irremediably increases the" probability of a false discovery (paraphrased from the extracted text). — [DSR paper PDF](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf); [SSRN 2460551](https://papers.ssrn.com/abstract=2460551)
- **Bailey, Borwein, López de Prado & Zhu (2017), "The Probability of Backtest Overfitting", *Journal of Computational Finance* 20(4)**, DOI 10.21314/JCF.2016.322 (SSRN 2326253; full text of the Feb 2015 revision checked). Model-free and non-parametric; illustrated on simulated examples.
  - Definition: PBO is "The probability that the model configuration selected as optimal IS will underperform the median of the N model configurations OOS."
  - CSCV procedure:
    1. Build a T×N matrix of per-period performance for every configuration tried.
    2. Split the rows into S equal blocks.
    3. For every way of choosing S/2 blocks as in-sample (the rest out-of-sample), pick the in-sample winner and record its out-of-sample relative rank as a logit.
    4. PBO is the share of logits ≤ 0.
  - Number of combinations:
    - S = 16: the text says "12, 780 combinations", but C(16,8) = 12,870, so this looks like a typo.
    - S = 12: 924.
    - S = 24: 2,704,156 (suggested for more than 6 years of data, so blocks span about a quarter each).
  - Decision rule: "a customary approach would be to reject models for which PBO is estimated to be greater than 0.05."
  - The framework also gives performance degradation (out-of-sample vs in-sample slope) and probability of out-of-sample loss.
  - Limitations the authors state:
    - "Hiding trials will lead to an underestimation of the overfit."
    - CSCV "does nothing to evaluate the correctness of a backtest", so bad costs or "using data not available at the moment of making a decision" pass straight through.
    - Structural breaks outside the sample are not covered.
    - High PBO can occur when many configurations are equally skillful.
    - Using CSCV to guide the search "would constitute a gross misuse".
  - On hold-out testing: out-of-sample analysis "will need to consume a large proportion of the sample to be conclusive", and different hold-outs "are thus likely to lead to different conclusions." — [eScholarship full text](https://escholarship.org/uc/item/4w1110bb); [Risk.net record](https://www.risk.net/journal-of-computational-finance/2471206/the-probability-of-backtest-overfitting); [SSRN 2326253](https://papers.ssrn.com/abstract=2326253)
- **Harvey & Liu (2015), "Backtesting", *Journal of Portfolio Management***, Fall 2015 issue (full text checked; page headers 12-19 seen; volume and issue not confirmed here). Method: convert the Sharpe ratio to a t-ratio, adjust the p-value for the number of tests (Bonferroni, Holm or BHY) using the HLZ model of how tests correlate, then convert back. An in-sample statistical adjustment, not an out-of-sample test.
  - "it is a serious mistake to use the usual 50% haircut ... the multiple testing haircut is nonlinear. The highest Sharpe ratios are only moderately penalized, while the marginal Sharpe ratios are heavily penalized."
  - Example: 20 years of monthly data (T = 240) and annual SR 0.75 give a single-test p = 0.0008. With N = 200 tests, pM = 0.15 and the adjusted SR is 0.32, a haircut of about 60%.
  - Across methods, "the haircut is almost always more than and sometimes much larger than 50% when the annualized Sharpe ratio is less than 0.4"; when the Sharpe ratio exceeds 1.0, "the haircut is at most 25%".
  - With 50 trials the haircut is "almost 50%" for the weakest example strategy (E/P) and "only 7.9%" for the strongest (BAB).
  - The authors advocate BHY (false-discovery-rate control). FWER methods (Bonferroni, Holm) fit cases "where a false discovery brings a severe consequence".
  - They cite HLZ: "at least 316 factors have been tested". — [JPM reprint (Duke)](https://people.duke.edu/~charvey/Research/Published_Papers/P120_Backtesting.PDF); [working paper (CME)](https://www.cmegroup.com/content/dam/cmegroup/education/files/backtesting.pdf)
- **Harvey, Liu & Zhu (2016), "... and the Cross-Section of Expected Returns", *Review of Financial Studies* 29(1): 5-68** (NBER WP 20592, 2014). Data: hundreds of published US cross-sectional factors (316 per Harvey & Liu; Linnainmaa & Roberts cite 314). Method: multiple-testing model.
  - "a newly discovered factor needs to clear a much higher hurdle, with a t-ratio greater than 3.0".
  - They argue most claimed findings in financial economics are likely false.
  - Revised by later work: see Chen (2025) below and Jensen, Kelly & Pedersen (2023) in section 3. — [NBER w20592](https://nber.org/papers/w20592); [RePEc RFS record](https://ideas.repec.org/a/oup/rfinst/v29y2016i1p5-68..html)
- **White (2000), "A Reality Check for Data Snooping", *Econometrica* 68(5): 1097-1126** (verified from the full text). The procedure tests "the null hypothesis that the best model encountered in a specification search has no predictive superiority over a given benchmark model", using a bootstrap over the whole universe of models searched. — [full text (Wisconsin course copy)](https://users.ssc.wisc.edu/~bhansen/718/White2000.pdf)
- **Hansen (2005), "A Test for Superior Predictive Ability", *Journal of Business & Economic Statistics* 23: 365-380.** A studentized test that, per Hansen, "dominates the 'reality check' of White (2000)". It is less sensitive to adding poor or irrelevant models. Citation taken from the reference list of Romano, Shaikh & Wolf (2008); I did not open the paper itself. — [Romano, Shaikh & Wolf 2008 (reference list)](https://uzh.ch/cmsssl/econ/dam/jcr:ffffffff-935a-b0d6-ffff-ffffff21355a/et_2008.pdf); [working-paper copy (Brown; title not opened)](https://economics.brown.edu/sites/g/files/dprerj726/files/papers/2003-9_paper.pdf)
- **Romano & Wolf (2005), "Stepwise Multiple Testing as Formalized Data Snooping", *Econometrica* 73: 1237-1282.** A stepdown procedure that controls the familywise error rate and "implicitly captures the joint dependence structure of the test statistics". It identifies which strategies beat the benchmark, not just whether any does, with more power than single-step methods. — [academia.edu copy](https://www.academia.edu/102965643/Stepwise_Multiple_Testing_as_Formalized_Data_Snooping)
- **Sullivan, Timmermann & White (1999), "Data-Snooping, Technical Trading Rule Performance, and the Bootstrap", *Journal of Finance* 54(5): 1647-1691** (full text checked). Method: White's Reality Check. Data: 7,846 technical rules on daily DJIA data 1897-1996, plus S&P 500 futures 1984-1996.
  - In-sample, 1897-1986: the best rule survives the snooping adjustment (White p-values 0.000-0.004 by subperiod for the full universe; 0.000-0.021 for the original 26-rule BLL universe).
  - Out of sample, 1987-1996 (mean-return criterion): the best rule in the full universe had a nominal p = 0.004 but a Reality Check p = 0.341.
  - S&P 500 futures 1984-1996: nominal p = 0.042, Reality Check p = 0.908.
  - The identity of the best rule changed between periods: a 5-day moving average in-sample, a filter rule and channel rules out of sample.
  - Authors: "there is scant evidence that technical trading rules were of any economic value during the period 1987-1996." — [JF 1999 full text (K. Sheppard course copy)](https://bashtage.github.io/kevinsheppard.com/files/teaching/mfe/advanced-econometrics/Sullivan_Timmermann_White.pdf); [RePEc](https://econpapers.repec.org/RePEc:bla:jfinan:v:54:y:1999:i:5:p:1647-1691)
- **Counterpoint, Chen (2025), "Do t-Statistic Hurdles Need to Be Raised?", *Management Science* 71(7)** (arXiv 2204.10275; first posted on SSRN in 2018). Data: published US cross-sectional predictors. Method: Benjamini-Hochberg false discovery rate extended to allow for publication bias, plus bootstrap.
  - Under publication bias, the share of false factors is weakly identified.
  - Better-identified statistics (empirical-Bayes shrinkage, FDR on published findings) suggest published predictors are "at least 75% true".
  - Calls to raise t-hurdles "may be difficult to justify empirically". — [arXiv 2204.10275](https://arxiv.org/abs/2204.10275v4); [INFORMS record](https://pubsonline.informs.org/doi/references/10.1287/mnsc.2023.03083)

### Inferences
- **How big the luck effect is for the bots** [own calc]. Same E[max] formula, applied per trade.
  - Setup: N variants of the bot, each tried on n trades, all truly at 45% win rate and 0R edge (σ = 1.25R).
  - Expected spurious win rate of the best variant ≈ 45% + E[max_N]·√(0.2475/n).
  - Expected spurious edge of the best variant ≈ E[max_N]·1.25/√n.

  | variants tried | 100 trades each | 300 trades each | 1,000 trades each |
  |---|---|---|---|
  | 5 | 50.9% WR / +0.149R | 48.4% / +0.086R | 46.9% / +0.047R |
  | 10 | 52.8% / +0.197R | 49.5% / +0.114R | 47.5% / +0.062R |
  | 20 | 54.5% / +0.238R | 50.5% / +0.137R | 48.0% / +0.075R |
  | 50 | 56.3% / +0.285R | 51.5% / +0.164R | 48.6% / +0.090R |

  So "45%→50% after trying 20 tweaks on 300 trades" is exactly what pure noise produces.
- **Hurdle for the best of N variants** [own calc]: with Bonferroni at two-sided 5%, the winner's z must exceed 2.81 (N = 10), 3.02 (N = 20) or 3.29 (N = 50). This is the same order as HLZ's t > 3.
- **Which correction to use.**
  - Harvey-Liu's BHY or DSR fit the question "is the selected variant real?"
  - Romano-Wolf or Hansen's SPA fit "which of several bot variants beat the current baseline?"
- **What "trials" includes.** It is every configuration ever looked at: parameter sweeps, filters tried and dropped, informal "what if" runs. The bots' history already includes many configuration changes (long+short to short-only, trailing vs bracket, ORB_R 2 → 1.25 → 5, ATR caps). A promoted variant should be charged for all of them.
- **How the counterpoint applies.** Chen (2025) and JKP (2023) concern published academic factors that come with economic priors and replications. A private parameter search on a few hundred intraday trades has neither. The Bailey and Harvey-Liu logic (penalty grows with N, shrinks with sample length) is the more relevant one here.

### Gaps
- López de Prado's later refinements (e.g., estimating the effective number of independent trials by clustering, and *Advances in Financial Machine Learning*, 2018) were not checked in this session.
- Exact volume and pages for Harvey & Liu (2015) and for Bailey & López de Prado (2012, *Journal of Risk*) were not confirmed.

---

## 3. How much in-sample edge survives out of sample?

### Takeaway
For published US cross-sectional anomalies:
- about a quarter of the edge disappears just from leaving the original sample;
- more than half is gone after publication;
- after trading costs, the average anomaly is worth only a few basis points a month.

Newer Bayesian work (2023-2025) says most factors are real but shrunken, which is a revision of the 2016-2020 "replication crisis" view. Technical-rule studies that correct for data snooping mostly find no surviving edge in modern US data, including intraday SPY rules. A bot "improvement" found in-sample should be expected to shrink, likely by more than these academic figures.

### Cited Findings
- **McLean & Pontiff (2016), "Does Academic Research Destroy Stock Return Predictability?", *Journal of Finance* 71(1): 5-32** (full text checked). 97 predictors from 79 studies of US stocks, each split into in-sample, out-of-sample pre-publication, and post-publication periods.
  - "Portfolio returns are 26% lower out-of-sample and 58% lower post-publication. The out-of-sample decline is an upper bound estimate of data mining effects. We estimate a 32% (58%–26%) lower return from publication-informed trading."
  - "Post-publication declines are greater for predictors with higher in-sample returns".
  - Returns are higher for portfolios concentrated in stocks with high idiosyncratic risk and low liquidity.
  - Average in-sample long-short return: 0.582% per month.
  - Status: out-of-sample by construction; replicated by Chen & Velikov (below). — [JF 2016 full text (gwern mirror)](https://Www.Gwern.net/doc/economics/2016-mclean.pdf); [RePEc](https://econpapers.repec.org/RePEc:bla:jfinan:v:71:y:2016:i:1:p:5-32)
- **Hou, Xue & Zhang (2020), "Replicating Anomalies", *Review of Financial Studies* 33(5): 2019-2133.** 452 US anomalies, NYSE breakpoints, value-weighted returns.
  - "65% of the 452 anomalies ... including 96% of the trading frictions category, cannot clear the single test hurdle of the absolute t-value of 1.96. Imposing the higher multiple test hurdle of 2.78 at the 5% significance level raises the failure rate to 82%".
  - Even replicated anomalies are much smaller than originally reported.
  - Revision history: the 2017 NBER draft had 447 anomalies, with 64% failing at 5% and 85% at t = 3.
  - A Fed FEDS paper (2021-037) reports the failure rate can fall to 43.1% under a different data treatment. — [RePEc record](https://econpapers.repec.org/RePEc:oup:rfinst:v:33:y:2020:i:5:p:2019-2133.); [NBER w23394](https://www.nber.org/papers/w23394); [FEDS 2021-037](https://www.federalreserve.gov/econres/feds/files/2021-037pap.pdf)
- **Revision: Jensen, Kelly & Pedersen (2023), "Is There a Replication Crisis in Finance?", *Journal of Finance* 78(5): 2465-2518** (full text checked). 153 factors in 93 countries; Bayesian hierarchical model.
  - Replication-rate path from HXZ's 35%:
    - 55.6% US baseline;
    - 61.3% after excluding factors insignificant in the original papers;
    - 82.4% using CAPM alpha;
    - 75.6% with a Benjamini-Yekutieli multiple-testing correction (HXZ's own rate falls from 35% to 18% under a similar correction);
    - 82.4% under the Bayesian model for the US.
  - "a positive but attenuated postpublication alpha is the expected outcome based on Bayesian learning".
  - Factors with higher in-sample alpha have higher out-of-sample alpha, but "The attenuation in the data is somewhat stronger than predicted by our Bayesian model", which suggests "some decay of the strongest factors that could be due to arbitrage or data mining."
  - Out of sample over time and across countries. — [JF 2023 open access (CBS)](https://research-api.cbs.dk/ws/portalfiles/portal/95651880/theis_ingerslev_jensen_et_al_is_there_a_replication_crisis_in_finance_publishersversion.pdf)
- **Chen & Velikov (2023), "Zeroing in on the Expected Returns of Anomalies", *JFQA* 58(3): 968-1004.** 204 US long-short anomaly portfolios, with effective bid-ask spreads.
  - Net of spreads, post-publication decay and the modern trading era, the average anomaly's expected return is 4 bps per month.
  - The strongest anomalies net about 10 bps at best after data-mining controls; combining anomalies gives about 20 bps.
  - Revision: the 2020 Fed working paper said 8 bps.
  - The working paper also reports post-publication decay of roughly half, about 72% using post-2005 data. This figure is from the working paper as summarized by search and was not re-checked in the published version. — [Cambridge Core (JFQA)](https://www.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/zeroing-in-on-the-expected-returns-of-anomalies/945133D5A3ECEEAF466AEE91551FD225); [FEDS 2020-039](https://www.federalreserve.gov/econres/feds/files/2020039pap.pdf)
- **Bajgrowicz & Scaillet (2012), "Technical trading revisited: False discoveries, persistence tests, and transaction costs", *Journal of Financial Economics* 106(3): 473-491.** Daily DJIA 1897-2011, false-discovery-rate control.
  - An investor "could not have picked the future best-performing rules ex ante" (persistence tests).
  - In-sample performance "is completely offset by the introduction of low transaction costs".
  - Out of sample: yes, via persistence tests. — [RePEc](https://econpapers.repec.org/RePEc:eee:jfinec:v:106:y:2012:i:3:p:473-491); [paper copy](https://bashtage.github.io/kevinsheppard.com/files/teaching/mfe/advanced-econometrics/Bajgrowicz_Scaillet.pdf)
- **Intraday US evidence: Marshall, Cahan & Cahan (2008), "Does intraday technical analysis in the U.S. equity market have value?", *Journal of Empirical Finance* 15(2): 199-210.** 5-minute SPDR (SPY) data 2002-2003; 7,846 intraday rules in five families.
  - After data-snooping control with two bootstrap methods (Reality Check and SPA type), none generate significant returns.
  - Best rules from the bear market did not carry over to the bull market.
  - Source: abstract and a secondary summary [weak for the secondary part]. — [RePEc](https://econpapers.repec.org/RePEc:eee:empfin:v:15:y:2008:i:2:p:199-210); [CXO summary [weak]](https://www.cxoadvisory.com/?p=1253)
- **ORB-specific: Holmberg, Lönnbark & Lundström (2013), "Assessing the profitability of intraday opening range breakout strategies", *Finance Research Letters* 10(1): 27-33** (working paper: Umeå Economic Studies 845, 2012).
  - The ORB strategy yields "significantly higher returns than zero" and a higher success rate than a fair game.
  - The test uses the joint distribution of open, high, low and close.
  - Market: "crude oil futures" appears only as a keyword, so not US equities. Sample period and numbers are not in the abstract.
  - No out-of-sample or replication information found. — [RePEc WP abstract](https://ideas.repec.org/p/hhs/umnees/0845.html); [RePEc journal record](https://econpapers.repec.org/RePEc:eee:finlet:v:10:y:2013:i:1:p:27-33)

### Inferences
- **Planning haircut.** Treat any backtested improvement as at least 26% too high (McLean-Pontiff's upper bound for data mining in refereed research) and plausibly 50%+.
  - The bots' tweaks are found by an individual on a few hundred trades with no referee or replication, so their selection bias is likely larger than in published research.
  - The selection-bias table in section 2 shows how a best-of-20 variant on 300 trades shows about +0.14R of pure noise.
- **Edges concentrate where costs are high.** McLean-Pontiff find returns concentrated in high-idiosyncratic-risk, low-liquidity stocks. The bots' scanner picks the most volatile names ("High Volatility" and "Big Mover %"). That is where paper fills are most optimistic and real spreads widest. Cost-adjusted out-of-sample evidence matters more than raw backtest win rates.
- **Shrink before judging.** The modern evidence (JKP 2023, Chen 2025) supports shrinking toward zero rather than discarding: a real edge should look smaller out of sample, not vanish. When a promoted change shows a positive but smaller forward effect, that is consistent with a real but inflated edge. A forward effect of zero or a sign flip is not.

### Gaps
- I found no peer-reviewed, out-of-sample study of single-stock "stocks in play" ORB strategies in US equities.
- The widely cited practitioner SSRN papers by Zarattini, Aziz and Barbon (2023-2024) on ORB for QQQ and stocks in play could not be verified: SSRN returned 403 and the search budget was exhausted. They are **[unverified]**. As far as I know they are in-sample backtests by a trading firm, which would make them [weak] evidence.
- I found no 2023-2026 study measuring the post-discovery decay of intraday technical rules specifically.

---

## 4. Practical protocols: walk-forward, CPCV, bootstrap, paper forward tests, A/B tests between parallel bots

### Takeaway
- Use a combinatorial, day-grouped cross-validation (CPCV/CSCV) on honest historical data to screen variants and estimate PBO. Simulation evidence (2024) favors CPCV over single walk-forward.
- Then confirm with a pre-registered forward paper test, using the clones as paired arms.
- Do not peek without a sequential design. Checking a 5% test 10 times yields about a 19% false-positive rate.
- Use SPRT or group-sequential boundaries if early stopping is wanted.
- Correct for multiple comparisons across arms.
- Treat Alpaca paper fills as optimistic.

### Cited Findings
- **Arian, Norouzi Mobarekeh & Seco (2024), "Backtest overfitting in the machine learning era: A comparison of out-of-sample testing methods in a synthetic controlled environment", *Knowledge-Based Systems*** (DOI 10.1016/j.knosys.2024.112477; SSRN 4778909). Synthetic controlled environment plus an S&P 500 check; a methods comparison, not a trading-results replication.
  - CPCV gave lower PBO and better DSR test statistics than walk-forward, K-fold and purged K-fold.
  - Walk-forward did worst at preventing false discoveries.
  - Purged K-fold and K-fold performed comparably. — [DOI](https://doi.org/10.1016/j.knosys.2024.112477); [SSRN copy (Scribd)](https://www.scribd.com/document/725401650/SSRN-id4778909)
- **Bailey et al. (2017), on hold-out and walk-forward-style single splits:** "If one is unlucky, the chosen hold-out section may be the one that refutes a valid strategy or supports an invalid strategy." Out-of-sample analysis "will need to consume a large proportion of the sample to be conclusive". CSCV reuses each block as both training and test. — [eScholarship full text](https://escholarship.org/uc/item/4w1110bb)
- **Newest, Pham, Nguyen & Nguyen Thi (2026), "AlgoXpert Alpha Research Framework: A Rigorous IS WFA OOS Protocol for Mitigating Overfitting in Quantitative Strategies"**, arXiv 2603.09219 (March 10 2026). Market: USDJPY 5-minute (FX, not US equities); a single case study [weak].
  - Protocol: in-sample search for stable parameter regions rather than single best points, then rolling walk-forward with purge gaps and majority-pass and veto rules, then a locked out-of-sample test.
  - Rankings of four variants reverse when the objective changes from maximizing Sharpe to minimizing maximum drawdown.
  - No numbers on the abstract page. — [arXiv 2603.09219](https://arxiv.org/abs/2603.09219)
- **Peeking, Johari, Koomen, Pekelis & Walsh (2022), "Always Valid Inference: Continuous Monitoring of A/B Tests", *Operations Research* 70(3): 1806-1821** (DOI 10.1287/opre.2021.2135; arXiv 1512.04922). Method: sequential testing; implemented in a large commercial A/B testing platform (per the abstract summary).
  - Standard p-values and intervals "are wholly unreliable if users endogenously choose samples sizes by continuously monitoring their tests."
  - Always-valid p-values and confidence intervals stay valid "whenever they make their decision", and also give multiple-testing control in the sequential setting. — [arXiv abstract](https://arxiv.org/abs/1512.04922); [INFORMS](https://pubsonline.informs.org/doi/fpi/10.1287/opre.2021.2135)
- **Repeated looks, Armitage, McPherson & Rowe (1969), "Repeated Significance Tests on Accumulating Data", *JRSS Series A* 132(2): 235-244** (one listing; another reference list gives a different venue, so treat the citation as partly unverified). The chance of a false positive rises with the number of interim tests. A later table (Ludbrook 2003, *BMC Medical Research Methodology* 3:15) gives an adjusted per-look critical P of 0.016 for 5 planned looks (Armitage-McPherson), versus 0.010 for Šidák. Seen only via a search summary. — [Ludbrook 2003, BMC MRM](https://link.springer.com/doi/10.1186/1471-2288-3-15)
- **Multiple comparisons:** Bonferroni and Holm control the familywise error rate; BHY controls the false discovery rate. Harvey & Liu recommend BHY in general and FWER "where a false discovery brings a severe consequence". — [Harvey & Liu 2015](https://people.duke.edu/~charvey/Research/Published_Papers/P120_Backtesting.PDF). Romano-Wolf stepdown accounts for correlation between strategies. — [Romano & Wolf 2005](https://www.academia.edu/102965643/Stepwise_Multiple_Testing_as_Formalized_Data_Snooping)
- **Paper trading as out-of-sample, per Alpaca's own docs:**
  - Paper orders "are filled only when they become marketable" and "will be matched against the best available current market price (NBBO)".
  - "you can submit and receive a fill for an order that is much larger than the actual available liquidity".
  - Random partial fills occur 10% of the time.
  - Paper trading "does not account for" market impact, information leakage, "price slippage due to latency", order queue position, price improvement, regulatory fees or dividends.
  - Paper-only accounts get IEX data only.
  - "performance may differ." — [Alpaca docs: Paper Trading](https://docs.alpaca.markets/docs/paper-trading)

### Inferences

#### Peeking inflation [own calc]
False-positive rate when a 5% two-sided z-test is checked at K equally spaced looks and stopped at the first "significant" result, with no true effect (200,000 simulations):

| looks (K) | false-positive rate |
|---|---|
| 1 | 0.049 |
| 2 | 0.083 |
| 3 | 0.108 |
| 5 | 0.143 |
| 10 | 0.194 |
| 20 | 0.249 |
| 50 | 0.320 |
| 100 | 0.375 |
| 250 (daily for a year) | 0.440 |

Checking a bot comparison every day for a year with a naive test gives about a 44% chance of a false "improvement".

#### Group-sequential boundaries for 5 planned looks, overall two-sided α = 0.05 [own calc, 1,000,000 simulations]
- Pocock: |z| > 2.412 at every look (nominal p = 0.0159, matching the 0.016 above).
- O'Brien-Fleming: |z| > 4.557, 3.222, 2.631, 2.278, 2.038 at looks 1-5.
- O'Brien-Fleming keeps the final test almost as powerful as a fixed test and rarely stops early on noise. It is the better default for bots.

#### SPRT for win rate
See Table E in section 1. Mean of about 280-400 trades versus 615 fixed (one-sided).

#### CPCV for the bots
- With N day-blocks and k test blocks there are C(N,k) splits, and each block appears in C(N−1,k−1) = (k/N)·C(N,k) test sets. That equals the number of complete out-of-sample backtest paths [own derivation; consistent with how CPCV is described in Arian et al. 2024; López de Prado (2018) not re-checked]. Example: N = 6, k = 2 gives 15 splits and 5 full paths.
- Because the bots flatten before the close, trades do not span days. Grouping folds by whole days, plus a 1-day embargo around test blocks, should remove most leakage. The main residual leakage is features computed over the prior 24 h (ATR, VWAP anchor) [inference].

#### Bootstrap / Monte Carlo of trade sequences [own calc]
- Illustration: 45% win rate, +1.5R / −1R (true edge +0.125R per trade), 100,000 simulated sequences.

| trades | P(losing overall) | max drawdown median | 95th pct | 99th pct | longest losing streak median | 95th pct | observed WR 95% range |
|---|---|---|---|---|---|---|---|
| 100 | 13.4% | 9.5R | 18.5R | 24.0R | 6 | 11 | 35.0-55.0% |
| 250 | 4.7% | 13.0R | 25.0R | 32.0R | 8 | 12 | 38.8-51.2% |
| 500 | 1.1% | 16.5R | 29.5R | 38.0R | 9 | 13 | 40.6-49.4% |

- At $50 per R, the 99th-percentile drawdown over 250 trades is 32R, or about $1,600.
- Drawdown and loss-streak limits for a kill switch should come from this kind of distribution, built from the validated trade distribution. A single backtest path is not enough.
- Real sequences show day-level clustering, so resample whole days (block bootstrap), not single trades.

#### A/B with parallel clones [inference]
- **Same entries mean correlated arms.** The clones see the same scanner list and the same signals on the same days. Their outcomes are strongly correlated, which is good for paired tests but means the clones are not independent replications.
- **Entry-rule changes do not triple the evidence.** Three clones running the same entry rule produce essentially one sample of signals.
- **No interference in paper.** In paper trading the arms do not affect each other's fills (no market impact simulated). Live, they would compete for the same liquidity.
- **Multiple comparisons.** Three arms mean three pairwise comparisons, so apply Holm. Pre-declare one primary metric to avoid testing many metrics.

### Gaps
- *Advances in Financial Machine Learning* (López de Prado 2018) was not checked directly; the CPCV path count is my own derivation.
- Pardo's walk-forward "efficiency" (practitioner, [weak]) was not checked.
- Politis & Romano's (1994) stationary bootstrap, the standard reference for block-bootstrapping dependent returns, was not re-verified.
- No source quantified how far Alpaca paper fills deviate from live fills for small-cap momentum names.

---

## 5. Intraday-equity backtest pitfalls

### Takeaway
Six things to get right in an ORB backtest for these bots:
- Use the same data feed the bot trades on: IEX is about 2.5% of US volume.
- Build the scanner universe point-in-time, including delisted and renamed symbols.
- Fill entries and stops after the signal bar, not at the breakout price.
- Model LULD pauses: a stop cannot fill during a 5-minute pause.
- Handle splits in the prior-day scanner filters.
- Add the fees and slippage that paper trading leaves out.

### Cited Findings
- **IEX vs consolidated (SIP) data.**
  - IEX is "the only feed that can be used without a subscription", a single exchange with roughly 2.5% of market volume.
  - SIP "accounts for 100% of the market volume", consolidated from all US exchanges.
  - The bars endpoint `feed` parameter takes `sip`, `iex`, `boats` or `otc`.
  - Source: Alpaca docs, current pages. — [Alpaca: Historical stock data](https://docs.alpaca.markets/us/docs/historical-stock-data-1); [Alpaca API reference: stock bars](https://docs.alpaca.markets/reference/stockbars)
  - The Basic/free plan gives "limited real-time data: for equities only the IEX exchange"; standard Broker API plans give "real time IEX or 15 mins delayed SIP". — [Alpaca: About Market Data API](https://docs.alpaca.markets/docs/about-market-data-api)
  - An Alpaca forum staff reply (via search summary) says free-plan users can query historical SIP bars older than 15 minutes. — [Alpaca forum](https://forum.alpaca.markets/t/cant-read-spy-minutes/14293)
- **Corporate actions and symbol mapping in Alpaca bars.**
  - `adjustment` takes `raw` (no adjustments), `split` ("adjust price and volume for forward and reverse stock splits"), `dividend`, `spin-off` or `all`. "Default: `raw`."
  - `asof` is "The as-of date of the queried stock symbol(s)"; the value "-" skips symbol mapping, which matters for renamed symbols. — [Alpaca API reference: stock bars](https://docs.alpaca.markets/reference/stockbars)
- **LULD halts (current plan).** Source: plan website.
  - Price bands for Tier 1, and for Tier 2 stocks under $3, from 9:30am to 3:35pm:
    - above $3.00: 5%;
    - $0.75-$3.00: 20%;
    - below $0.75: the lesser of $0.15 or 75%.
  - Tier 2 above $3.00: 10%.
  - Bands double in the last 25 minutes for Tier 1 and for Tier 2 under $3.
  - A Limit State not resolved within 15 seconds triggers a 5-minute Trading Pause, which may be extended by 5 minutes.
  - A pause in the last 10 minutes leads to a closing transaction instead of a reopening.
  - The plan was approved as a pilot on May 31 2012 and made permanent on April 11 2019. — [luldplan.com](https://luldplan.com/)
  - Consistent with FINRA (page dated Nov 26 2024). Tier 1 is the S&P 500, Russell 1000 and some ETPs. Market-wide circuit breakers fire at S&P 500 declines of 7% and 13% (15-minute halt if before 3:25pm) and 20% (rest of day). — [FINRA: Guardrails for market volatility](https://finra.org/investors/insights/guardrails-market-volatility)
  - Possible discrepancy for historical backtests: an SEC DERA white paper (via search snippet) refers to "a narrowing of the price bands (i.e., from 9:45am to 9:50am)". That suggests bands were wider during the first 15 minutes under an earlier plan version. The current table lists the base bands from 9:30. — [SEC DERA LULD white paper](https://www.sec.gov/file/dera-luld-white-paperpdf)
- **Fills.** Alpaca paper fills at the NBBO when an order becomes marketable, with no latency slippage, market impact, queue position or regulatory fees, and orders larger than available liquidity can fill. — [Alpaca docs: Paper Trading](https://docs.alpaca.markets/docs/paper-trading)
- **Look-ahead and flawed inputs are invisible to overfitting statistics.** PBO and CSCV do "nothing to evaluate the correctness of a backtest. If the backtest is flawed due to bad assumptions, such as incorrect transaction costs or using data not available at the moment of making a decision, our approach will be making an assessment based on flawed information." — [Bailey et al. 2017](https://escholarship.org/uc/item/4w1110bb)

### Inferences
Each pitfall is mapped to the bots' actual settings from `bot_strategies.md`.
- **IEX vs SIP signal mismatch.**
  - The bots compute the opening range from IEX 5-minute bars (09:30, 09:35, 09:40) and trigger on an IEX bar close below the OR low.
  - With about 2.5% of volume, IEX highs, lows and closes can differ from the consolidated tape. A backtest on SIP bars would therefore test a different strategy from the one running live.
  - Either backtest on IEX bars, matching live, or switch live signals to SIP. Measure how often OR levels and trigger bars disagree between the two feeds over the historical sample.
- **Survivorship and look-ahead in stock selection.**
  - The live universe comes from Alpaca's real-time most-actives and movers screener (top 40 + 40), filtered and ranked at 09:00 ET.
  - A backtest must rebuild this list each day from data available before 09:00, including symbols later delisted or renamed (use `asof` mapping).
  - Picking "stocks that moved" using the full day's data, or today's symbol list, is look-ahead.
- **Fills at the breakout.**
  - The entry is a market order after a 5-minute bar closes below the OR low, so the realistic fill is near the next bar's open or quote, not the OR low.
  - Stops for c and f are plain stop orders (become market orders) at the OR high, and b uses trailing stops. Fill them at the first trade through the level, plus slippage, or at the post-gap price.
  - The bots log both signal price and fill price. Use those logs to estimate the real slippage distribution in R and apply it in backtests.
- **Halts.**
  - Bot c and bot f send short entries as bracket orders, and bot b places a separate trailing stop after the fill.
  - If a shorted stock hits the upper LULD band and pauses, no stop can fill for 5 minutes or more. The reopening can be far above the stop, so losses larger than 1R are possible.
  - Backtests should flag LULD pauses and fill stops at the reopening price.
- **Corporate actions.**
  - The bots request `adjustment=raw` with a 24-hour lookback. On a split day, the scanner's prior-day "move" and "range" filters would see a fake price jump.
  - Use split-adjusted prior-day data for scanner filters, and raw intraday bars for prices actually traded.
- **Paper optimism.** Paper P/L excludes fees and latency slippage. Treat paper results as an upper bound. Forward-test decisions should hold after a cost haircut estimated from the bots' own signal-vs-fill logs.

### Gaps
- Shumway (1997), "The Delisting Bias in CRSP Data", *Journal of Finance* 52(1), is the classic source on delisting and survivorship bias in US stock data. **[unverified]**: the Wiley page returned 403.
- No source found quantifying LULD pause frequency in the first 15 minutes of trading.
- I did not verify academic evidence that spreads are widest at the open (e.g., McInish & Wood 1992, *Journal of Finance*); **[unverified lead]**.
- No primary data found on stop-order slippage for US small and mid caps near the open.

---

## Implications for the ORB bots

This protocol is tailored to the 'Strategy at a glance' section of `bot_strategies.md` and the trade counts in `bot_performance.md`. Decision thresholds marked **(proposed)** are my recommendations built on the cited methods, not values taken from a paper.

### What the bots look like for testing purposes
- **Shared code and signals.** The code is byte-identical across the three bots. All are short-only (bot b since 2026-11-23). They share:
  - the same 09:00 scanner: at most 6 names (top 3 by range %, top 3 by absolute move %), price $5-500, volume ≥ 1M, range ≥ 3%, absolute prior move ≤ 15%;
  - the same 15-minute opening range from IEX 5-minute bars;
  - the same trigger: an IEX bar closes below the OR low, no buffer;
  - the same entry window, 09:45-11:30, and one entry per symbol per day;
  - the same SPY-VWAP regime gate and the same 15:50 flatten.
- **They differ only in exits:**
  - bot b: trailing stop of max(2×ATR14 on 5-minute bars, 2% of entry), with no OR stop and no target;
  - bot c: bracket with stop at the OR high and target min(1.25R, 2×ATR14), observed at 0.38-0.99R;
  - bot f: bracket with stop at the OR high and a 5R target that is practically never reached.
- **So the three bots already form a paired, three-arm exit experiment on identical signals.**
- **Sizing.** $50 risk per trade, $5,000 or 7%-of-equity notional caps, minimum 1 share. Bot b sizes by trail distance; bot c and bot f by OR distance. Dollar P/L is therefore not comparable across bots; compare in R.
- **Trade frequency.**
  - Bot b: 304 entries over 2026-06-08..11-30, which is 122 NYSE trading days [own count], about 2.5 per day.
  - Bot c: 163 entries, about 1.3 per day.
  - Bot f: 9 entries in 4 days, about 2.25 per day.
  - About 27 trades across the three bots in the 4 post-migration sessions, about 2.25 per bot per day.
  - Combined broker net: −$2,300.24.
- **Data quality.**
  - Win rates and R statistics are not computed yet.
  - The historical logs have known defects: wrong quantities, $0 partial exits, mislabeled exits, orders doubled on 07-28, irregular laptop-era cycles.
  - Code was edited after the last live session, so the 27 recent trades came from an earlier version.

### Step 0: Repair the measuring instrument before testing anything
1. **Log every trade with:** bot, code commit or hash, effective-config hash, date, symbol, signal time, OR high and low, signal price, fill price, initial R, exit reason, exit fill, P/L in R, MAE/MFE in R, and broker order IDs. Bot b's OrderID column is empty today.
2. **Use one R definition for all arms:** R = OR high − entry fill (for shorts), including bot b, so exit variants are compared in common units.
3. **Start a clean baseline at a frozen code version.**
   - Do not pool pre-freeze trades with post-freeze trades.
   - The 476 historical trades can inform σ, ρ and slippage but are not a valid control group, because of the logging defects and version mixing.
4. **Run an A/A test first (proposed):** two bots with identical configs for about 10-20 trading days.
   - Signals should match 100%, and per-signal R differences should be near 0 (paper fills only differ through random partial fills).
   - Any systematic difference means the pipeline or logging is broken, and later A/B results cannot be trusted.

### Step 1: Pre-register each test before seeing data
- **Primary metric:** mean R per signal, with skipped signals counted as 0R when the change is a filter.
- **Secondary metrics:** win rate (Wilson CI), average loss in R, and the bootstrap 95th-percentile drawdown.
- **Write down:**
  - the change;
  - the minimum effect worth detecting (e.g., +0.10R, or +5pp win rate at equal or better expectancy);
  - α = 0.05 and power 0.80;
  - the test (paired t-test on per-signal or per-day differences, clustered by day);
  - the stopping rule (fixed n, or 5-look O'Brien-Fleming, or SPRT);
  - the running count N of all variants ever tried for this component, for DSR and Holm/BHY.
- **Change one component per test:** scanner, entry filter, regime gate, news gate, or exit.

### Step 2: Screen candidates on history (backtest) with an honest simulator
1. **Replicate live exactly:**
   - feed=iex (or move live to SIP and backtest on SIP), 5-minute bars, 24-hour lookback for ATR and the VWAP anchor;
   - scanner rules and ranks rebuilt point-in-time from pre-09:00 data, including delisted and renamed symbols;
   - 09:45-11:30 entries, 15:50 flatten.
2. **Fill model:**
   - entries at the next bar open or quote, plus slippage measured from the bots' own signal-vs-fill logs;
   - stops filled at the first price through the level or at the post-gap or LULD reopening price;
   - regulatory fees added;
   - splits handled by using adjusted data in the scanner and raw data for traded prices.
3. **Cross-validation:**
   - CPCV or CSCV with whole-day blocks, e.g., S = 12-16 blocks (924-12,870 combinations), over every variant tried;
   - report PBO, out-of-sample degradation and probability of loss (Bailey et al. 2017);
   - report the DSR of the selected variant with the honest N (Bailey & López de Prado 2014);
   - when testing several variants against the baseline, use Romano-Wolf or SPA.
4. **Pass rule (proposed):**
   - PBO ≤ 0.05 (the "customary" level in Bailey et al.), with 0.05-0.20 treated as "forward-test only";
   - DSR ≥ 0.95;
   - Bonferroni/Holm-adjusted z ≥ 2.8-3.3 for 10-50 variants;
   - at least about 1,200 backtest trades for a +0.1R claim (Table C);
   - the improvement has the same sign in every out-of-sample block-year.
5. **Data budget:**
   - at about 2.25 signals per day, one year of history gives about 570 trades, so a +0.10R claim needs about 2+ years of point-in-time history;
   - MinBTL logic: with about 5 years, keep independent variants in the tens, not hundreds (Bailey et al. 2014: 45 configurations for 5 years at an annualized Sharpe of 1).

### Step 3: Confirm out of sample with a paired forward paper test
- **Exit changes (best case).**
  - Keep entries identical across arms and give each arm a different exit. Bot b, bot c and bot f already do this.
  - Analyse per-signal paired differences in R, with standard errors clustered by day.
  - Measure ρ between arms after about 50 shared signals and recompute n.
- **Entry-filter changes.**
  - Run the filter in shadow mode on the control arm. The bots already have log-only "shadow gate" and "beta-cluster" hooks.
  - Compare filtered-out vs kept signals on the same arm, then compare per-day mean R between arms.
  - This needs no extra arm and avoids comparing different days.
- **Trades needed and time at about 2.25 trades per bot per day** [own calc; add 10-40% for day clustering]:

| test | trades needed | time at ~2.25/day |
|---|---|---|
| Exit change +0.10R, paired, ρ = 0.9 | 246 pairs | ~110 trading days (~5 months) |
| Exit change +0.10R, paired, ρ = 0.8 | 491 pairs | ~219 days (~10 months) |
| Exit change +0.20R, paired, ρ = 0.8 | 123 pairs | ~55 days (~2.6 months) |
| Win rate 45→50%, SPRT (true 50%) | mean 395 | ~176 days (~8 months) |
| Win rate 45→50%, SPRT (true 45%) | mean 279 | ~124 days (~6 months) |
| Win rate 45→50%, fixed vs known baseline (2-sided) | 780 | ~347 days (~1.4 years) |
| Win rate 45→50%, two independent arms | 1,565 per arm | ~696 days (~2.8 years) |
| Expectancy +0.10R, two independent arms | 2,453 per arm | ~1,091 days (~4.3 years) |
| Estimate one bot's win rate to ±5pp | 381 | ~170 days (~8 months) |
| Estimate one bot's win rate to ±3pp | 1,057 | ~470 days (~1.9 years) |

  At bot c's historical rate of about 1.3 trades per day, multiply the times by about 1.7.
- **Stopping rules.**
  - Use either a fixed horizon with no interim significance checks, or 5 pre-planned looks with O'Brien-Fleming boundaries (|z| > 4.56, 3.22, 2.63, 2.28, 2.04), or the Wald SPRT for win rate:
    - "improved" when 0.10536·wins − 0.09531·losses ≥ 2.773;
    - "not improved" when it is ≤ −1.558;
    - counting from the start of the test.
  - Never stop on an ordinary p < 0.05 seen during a daily check: that has about a 44% false-positive rate over a year of daily looks [own calc].
- **Multiple comparisons.** Comparing b vs c vs f is three tests, so use Holm (rejects in order at 0.0167, 0.025, 0.05). With more variants, use Romano-Wolf or BHY.

### Step 4: Decision rules (proposed)
- **Promote** a change only if all of these hold:
  1. the pre-registered primary test crosses its boundary (paired, day-clustered);
  2. the effect has the same sign in at least 2 of 3 equal calendar blocks of the forward test;
  3. the average loss in R is not worse by more than 0.05R and the bootstrap 95th-percentile drawdown is not worse (non-inferiority on losses, which serves the "minimize losses" goal);
  4. the backtest screen passed (PBO ≤ 0.05-0.20, DSR ≥ 0.95, counting all trials);
  5. the result still holds after a cost haircut estimated from signal-vs-fill slippage.
- **Planning effect.** Plan on the live effect being at least 26% smaller, and plausibly about 50% smaller, than the forward-test estimate (McLean-Pontiff 26% out-of-sample, 58% post-publication). Use the shrunken figure for sizing.
- **Reject** if the SPRT or futility boundary is hit, or if the sign flips in the later block.
- **Inconclusive** at the maximum n: keep the baseline. A lack of evidence against improvement is not evidence of improvement.

### Step 5: Monitor after promotion
1. **Build the alarm from the validated trades.** Block-bootstrap the forward-test trades, resampling whole days, to get the 95th and 99th percentiles of drawdown and losing streak. For a 45%-win, +1.5R/−1R profile over 250 trades these are about 25R and 32R of drawdown (about $1,250 and $1,600 at $50/R) and 12 consecutive losses at the 95th percentile [own calc].
2. **Pause and re-validate** if live results cross the 99th percentile.
3. **Check for decay** with a one-sided SPRT or CUSUM of mean R against zero edge, so a decayed edge is detected in hundreds rather than thousands of trades.
4. **Re-run the A/A check** after every code or config change, and never pool trades across config hashes.
