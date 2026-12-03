# Day-trading base rates and the evidence on intraday technical rules (for the ORB bots)

> Research notes, 2026-11-30. Scope: how often day traders and intraday technical rules make money net of costs; which intraday effects survive rigorous testing; what distinguishes the profitable minority; realistic targets and red flags for a retail-scale ORB bot.
> Conventions:
> - Every number has an inline source.
> - "WP" means working paper (not peer reviewed). "Secondary" means taken from a summary or press report rather than the primary text.
> - "Practitioner" means the authors sell trading services or education (a possible conflict of interest).
> - "(arithmetic)" marks a number I calculated from sourced numbers. It is not a reported result.
> - The session's web-search budget ran out near the end. Items I could not verify are listed under each section's Gaps.
> - Primary texts read in full or in large part: Barber et al. (2011 WP of the 2014 JFM paper); Gao et al. (Dec 2015 WP of the 2018 JFE paper); Zarattini, Barbon & Aziz (2024 WP); Zarattini, Aziz & Barbon (2025 WP); Zhang & Hua (2024); Lou, Polk & Skouras (2026 FMG DP, abstract only). Everything else comes from abstracts, journal listings or secondary summaries, as flagged.

## 1. How often do day traders make money net of costs? (large-sample studies and regulator data)

### Takeaway
In every market with complete account-level data, most day traders lose money after costs. In Taiwanese stocks about 13-15% are profitable in a given year, and fewer than 1% earn predictable, persistent net profits. In Brazilian index futures, 97% of day traders who persisted for 300+ days lost money. Regulator data agree: 71% of Indian intraday cash-equity traders lost money in FY23, and 74-89% of EU retail CFD accounts lose. Heavy traders often have a positive gross edge that costs turn negative.

### Cited Findings
**Barber, Lee, Liu & Odean (2014), "The cross-section of speculator skill: Evidence from day trading", *Journal of Financial Markets* 18:1-24 (peer reviewed).**
- Market and sample: all day traders on the Taiwan Stock Exchange, 1992-2006.
- Method: rank traders by the prior-year Sharpe ratio of their net daily day-trading returns, then measure their alpha in the following year. This is an out-of-sample persistence test.
- Status: the result persists out of sample (year y+1). It is Taiwan, not US, and the data end in 2006, before high-frequency trading became widespread.
- The numbers below come from the May 2011 WP text. The published abstract matches the headline figures as indexed. — [WP PDF](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf); [journal listing](https://ideas.repec.org/a/eee/finmar/v18y2014icp1-24.html)
  - About 360,000 individuals day trade in an average year, and day trading is 17% of all TSE volume. About 13% earn profits net of fees in a typical year, so about 87% lose money. The introduction gives "about 15%" earning abnormal returns net of fees. — [WP PDF](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
  - Fewer than 1% (about 1,000 of 360,000) predictably outperform net of costs. The 500 top-ranked traders earn next-year day-trading alphas of +49.5 bps/day gross and +28.1 bps/day net. Traders with a history of losses earn -17.5 bps gross and -34.2 bps net. — [WP PDF](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
  - The 500 most active day traders earn +13.1 bps/day gross (t=17.28) but -6.8 bps/day net (t=-9.02). "Active traders perform better than occasional day traders but are still unable to cover trading costs." — [WP PDF](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
  - Day traders ranked below the top 10,000 give up 5.7 bps/day on their total portfolio, "over 15 percentage points annually". — [WP PDF](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
  - Costs: the paper assumes a 10 bps round-trip commission and a 30 bps transaction tax on sales. Results are qualitatively the same at 7 or 14.25 bps commission. — [WP PDF](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
  - Even the 500 best prior-year traders had a mean daily Sharpe ratio of only 0.21 in the ranking year. — [WP PDF](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
  - Context: in BLLO (2009), Taiwanese individual investors' aggregate trading losses exceed 2% of Taiwan's GDP. — [WP PDF, intro](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)

**Barber, Lee, Liu, Odean & Zhang (2020), "Learning, Fast or Slow", *Review of Asset Pricing Studies* 10(1):61-93 (peer reviewed).**
- Taiwan day traders, 1992-2006, the same data as above.
- Unprofitable day traders are more likely to quit, but aggregate performance is negative.
- 74% of day-trading volume comes from traders with a history of losses.
- 97% of day traders are likely to lose money in future day trading.
- The evidence fits overconfidence and biased learning better than rational learning.
- The paper circulated earlier as "Do Day Traders Rationally Learn About Their Ability?". — [IDEAS abstract](https://ideas.repec.org/a/oup/rasset/v10y2020i1p61-93..html); [AEA 2019 listing](https://aeaweb.org/conference/2019/preliminary/paper/ZKnGb4Zh)

**Chague, De-Losso & Giovannetti, "Day Trading for a Living?", WP (SSRN 3423101, 2019; FGV EESP TD 525, 2020). No journal version found.**
- Market: Brazilian equity index futures, which the authors call the world's third-largest futures market by volume.
- Sample: individuals who began day trading in 2013-2015 and persisted for 300 or more days.
- 97% lost money. Only 0.4% earned more than a bank teller (US$54/day). The best trader earned US$310/day, with a standard deviation of US$2,560. "No evidence of learning".
- Conclusion: "virtually impossible for individuals to compete with HFTs and day trade for a living". — [IDEAS abstract (TD 525)](https://ideas.repec.org/p/fgv/eesptd/525.html); [SSRN](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3423101)
  - The numbers differ between versions. A search snippet of the earlier (2019) version reports 1.1% earning above the minimum wage and 0.5% above a bank teller's starting salary. — [SSRN](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3423101); [Bloomberg coverage](https://www.bloombergquint.com/onweb/day-traders-in-brazil-study-would-ve-done-better-with-9-to-5-job)
  - Secondary (2019 Brazilian press): a study using CVM-provided data for 2012-2017 found that 91% of mini-index day traders who lasted more than 300 sessions lost money, and only 13 of 1,558 averaged more than R$300/day. For mini-dollar futures, 83-84% lost money. This is probably an earlier version of the same research. — [Seu Dinheiro](https://www.seudinheiro.com/2019/investimentos/e-possivel-viver-ou-morrer-de-day-trade-na-bolsa)

**Chague & Giovannetti (2025), "The COVID-19 and day-trade pandemics in Brazil", *Brazilian Review of Finance*.**
- Day trading surged during the pandemic, to about 100,000 active participants per day (search snippet). — [RBFin](https://periodicos.fgv.br/rbfin/article/view/94291)
- Secondary press: nearly 1 million people day traded during the pandemic and lost about R$9.9 bn. Individuals' aggregate result was negative on 95.8% of days before the pandemic and 96.4% after March 2020. — [Monitor Mercantil](https://monitormercantil.com.br/brasileiros-perderam-r-99-bi-com-day-trade-durante-a-covid-19/)

**Jordan & Diltz (2003), "The Profitability of Day Traders", *Financial Analysts Journal* 59(6):85-94 (peer reviewed).**
- US data: seven branch offices of a national day-trading firm, Feb 1998-Oct 1999.
- About twice as many day traders lose as make money, and only about 20% are "more than marginally profitable".
- Profitability is related to moves in the Nasdaq Composite, a bull market at the time.
- The industry had claimed 60% are profitable after a learning period. — [CFA Institute abstract](https://rpc.cfainstitute.org/research/financial-analysts-journal/2003/the-profitability-of-day-traders); [IDEAS](https://ideas.repec.org/a/taf/ufajxx/v59y2003i6p85-94.html)

**Garvey & Murphy, "The Profitability of Active Stock Traders" (WP; the "Journal of Applied Finance 2005" publication in the lead could NOT be confirmed).**
- US direct-access broker, 2000. Secondary summary: 1,386 traders and more than 400,000 trades over 68 trading days (8 Mar-13 Jun 2000).
- 578 of 1,146 accounts with at least one intraday round trip were profitable after commissions (about 50%).
- The data cannot separate luck from skill. — [WP PDF](https://www.nuff.ox.ac.uk/Users/MurphyA/Active%20Traders.pdf); [CXO summary](https://www.cxoadvisory.com/individual-investing/the-odds-of-winning-as-an-active-trader/)
- Barber et al. note that both Garvey & Murphy studies analyze only round-trip trades, "which is likely to bias performance measurement as traders are more likely to close out winning positions". — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)

**Harris & Schultz (1998), "The trading profits of SOES bandits", *Journal of Financial Economics* 50(1):39-62 (peer reviewed; I did not read the abstract or text).**
- As described by Barber et al.: about 20,000 trades from two brokers over three weeks. The SOES traders "lose money almost as frequently as they make money" but earn a small average profit per trade. — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf); [IDEAS listing](https://ideas.repec.org/a/eee/jfinec/v50y1998i1p39-62.html)

**Kuo & Lin (2013), "Overconfident individual day traders: Evidence from the Taiwan futures market", *Journal of Banking & Finance* 37(9):3548-3561 (peer reviewed).**
- TAIFEX index futures, Oct 2007-Sep 2008. Day traders are identified by a 50% initial-margin discount for closing positions the same day.
- The 3,470 day traders lost on average NT$61,500 after transaction costs, versus NT$26,700 before costs, so costs more than doubled the losses.
- Excessive trading hurt only the overconfident losers. Experienced traders trade more aggressively but do not learn. — [IDEAS](https://ideas.repec.org/a/eee/jbfina/v37y2013i9p3548-3561.html); [HKU repository](https://hub.hku.hk/handle/10722/184789)

**Regulator data**
- **NASAA (US state regulators), Aug 1999 Day Trading Project Group.** An outside analyst reviewed accounts at one All-Tech branch in Massachusetts: 70% of customers lost money, and only 11.5% showed an ability to trade short-term profitably. CNN reported the sample was 30 accounts, and the industry disputed the method. This is weak evidence because the sample is tiny. — [NASAA release](https://www.nasaa.org/8219/state-securities-regulators-highlight-problems-with-day-trading/); [CNN Money](https://money.cnn.com/1999/08/09/markets/daytrade/)
- **SEBI (India) study of individual intraday traders in the equity cash segment, released 24 Jul 2024 (press reports; I did not read the SEBI PDF).**
  - 71% made net losses in FY23, versus 65% in FY19.
  - The loss rate was 80% for traders making more than 500 trades a year, and 76% for traders under 30.
  - Loss-makers' trading costs added 57% on top of their trading losses. Profit-makers' costs equalled 19% of their profits.
  - Intraday traders grew from 1.49 million (FY19) to 6.89 million (FY23).
  - Data came from the top 10 brokers (86% of individual clients). — [Business Standard](https://www.business-standard.com/markets/news/7-in-10-intraday-traders-in-equity-cash-suffered-losses-in-fy23-sebi-study-124072400975_1.html); [Business Today](https://www.businesstoday.in/markets/story/seven-out-of-10-individual-intraday-traders-in-equity-cash-segment-make-losses-finds-sebi-study-438624-2024-07-24); [ThePrint](https://theprint.in/economy/71-of-intraday-traders-incur-losses-finds-sebi-report-impact-higher-among-young-small-traders/2192598)
- **ESMA (EU), 2018 CFD product intervention.** National regulators found that 74-89% of retail CFD accounts typically lose money, with average losses per client of EUR 1,600 to 29,000. Firm-specific loss percentages became a mandatory warning. — [ESMA press release](https://www.esma.europa.eu/node/84933)

### Inferences
- The base rate for a retail-scale intraday trader is losing money net of costs. Annual win probabilities in the data are about 13-15% (Taiwanese stocks), 29% (Indian cash intraday, the complement of 71%), about one-third (one US firm, 1998-99), 11-26% (EU CFDs, the complement of 74-89%), and 3% (persistent Brazilian futures day traders).
- Persistent skill is rarer than a profitable year: fewer than 1% in Taiwan. A profitable month or quarter is weak evidence of an edge.
- Costs are first-order. Heavy Taiwanese day traders had a real gross edge (+13.1 bps/day) that turned negative net (-6.8 bps/day). SEBI's cost data and Kuo & Lin's before/after-cost losses point the same way.
- Bull markets flatter day-trading results: Jordan & Diltz tie profitability to the Nasdaq, and Garvey & Murphy's sample is from 2000. Evaluate any bot across up, down and choppy regimes.
- These populations are mostly discretionary humans. The evidence does not show that a systematic bot is doomed. It shows that the unconditional prior for "a simple intraday rule makes money net of costs" should be low.

### Gaps
- I found no SEC or FINRA statistic on the share of US day traders who are profitable. US data since 2020 on retail day-trader P&L (as opposed to options or attention-driven trading) was not found before the search budget ran out.
- I did not find a CVM-authored (Brazilian regulator) study. The 97% figure comes from Chague et al. using data the CVM provided.
- Quit rates in "Learning, Fast or Slow" were not verified, because the abstract gives no number.
- The exact Harris & Schultz numbers (profit per trade, sample firms) are known only through Barber et al.'s description.
- The SEBI average loss per trader (press reports say Rs 5,371) was not checked against the SEBI PDF.

## 2. Intraday technical analysis: does it survive data-snooping controls and costs?

### Takeaway
Once rule-search bias (data snooping) and costs are accounted for, standard technical rules show no robust net profitability in US equity index data, either daily or intraday. Gross intraday profits reported for 1983-2007 S&P 500 data (Schulmeister) exclude costs and weakened after 2000. Daily-rule profits have decayed since the 1960s, and the best rules could not be identified in advance.

### Cited Findings
- **Marshall, Cahan & Cahan (2008), "Does intraday technical analysis in the U.S. equity market have value?", *Journal of Empirical Finance* 15(2):199-210 (peer reviewed).**
  - Method: 7,846 popular technical rules, tested with two bootstrap methodologies to adjust for data snooping.
  - Result: "none of the 7846 popular technical trading rules we test are profitable after data snooping bias is taken into account". "There is no evidence that the market is inefficient over this time horizon".
  - Data: a secondary summary says 5-minute SPDR (SPY) data. I did not verify the sample period. — [IDEAS abstract](https://ideas.repec.org/a/eee/empfin/v15y2008i2p199-210.html)
- **Schulmeister (2009), "Profitability of technical stock trading: Has it moved from daily to intraday data?", *Review of Financial Economics* 18(4):190-201 (peer reviewed).**
  - Setup: 2,580 momentum and reversal models on S&P 500 spot and futures.
  - Daily data: profitability "steadily declined since 1960" and has been unprofitable since the early 1990s.
  - 30-minute data: the average gross return was 7.2% p.a. over 1983-2007, with no clear downtrend across 8 subperiods, but 2001-2007 was worse than the 1980s-90s.
  - The 25 best models in one subperiod earned significantly higher gross returns in the next subperiod than all models did.
  - All returns are before transaction costs. — [WIFO abstract](https://www.wifo.ac.at/publication/111781/); [EconPapers](https://econpapers.repec.org/RePEc:eee:revfin:v:18:y:2009:i:4:p:190-201)
  - An earlier WP version reported 8.8% p.a. gross for 1983-2000 (search summary). — [WIFO WP 2007/289](https://wifo.ac.at/wp-content/uploads/upload-4606/WP_2007_289.pdf)
- **Bajgrowicz & Scaillet (2012), "Technical trading revisited: False discoveries, persistence tests, and transaction costs", *Journal of Financial Economics* 106(3):473-491 (peer reviewed).**
  - Setup: daily DJIA, 1897-2011, using the False Discovery Rate.
  - "An investor would never have been able to select ex ante the future best-performing rules", and in-sample performance is "completely offset by the introduction of transaction costs".
  - Per the CFA digest: before 1962, rules might have paid only if costs were below 16-70 bps. Since 1962, most rules are unprofitable even at zero cost. — [UNIGE abstract](https://archive-ouverte.unige.ch/unige:85618); [CFA digest](https://rpc.cfainstitute.org/research/cfa-digest/2013/02/technical-trading-revisited-false-discoveries-persistence-tests-and-transaction-costs-digest)
- **Park & Irwin (2007), "What do we know about the profitability of technical analysis?", *Journal of Economic Surveys* 21(4):786-826 (survey).**
  - Of 95 modern studies, 56 are positive, 20 negative and 19 mixed.
  - Early studies found profits in FX and futures, not stocks.
  - Common problems: data snooping, ex-post rule selection, and difficulty estimating risk and costs. — [IDEAS](https://ideas.repec.org/a/bla/jecsur/v21y2007i4p786-826.html)
- **Sullivan, Timmermann & White (1999), "Data-snooping, technical trading rule performance, and the bootstrap", *Journal of Finance* 54(5):1647-1691 (peer reviewed).**
  - Setup: daily DJIA, 1897-1996, nearly 8,000 rule parameterizations, White's Reality Check.
  - The best rule performed strongly in the Brock-Lakonishok-LeBaron sample period, but (discussion-paper wording) "we find no evidence that the best technical rule outperforms, once account is taken of data-snooping effects".
  - The out-of-sample test covers 1987-1996. — [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:54:y:1999:i:5:p:1647-1691); [FMG discussion paper](https://www.fmg.ac.uk/sites/default/files/2020-11/dp303.pdf)
- **Lo, Mamaysky & Wang (2000), "Foundations of technical analysis", *Journal of Finance* 55(4):1705-1765 (peer reviewed).**
  - Kernel-regression pattern detection on US stocks, 1962-1996.
  - Several patterns change the conditional return distribution: they "provide incremental information" and "may have some practical value".
  - This is not a test of net trading profits. — [NBER w7613](https://www.nber.org/papers/w7613); [CFA digest](https://rpc.cfainstitute.org/-/media/documents/article/cfa-digest/2001/dig-v31-n1-811-pdf.pdf)

### Inferences
- An opening-range breakout is a breakout rule. Its unconditional version belongs to the family of rules that fail after bootstrap/FDR adjustment and costs. Any ORB edge has to come from conditioning on which stocks and which days to trade (see section 3), not from the breakout trigger itself.
- Reported technical profits decay. Schulmeister's daily models lost their edge by the early 1990s and his intraday models weakened after 2000. Bajgrowicz & Scaillet show the best rules could not be picked in real time. Expect any edge found in 2016-2023 data to be smaller after 2024.
- Lo et al. show patterns can carry information without proving tradable net profit. "Statistically significant" and "profitable after costs" are separate tests.

### Gaps
- Not verified: Marshall et al.'s exact instrument, bar frequency and sample period; the exact 1987-1996 out-of-sample statistics in STW (1999); whether the STW rule universe includes support/resistance and channel-breakout rules (my background knowledge says yes, unverified here).
- I found no peer-reviewed data-snooping-adjusted test of ORB specifically on US single stocks.

## 3. Which intraday effects have survived rigorous testing, and how big are they net of costs?

### Takeaway
The best-documented intraday effect is market intraday momentum: the first half-hour return (and more generally the rest-of-day return) predicts the last half-hour return. It is in two JFE papers and in 60+ futures from 1974 to 2020. It is small (R² of about 1-2%), a large part of its gross return goes to costs, and a 2024 study finds it no longer significant for SPY in 2022-Sep 2024. ORB-specific evidence is thin: one older peer-reviewed letter, plus practitioner working papers whose strong in-sample results model commissions but not (or minimally) spread and slippage. A blog replication finds the gross ORB edge on index CFDs is about the size of the costs.

### Cited Findings
**Market intraday momentum**

**Gao, Han, Li & Zhou (2018), "Market intraday momentum", *Journal of Financial Economics* 129(2):394-414 (peer reviewed).** SPY, 1993-2013. Numbers below are from the Dec 2015 WP version. — [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414); [WP copy](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf)
- Predictive power: the first half-hour return (from the prior close) predicts the last half-hour return with R² 1.6% in sample and 1.2% out of sample. In the 2007-09 crisis, R² was 4.1%.
- Timing strategy (trade the last half-hour in the direction of the first half-hour): 6.67% p.a., SD 6.19%, **Sharpe 1.08**, success rate **54.37%** versus 50.42% for always-long. Buy-and-hold: 6.04% p.a., SD 20.57%, Sharpe 0.29.
- Win rate is not return: combining the first and 12th half-hour signals raised the success rate to **77.05%** but cut the return to 4.39% p.a., because the strategy traded on fewer days.
- Costs, measured from bid-ask spreads with commissions ignored:
  - After decimalization (from July 2001), the first-half-hour strategy earned 4.46% p.a. after costs, 2.47 points less than before costs.
  - From 2005 onward, with spreads around 1.2 bp, it earned 6.52% after costs versus 7.96% before.
- The effect is stronger on volatile, high-volume, recession and macro-news days, and also appears in 10 other ETFs and 2 international index futures.

**Baltussen, Da, Lammers & Martens (2021), "Hedging demand and market intraday momentum", *Journal of Financial Economics* 142(1):377-403 (peer reviewed).** — [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:142:y:2021:i:1:p:377-403); [WP PDF](https://www3.nd.edu/~zda/intramom.pdf); [Alpha Architect summary](https://alphaarchitect.com/hot-topic-does-gamma-hedging-actually-affect-stock-prices/)
- Setup: more than 60 futures (equities, bonds, commodities, currencies), 1974-2020.
- The rest-of-day return predicts the last 30 minutes, and the effect reverses over the following days.
- The effect is attributed to hedging of short-gamma positions. A secondary summary says it is much stronger on negative net-gamma days and not significant on positive ones.
- Reported as robust over 1974-2020.

**Zhang & Hua (2024), "Market Predictability Before the Closing Bell Rings", *Risks* 12(11):180 (MDPI, peer reviewed, lower-tier venue).** — [MDPI](https://mdpi.com/2227-9091/12/11/180)
- Setup: 1-minute SPY and QQQ bars, Aug 2007-Jul 2018, plus a check on 2022-Sep 2024.
- The authors conclude that "well-studied factors such as overnight effects and intraday momentum have diminished over time".
- For 2022-Sep 2024 SPY, the first-half-hour coefficient is not significant (-0.30×10⁻², 95% credible interval -6.91 to 5.92 in the same scaling). Only the 3:00-3:30 pm return significantly predicts the last 30 minutes.
- Results are gross; no costs are modeled.

**Intraday periodicity and overnight versus intraday returns**
- **Heston, Korajczyk & Sadka (2010), "Intraday patterns in the cross-section of stock returns", *Journal of Finance* 65(4):1369-1407 (peer reviewed).**
  - Data: NYSE stocks, 2001-2005 (per a Kellogg summary).
  - Returns continue at half-hour lags that are exact multiples of a trading day, for about 40 trading days. The effect is strongest in the first and last half-hours.
  - Short-lag reversals come from bid-ask bounce and liquidity imbalances.
  - The authors suggest timing trades to save execution costs. I did not find a net-of-cost strategy figure. — [IDEAS](https://ideas.repec.org/a/bla/jfinan/v65y2010i4p1369-1407.html); [arXiv](https://arxiv.org/pdf/1005.3535.pdf); [Kellogg Insight](https://insight.kellogg.northwestern.edu/article/picking_up_pennies_for_profit)
- **Lou, Polk & Skouras (2019), "A tug of war: Overnight versus intraday expected returns", *Journal of Financial Economics* 134(1):192-213 (peer reviewed).** Across 14 strategies, profits are earned either entirely overnight (momentum and reversal-type strategies) or entirely intraday, usually with opposite signs. "All of the abnormal returns on momentum strategies remarkably occur overnight." — [LSE accepted version](https://researchonline.lse.ac.uk/id/eprint/87481); [PDF](https://personal.lse.ac.uk/polk/research/TugOfWar.pdf)
- **Cliff, Cooper & Gulen (2008), "Return differences between trading and non-trading hours: Like night and day", WP (SSRN 1004081; secondary summary only).** US stocks, ETFs and index futures, 1993-2006: average overnight returns were strongly positive while intraday returns were weak. A follow-up with the same theme is Kelly & Clark (2011), *Journal of Asset Management* 12(2):132-145. — [CXO summary](https://www.cxoadvisory.com/calendar-effects/buy-at-the-close-and-sell-at-the-open); [Kelly & Clark, IDEAS](https://ideas.repec.org/a/pal/assmgt/v12y2011i2d10.1057_jam.2011.2.html)
- **Newest (2026): Lou, Polk & Skouras, "The Day Destroys the Night, Night Extends the Day: A Clientele Perspective on Equity Premium Variation", FMG Discussion Paper 961 (July 2026; WP).**
  - Smoothed past overnight market returns negatively forecast quarterly market excess returns.
  - Individual-investor expectations forecast overnight returns, and intermediary risk tolerance negatively forecasts intraday returns.
  - This concerns quarterly market returns, not an intraday trading rule. — [FMG DP961](https://www.fmg.ac.uk/sites/default/files/2026-07/DP961.pdf)

**ORB-specific evidence**
- **Holmberg, Lönnbark & Lundström (2013), "Assessing the profitability of intraday opening range breakout strategies", *Finance Research Letters* 10(1):27-33 (peer reviewed).** The ORB rule yields returns "significantly higher than zero" and a success rate above a fair game. The abstract states neither the market nor the period (the keywords mention crude oil futures), and costs are not mentioned. — [IDEAS (journal)](https://ideas.repec.org/a/eee/finlet/v10y2013i1p27-33.html); [IDEAS (WP)](https://ideas.repec.org/p/hhs/umnees/0845.html)
- **Zarattini, Barbon & Aziz (2024), "A Profitable Day Trading Strategy for the U.S. Equity Market", WP (SSRN 4729284; Swiss Finance Institute RP 24-98).** Practitioner co-authors: Concretum Research, and Peak Capital Trading / Bear Bull Traders. Read in full. — [WP PDF](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [IDEAS](https://ideas.repec.org/p/chf/rpseri/rp2498.html)
  - Data and filters: about 7,000 US stocks, 1 Jan 2016-31 Dec 2023, CRSP survivorship-free daily data and IQFeed intraday data. Filters: open above $5, 14-day average volume of at least 1M shares, 14-day ATR above $0.50.
  - Entry and exit: a stop order at the 5-minute opening-range high or low, in the direction of the first candle. Stop loss at 10% of the daily 14-day ATR, exit at the close, 1% equity risk per trade, 4x leverage cap, $25k starting capital.
  - Costs: $0.0035/share commission only. The text I extracted mentions no spread or slippage model, and no out-of-sample holdout.
  - Base ORB on all eligible stocks: 29% total over 8 years, 3.2% IRR, **Sharpe 0.48**, "Hit Ratio" **41.4%**, max drawdown 13%. The S&P 500 made 198% with Sharpe 0.78 and a "Hit Ratio" of 54.9%. The S&P figure implies that "Hit Ratio" here means the share of positive days, not per-trade wins (my inference).
  - Relative volume (opening-range volume versus the 14-day average for the same window): average P&L is **-0.02R** per trade when RelVol < 100%, **+0.08R** when RelVol > 100%, and **+0.38R** when RelVol > 30x.
  - Trading only "Stocks in Play" (RelVol ≥ 100%, top 20 names): 1,637% total, 41.6% IRR, **Sharpe 2.81**, hit ratio 48.4%, max drawdown 12%, alpha 35.8%/yr, beta 0.00.
  - The 5-minute window was the best of four tested. 15-minute: Sharpe 1.43, hit 44.7%. 30-minute: 0.21, 42.4%. 60-minute: 0.40, 42.3%. An equal-weight combination: Sharpe 1.99.
  - Per-trade win ratios are low: among the 25 best stocks (in the rows I extracted), win ratios were about 17-40% (e.g., DDD +385R at 21%). Among the 25 worst, they were about 10-21%.
- **Zarattini & Aziz (2023), "Can Day Trading Really Be Profitable?", WP (SSRN 4416622; practitioner).** 5-minute ORB on QQQ/TQQQ, 2016-2023: 1,484% versus about 169% for QQQ buy-and-hold. The 2024 paper restates the 1,484%. Per a search summary, the backtest assumed $25k, 4x leverage and $0.0005/share commission, with no spread or slippage. — [SSRN](https://papers.ssrn.com/abstract=4416622)
- **Zarattini, Aziz & Barbon (2024/2025), "Beat the Market: An Effective Intraday Momentum Strategy for S&P500 ETF (SPY)", WP (first version May 2024, this version Feb 2025; practitioner).** SPY, 2007-early 2024. Entries on breaks out of a volatility "Noise Area". Costs are $0.0035/share commission plus $0.001/share slippage, the latter measured in the authors' own trading accounts. VWAP uses market-hours data only. Read in full. — [WP PDF](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
  - Base version (stop at the opposite band): 178% total, 6.2% p.a., **Sharpe 0.61**, 5,494 trades, per-trade hit ratio **53%**.
  - Adding a tighter trailing stop (current band or VWAP): 380% total, 9.7% p.a., **Sharpe 1.24**, 7,668 trades, per-trade hit ratio **37%**. The authors say the Hit Ratio "decreased to 43% due to tighter stops" (daily), yet Sharpe doubled.
  - With volatility-scaled sizing: 1,985%, 19.6% p.a., Sharpe 1.33, max drawdown 25%.
- **Weak evidence (blog): Krueger, MQL5 blog replication of the QQQ ORB paper.**
  - Setup: NQ, SPX, Dow, DAX and FTSE CFDs, Jan 2015-Jun 2026, with spread and slippage charged.
  - The gross edge reproduces (NQ +0.131R per trade).
  - Net of costs: NQ +0.002R, SPX -0.081R, Dow -0.081R, DAX -0.038R, FTSE -0.079R. "Net of costs no market is distinguishable from zero and four of five are negative."
  - Gross win rates were 20-23%.
  - The first candle carries some directional information, about 0.10-0.13R over a random-direction benchmark in NQ, DAX and FTSE, which is about the size of the costs. — [MQL5 blog](https://www.mql5.com/en/blogs/post/776235)

### Inferences
- Effects that survive rigorous testing are market-level and small: market intraday momentum (two JFE papers, multi-asset, 1974-2020) and intraday return periodicity. Their gross sizes are a few percent a year on a half-hour holding window, and spread costs alone took about 18-36% of the timing strategy's return (arithmetic: 1.44/7.96 points after 2005, 2.47/6.93 points after 2001). The newest SPY evidence (Zhang & Hua 2024) suggests the first-half-hour signal has faded.
- Per the JFE evidence, intraday momentum concentrates on volatile, high-volume, news and negative-gamma days. A regime filter should identify such days rather than simply gate on trend direction.
- The overnight/intraday split matters for a flat-by-close bot. The equity premium and momentum profits have historically accrued overnight (Cliff et al.; Lou-Polk-Skouras), so an intraday-only strategy earns no structural drift and must rely entirely on conditional edges. A short-only intraday book does not fight a strong average intraday drift (inference from Cliff et al.'s weak intraday returns).
- In ORB studies, the unconditional rule is near break-even (Sharpe 0.48, commission-only, 2016-2023). The large numbers all come from conditioning on relative volume ("Stocks in Play"). That conditioning is the single most testable, ORB-specific lead, but it rests on one in-sample practitioner WP.
- In R terms, the blog replication's cost drag of about 0.12-0.20R per trade (arithmetic: gross minus net per market, using either of the blog's two gross tables) exceeds the entire +0.08R net-of-commission edge reported for Stocks in Play. These are different instruments and stop widths, so this is only a warning that the stocks-in-play edge could vanish after spread and slippage.

### Gaps
- I found no peer-reviewed, data-snooping-adjusted, net-of-spread test of ORB on US single stocks. Holmberg et al.'s market, period and cost treatment are not verified.
- I found no independent replication of the "Stocks in Play" ORB result. The QuantConnect community recreation was not read.
- Not verified: the exact cost assumptions in the QQQ ORB paper (search summary only), and the "Beat the Market" SSRN id.
- Net-of-cost sizes for Heston-Korajczyk-Sadka periodicity were not found.

## 4. What distinguishes the profitable minority?

### Takeaway
The profitable minority's edges are: (a) speed against stale quotes or slower traders (SOES bandits, HFT), (b) supplying liquidity in particular market structures (Nasdaq ECNs in 2000), or (c) persistent short-term forecasting skill. Group (c) has long track records, trades heavily but concentrates on few stocks, is willing to short, and still uses aggressive orders. Losers are marked by overconfidence, high turnover and cost burden, and they keep trading despite losses.

### Cited Findings
- **Track record is the best predictor (Taiwan).** Past performance is "by a large margin" the best predictor of future day-trading profit. Experience, heavier volume, willingness to short, and concentration in few stocks also predict profit, but only modestly. A trader at the 75th percentile on every predictor still has only a 25% probability of net profit. — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
- **Not liquidity provision, in Taiwan's limit-order market.**
  - 71-75% of day traders' trades come from aggressive orders (71% for the 500 most profitable), versus 67% for all individuals.
  - Sorted by aggressiveness, every group loses before and after costs, and the most aggressive groups lose the most.
  - Order aggressiveness does not reliably predict profitability in a multivariate model.
  - Profits are not concentrated around earnings announcements. The likely counterparties are less active day traders and individual investors. — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
- **Liquidity provision and speed in US markets around 2000.**
  - Garvey & Murphy's 15 proprietary day traders (96,000 trades, three months in 2000, no commissions) made money "primarily by placing limit orders on electronic crossing networks (ECNs) that are inside the current best quotes offered by NASDAQ dealers" (as described by Barber et al.). — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf); [JEF 2005 listing](https://ideas.repec.org/a/eee/empfin/v12y2005i5p629-649.html)
  - SOES bandits were right about as often as wrong but earned a small profit per trade. A secondary account says they acted before market makers updated quotes. — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
- **Exit discipline.** Garvey & Murphy (2004, *FAJ* 60(4):35-43) studied a 15-member professional trading team. Per a search summary, the traders held losers too long and could have increased profits by holding winners longer and selling losers sooner (the disposition effect). — [CFA Institute](https://rpc.cfainstitute.org/research/financial-analysts-journal/2004/are-professional-traders-too-slow-to-realize-their-losses); [IDEAS](https://ideas.repec.org/a/taf/ufajxx/v60y2004i4p35-43.html)
- **Speed is decisive among professionals.**
  - Baron, Brogaard, Hagströmer & Kirilenko (2019, *JFQA* 54(3)): "differences in relative latency account for large differences in HFT firms' trading performance", and firms that upgrade their colocation improve performance. — [IDEAS](https://ideas.repec.org/a/cup/jfinqa/v54y2019i03p993-1024_00.html)
  - The 2014 CFTC draft (E-mini S&P 500) found revenue concentrated in a small number of HFT firms. — [CFTC draft](https://www.cftc.gov/idc/groups/public/@economicanalysis/documents/file/oce_riskandreturn0414.pdf)
  - A 2012 draft reported an average HFT Sharpe ratio of 9.2. — [2012 draft](https://www.bankofcanada.ca/wp-content/uploads/2012/11/Brogaard-Jonathan.pdf)
- **Losers: overconfidence and turnover.**
  - In Taiwanese futures, excessive trading hurt only overconfident losers, and experience led to more aggressive trading without learning. — [Kuo & Lin, IDEAS](https://ideas.repec.org/a/eee/jbfina/v37y2013i9p3548-3561.html)
  - In India, the loss rate was 80% among traders with more than 500 trades a year, versus 71% overall. Costs added 57% to losers' losses but took only 19% of winners' profits. — [Business Standard](https://www.business-standard.com/markets/news/7-in-10-intraday-traders-in-equity-cash-suffered-losses-in-fy23-sebi-study-124072400975_1.html); [Business Today](https://www.businesstoday.in/markets/story/seven-out-of-10-individual-intraday-traders-in-equity-cash-segment-make-losses-finds-sebi-study-438624-2024-07-24)
  - In Taiwan, 74% of day-trading volume comes from traders with a history of losses. — [Barber et al. 2020, IDEAS](https://ideas.repec.org/a/oup/rasset/v10y2020i1p61-93..html)
- **Skill among ordinary investors is small.** As cited by Barber et al.: Coval, Hirshleifer & Shumway (US discount broker) found that a long-short strategy on the purchases of previously successful versus unsuccessful investors earns about 5 bps/day. High-IQ Finnish investors' buys beat low-IQ investors' buys by 4.4 bps/day. — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
- **Attention and catalysts (practitioner evidence).** ORB worked only on "Stocks in Play", which have unusually high relative volume, "mostly because of fundamental news about the company". — [Zarattini, Barbon & Aziz WP](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)

### Inferences
- A retail bot polling 5-minute bars cannot use the speed edges (SOES-style stale quotes, HFT latency). The remaining realistic levers are selectivity (which stocks and days), cost control, exit discipline, and a long enough track record to tell skill from luck.
- Specialization and attention appear twice: concentration in few stocks predicts success in Taiwan, and Stocks in Play drive ORB profits in the practitioner WP. A filter that concentrates on high-attention, high-relative-volume names fits both, but neither proves causality.
- Order aggressiveness alone does not separate winners from losers in Taiwan. So the case for limit orders rests on lowering costs, not on a skill signal, and the 2000-era ECN liquidity edge is unlikely to transfer to today's market structure (inference).
- Willingness to short was a modest positive predictor in Taiwan. That is not evidence that short-only beats long-short.

### Gaps
- Not verified from primary text: the full Garvey & Murphy JEF 2005 findings, beyond Barber et al.'s description and the FAJ 2004 summary.
- I found no study separating profitable systematic retail bots from discretionary traders.

## 5. Realistic targets (win rate, profit factor, Sharpe) and overfitting red flags

### Takeaway
For a retail-scale systematic intraday strategy, the evidence supports this expectation:
- Net expectancy near zero by default.
- Per-trade win rates often below 50% for breakout-with-stop designs (17-40% for the best ORB stocks, 20-23% on index ORB).
- Net Sharpe below about 1 when it is positive at all.

Published intraday backtests reporting Sharpe above 2, or 30%+ annual alpha from simple public rules, should be treated as overfit until out-of-sample, cost-inclusive replication exists. Backtest Sharpe ratios predict live Sharpe ratios very poorly.

### Cited Findings
**Benchmarks from the evidence above**
- Generic 5-minute ORB on all liquid US stocks (2016-2023, commission only): Sharpe 0.48, 3.2% IRR. The S&P 500 over the same period: Sharpe 0.78. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- Intraday-momentum results (SPY):
  - Gross: Sharpe 1.08 with a 54% success rate (1993-2013). — [Gao et al. WP](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf)
  - Net of commission and slippage (practitioner, in-sample): Sharpe 0.61-1.33, per-trade hit ratio 37-53%. — [Zarattini, Aziz & Barbon WP](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
- Persistent elite day traders (top 500 of about 360,000 in Taiwan) had a mean daily Sharpe of only 0.21 in their ranking year. — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)

**Overfitting and decay**
- **Backtest Sharpe barely predicts live Sharpe.** Wiecki, Campbell, Lent & Stauth (2016), "All that Glitters Is Not Gold" (Quantopian WP; SSRN 2745220): across 888 algorithms with at least six months of out-of-sample data, in-sample Sharpe explained only about 1-2% of out-of-sample performance (R² 0.01-0.02). The more a strategy was backtested, the larger the shortfall out of sample. — [CXO summary](https://www.cxoadvisory.com/big-ideas/in-sample-vs-out-of-sample-performance-of-888-trading-strategies); [Quantpedia summary](https://quantpedia.com/quantopians-academic-paper-about-in-vs-out-of-sample-performance-of-trading-alg/)
- **Haircuts depend on how many tests were run.** Harvey & Liu (2015), "Backtesting", *Journal of Portfolio Management* (Fall 2015):
  - Sharpe ratios should be haircut for multiple testing by converting to t-statistics and adjusting p-values for the number of tests.
  - The haircut is nonlinear: the highest Sharpe ratios are only moderately penalized, while marginal ones are "heavily penalized".
  - The authors argue a blanket 50% haircut is "a serious mistake". — [Duke PDF](https://people.duke.edu/~charvey/Research/Published_Papers/P120_Backtesting.PDF); [CFA digest](https://rpc.cfainstitute.org/research/cfa-digest/2016/03/backtesting-digest-summary)
- **Report the number of trials.** Bailey, Borwein, López de Prado & Zhu (2014), "Pseudo-mathematics and financial charlatanism", *Notices of the AMS* 61(5):458-471:
  - The probability of an overfit backtest rises with the number of configurations tried.
  - A backtest that does not report the number of trials cannot be assessed.
  - They propose a Minimum Backtest Length that grows with the number of trials. — [WMU ScholarWorks](https://scholarworks.wmich.edu/math_pubs/40/)
  - Companion paper: "The Probability of Backtest Overfitting" (*J. Computational Finance*, 2015), which tests for overfitting with combinatorially symmetric cross-validation. — [SSRN](https://papers.ssrn.com/abstract=2326253)
- **Publication shrinks returns.** McLean & Pontiff (2016), "Does academic research destroy stock return predictability?", *Journal of Finance* 71(1):5-32. Across 97 predictors, returns decline after publication, with a lower bound on the publication effect of about 32% in the copy I found. — [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:71:y:2016:i:1:p:5-32); [copy](https://Www.Gwern.net/doc/economics/2016-mclean.pdf)
- **Decay specific to intraday rules.** Schulmeister's intraday models weakened after 2000. Zhang & Hua find market intraday momentum not significant for SPY in 2022-2024. Bajgrowicz & Scaillet find the best rules cannot be identified in advance. — [WIFO](https://www.wifo.ac.at/publication/111781/); [MDPI](https://mdpi.com/2227-9091/12/11/180); [UNIGE](https://archive-ouverte.unige.ch/unige:85618)

### Inferences
- **Plausible net Sharpe** for a small retail ORB bot that works: about 0.5 to 1.0 (my inference, anchored on the generic ORB's 0.48, the cost-inclusive SPY momentum results of 0.61-1.33, and Gao's gross 1.08). An honest prior includes ≤ 0. Values above 2 (e.g., the 2.81 for Stocks in Play) belong in the "overfit until replicated" bucket: the strategy is simple and public, the result is in-sample, the time frame was the best of 4, and only commission is modeled.
- **Win rate depends on the exit design.** Breakout entries with a tight stop and an end-of-day exit produce low per-trade win rates (17-40% for the best stocks, 10-21% for the worst, 20-23% on index ORB) and rely on large winners. Designs with small fixed targets can show win rates above 50%, but they need higher break-even win rates. With full -1R losses, the break-even win rate is 1/(1 + payoff ratio): for example, 59% at a 0.7R average win (arithmetic). Gao et al.'s 77% success-rate variant earning less than the 54% variant is the cleanest documented example that raising the win rate can lower returns.
- **Profit factor:** I found no source benchmarking profit factor for intraday or ORB strategies (see Gaps). By definition, PF = W·avgWin / ((1−W)·avgLoss), and PF > 1 is required net of costs. Judge PF on net fills, not signal prices.
- **Sample size (arithmetic):**
  - The standard error of a win rate near 45% is about ±9.6 percentage points at 27 trades: sqrt(0.45·0.55/27).
  - Separating a 7-point win-rate difference (the size of the 41.4% versus 48.4% gap above) at about 2 standard errors needs about 200 trades per arm: 4·0.2475/0.07².
  - Profitability claims from a few dozen trades carry essentially no information about edge.

### Gaps
- No profit-factor or per-trade expectancy benchmarks from peer-reviewed ORB studies.
- McLean & Pontiff's often-quoted 26% (out-of-sample) and 58% (post-publication) declines were not verified in this session. Only the ~32% lower bound was seen.
- The exact Minimum Backtest Length formula was not verified.

## Implications for the ORB bots

Bot parameters are taken from `research_notes/ORB win rate and loss control/bot_strategies.md`, "Strategy at a glance" (effective values 2026-11-24..11-30). All three bots share code and signals:
- Short-only since 11-23.
- 15-minute opening range.
- Entry when a 5-minute IEX bar closes below the OR low, between 09:45 and 11:30, one entry per symbol per day, market orders.
- Scanner at 09:00 ET: top 3 by prior-session range% plus top 3 by absolute prior move, from Alpaca most-actives and movers lists (price $5-500, volume ≥ 1M, range ≥ 3%, |move| ≤ 15%).
- SPY regime gate: shorts allowed only when SPY is below a VWAP anchored at UTC midnight, which includes pre-market bars.
- News gate in log mode.
- $50 risk per trade, maximum 4 positions, $150 daily-loss stop, flatten at 15:50.

The bots differ only in exits:
- **bot b:** trailing stop of max(2×ATR14 of 5-minute bars, 2% of entry), no target.
- **bot c:** stop at the OR high, target = min(1.25R, 2×ATR14_5m), which gave 0.38-0.99R targets in practice.
- **bot f:** stop at the OR high, 5R target (practically end-of-day exit).

Only 27 post-migration trades exist, and they came from an earlier code version.

### Takeaway
The realistic prior is that this ORB family is about break-even before slippage and negative after it, unless the bots condition on the right stocks and days. Improve expectancy (average net R per trade), not win rate. The bots already form a live A/B/C test of three exit designs on identical signals. Let it run to a meaningful sample (about 200+ trades per bot) before tuning. Then test the few changes with the best evidence: relative-volume ("Stocks in Play") selection and a properly anchored market-direction gate. Do each as a pre-registered paper experiment with the number of variants counted.

### Realistic benchmarks for bot b / c / f
- **Annual chance a day trader is profitable:** 13-15% (Taiwan), 29% (India cash intraday), about one-third (one US firm, 1998-99). Fewer than 1% are persistently profitable. — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf); [Business Standard](https://www.business-standard.com/markets/news/7-in-10-intraday-traders-in-equity-cash-suffered-losses-in-fy23-sebi-study-124072400975_1.html); [CFA abstract](https://rpc.cfainstitute.org/research/financial-analysts-journal/2003/the-profitability-of-day-traders)
- **Unconditional ORB (all liquid stocks), commission only:** about 3% a year, Sharpe 0.48, positive-day ratio 41%. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **ORB with spread and slippage on index CFDs:** about 0R to -0.08R per trade (weak, blog evidence). — [MQL5](https://www.mql5.com/en/blogs/post/776235)
- **Best published ORB conditioning (Stocks in Play, RelVol ≥ 1):** +0.08R per trade net of commission only, in sample, from a practitioner WP. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
- **Per-trade win rates in ORB with an end-of-day exit (bot f-like):** about 10-40% per stock with tight stops, and 20-23% gross on index ORB. A wider OR-high stop should give higher win rates with smaller R-multiples (inference). — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [MQL5](https://www.mql5.com/en/blogs/post/776235)
- **Bot c break-even win rate** (arithmetic, before costs, full -1R losses): about 72% at a 0.38R target, 59% at 0.7R, and 50% at 0.99R. No source I found reports ORB per-trade win rates that high net of costs.
- **Credible net Sharpe if an edge exists:** about 0.5-1.0 (inference; section 5). Above 2 is a red flag.

### Red flags (treat as overfitting or measurement error until proven otherwise)
- **Win rate rises but expectancy doesn't.** A win rate above about 60% with average win below average loss, and no positive net expectancy after slippage. Gao et al. show a 77%-success variant earning less than a 54% one. — [Gao et al. WP](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf)
- **Implausibly strong backtests.** Sharpe above 2 or annual alpha above about 30% from a simple public rule, without an out-of-sample test and spread/slippage modeling (e.g., 2.81 and 35.8% in Zarattini et al.). Backtest Sharpe explains only 1-2% of live Sharpe in the Quantopian cohort. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [CXO on Wiecki et al.](https://www.cxoadvisory.com/big-ideas/in-sample-vs-out-of-sample-performance-of-888-trading-strategies)
- **A parameter chosen as the best of many without counting trials.** This covers opening-range length, ATR multiples, R targets, trail percentages and gate bands. — [Bailey et al.](https://scholarworks.wmich.edu/math_pubs/40/); [Harvey & Liu](https://people.duke.edu/~charvey/Research/Published_Papers/P120_Backtesting.PDF)
- **Conclusions from a few dozen trades or one regime.** The current 27 trades give about ±10-point uncertainty on win rate (arithmetic, section 5). Day-trading profits co-move with the market regime. — [Jordan & Diltz](https://rpc.cfainstitute.org/research/financial-analysts-journal/2003/the-profitability-of-day-traders)
- **Gross edge smaller than measured costs.** In the blog replication, costs were about 0.12-0.20R per trade (arithmetic). Among Taiwanese heavy traders, a +13.1 bps gross edge became -6.8 bps net. — [MQL5](https://www.mql5.com/en/blogs/post/776235); [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
- **Relying on pre-2015 intraday effects without recent confirmation.** Market intraday momentum was not significant for SPY in 2022-2024. — [Zhang & Hua 2024](https://mdpi.com/2227-9091/12/11/180)

### Ranked testable changes (strongest evidence first)
Expected effects are directional hypotheses drawn from the cited evidence, not promises. Each should be run as a paper experiment against the current configuration, with the number of variants recorded.

1. **Measure true net R and judge every change on expectancy, not win rate.**
   - The change: record each trade's R from actual fills (entry fill vs. signal price, stop fill vs. stop price). Report, per bot:
     - expectancy (mean net R),
     - profit factor,
     - win rate,
     - average win and average loss in R,
     - 95% confidence intervals.
   - Require about 200+ trades per arm before acting.
   - Evidence: strong (costs flip gross edges negative in Taiwan, India and Brazil; the overfitting literature). — [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf); [Business Today](https://www.businesstoday.in/markets/story/seven-out-of-10-individual-intraday-traders-in-equity-cash-segment-make-losses-finds-sebi-study-438624-2024-07-24); [CXO on Wiecki et al.](https://www.cxoadvisory.com/big-ideas/in-sample-vs-out-of-sample-performance-of-888-trading-strategies)
   - Win rate: no change. Average loss: reveals the true figure, likely worse than -1R because entries and stops use market and plain stop orders (inference). Expectancy: prevents adopting changes that look good on win rate but lose money.
2. **Use the three bots as the exit experiment; don't buy win rate with small targets.**
   - The change: compare b (trailing), c (≤1.25R capped targets, 0.38-0.99R in practice) and f (effectively end-of-day exit) on expectancy over identical signals. As a variant, test bot c without the 2×ATR cap.
   - Evidence: moderate.
     - Gao et al.: the higher success-rate variant earned less. — [Gao et al. WP](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf)
     - SPY paper: tighter trailing stops cut per-trade hit rate from 53% to 37% but doubled Sharpe from 0.61 to 1.24. — [Zarattini, Aziz & Barbon WP](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
     - Professional traders gained by cutting losers sooner and holding winners longer. — [Garvey & Murphy FAJ 2004](https://rpc.cfainstitute.org/research/financial-analysts-journal/2004/are-professional-traders-too-slow-to-realize-their-losses)
   - Expected: c has the highest win rate and smallest average win. Wider or no targets lower the win rate, leave average loss unchanged, and raise expectancy only if intraday trends persist. That is empirical, so let the data decide.
3. **Keep turnover low and do not add marginal trades.**
   - The change: keep one entry per symbol per day, at most 4 positions and at most 6 candidates. Don't widen the 09:45-11:30 window or add re-entries to "get more trades".
   - Evidence: moderate (population associations, not causal). Traders with more than 500 trades a year had an 80% loss rate versus 71% overall in India; heavy Taiwanese day traders were net negative; excessive trading hurt overconfident losers. — [Business Standard](https://www.business-standard.com/markets/news/7-in-10-intraday-traders-in-equity-cash-suffered-losses-in-fy23-sebi-study-124072400975_1.html); [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf); [Kuo & Lin](https://ideas.repec.org/a/eee/jbfina/v37y2013i9p3548-3561.html)
   - Expected: win rate and average loss about unchanged. Expectancy avoids being diluted by negative-edge marginal trades.
4. **Add a "Stocks in Play" relative-volume condition at entry time.**
   - The change: at 09:45, compute each candidate's opening-range volume versus its 14-day average volume for the same 09:30-09:45 window. Trade only if RelVol ≥ 1 and prefer the highest RelVol. The current scanner ranks on the prior session's range and move at 09:00, before any opening-range volume exists.
   - Data caveat: volume should come from consolidated data. The bots' bars use the IEX feed, so check that RelVol isn't computed from single-venue volume (not researched here).
   - Evidence: moderate-to-weak. One in-sample practitioner WP with commission-only costs: -0.02R per trade at RelVol < 1, +0.08R at > 1, +0.38R above 30x; positive-day ratio 41.4% → 48.4%. It is consistent with Gao et al.'s finding that intraday predictability is stronger on high-volume, volatile days. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [Gao et al. WP](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf)
   - Expected: modestly higher win rate, unchanged average loss in R (fixed $50 risk sizing), expectancy up by up to about +0.1R before slippage if the result replicates, and fewer trades.
5. **Fix and shadow-test the market-direction gate.**
   - The change, part (a): anchor SPY VWAP at 09:30 ET instead of UTC midnight. The SPY intraday-momentum paper computes VWAP from market hours only, while the bots' VWAP includes pre-market bars.
   - The change, part (b): in the existing shadow-gate logging, also test the Gao-style signal, i.e. allow shorts only when SPY's return from the prior close to 10:00 is negative.
   - Evidence: moderate that market intraday momentum existed (two JFE papers, 1974-2020), weak that it persists (not significant for SPY in 2022-2024). — [Zarattini, Aziz & Barbon WP](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content); [Gao et al.](https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414); [Baltussen et al.](https://econpapers.repec.org/RePEc:eee:jfinec:v:142:y:2021:i:1:p:377-403); [Zhang & Hua 2024](https://mdpi.com/2227-9091/12/11/180)
   - Expected: a slightly higher short win rate if the effect persists, unchanged average loss, fewer trades, and uncertain expectancy.
6. **Opening-range length: 5 minutes vs 15 minutes as a separate paper arm.**
   - The change: run a 5-minute opening-range arm alongside the current 15-minute one.
   - Evidence: weak. Single WP, in-sample, best of 4: Sharpe 2.81 at 5 minutes vs 1.43 at 15 minutes, positive-day ratio 48.4% vs 44.7% (with RelVol filter, commission only). — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)
   - Expected (inference): earlier entries and narrower ranges. Narrower ranges mean smaller R per share, so more shares for the same $50 risk and higher slippage in R. Per-trade win rate is likely lower with an OR-high stop. Expectancy unproven.
7. **Trailing exit tied to the stock's own session VWAP (a variant of bot b).**
   - The change: for shorts, exit when price closes back above the stock's 09:30-anchored VWAP or the trail level, whichever is lower.
   - Evidence: weak (one practitioner SPY study, which is not single-stock, plus the disposition-effect evidence above). — [Zarattini, Aziz & Barbon WP](https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content)
   - Expected: lower win rate, smaller average loss, and higher expectancy only if single-stock intraday trends behave like SPY's.
8. **Entry mechanics: break-stop vs bar-close confirmation.**
   - The change: compare a resting sell-stop at the OR low with the current "5-minute close below OR low".
   - Evidence: none found. The Zarattini papers use stop orders but never compare the two. Hypothesis only.
   - Expected: earlier fills nearer the OR, so smaller R per share and a lower win rate from more false breaks, but less adverse drift before entry. Expectancy unknown.
9. **News and catalysts: keep the news gate as a logged feature, not a hard gate.**
   - Evidence: weak and mixed. Stocks in Play are mostly news-driven; market intraday momentum is stronger on macro-news days; but Taiwanese day-trading profits were not concentrated around earnings announcements. — [Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [Gao et al. WP](https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf); [Barber et al. WP](https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf)
   - Expected: unknown until enough logged trades exist to compare news-scored and unscored entries.

### Gaps
- I found no evidence on these bot features: the $150 daily-loss stop, breakeven stops, entry-window cutoffs (11:30), flatten time (15:50 versus the documented last-half-hour momentum window of 15:30-16:00), the |prior move| ≤ 15% scanner cap, or ATR computed from 5-minute bars that include pre-market data.
- Short-only versus long-short ORB has no direct evidence in the sources found.
- Paper-trading fill realism (Alpaca paper fills versus live slippage) and IEX-only versus consolidated volume were not researched and should be checked before trusting relative-volume or slippage statistics.
