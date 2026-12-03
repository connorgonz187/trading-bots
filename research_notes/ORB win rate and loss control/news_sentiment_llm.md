# News, catalysts and LLM sentiment for intraday ORB trading in US stocks

Research date 2026-11-30. Scope: US equities unless labelled otherwise. Evidence labels: **[PEER]** peer-reviewed journal; **[WP]** working paper (SSRN/arXiv/NBER/conference, not yet peer-reviewed); **[DOC]** official vendor, exchange or regulator material; **[WEAK]** blog, forum, vendor marketing or secondary summary. "UNVERIFIED" marks anything I could not confirm in a primary source. The shared web-search budget ran out near the end of this session, so a few leads (FDA events, M&A targets, post-earnings-drift decay, feed latency measurements) remain open and are listed under Gaps rather than guessed.

## 1. How fast is firm-specific news incorporated into prices intraday, and is there exploitable drift after news?

### Takeaway
The first reaction is fast. News released during trading hours moves prices within seconds to about 30 minutes. For the roughly 82% of firm headlines released outside trading hours, the reaction is in the opening price. After that, a smaller drift in the same direction continues for the rest of the day and for days to weeks. The drift is strongest after negative news, in small and illiquid stocks, and after quantified fundamental news. It is real in the data but small next to retail trading costs, and LLM-based versions of it have weakened sharply since 2021. A 15-minute ORB that enters at 9:45 ET or later cannot capture the first reaction. At best it captures part of the drift.

### Cited Findings
**Study records (speed and drift)**

- **Busse & Green (2002), "Market efficiency in real time", Journal of Financial Economics 65(3):415-437** [PEER]. [IDEAS record](https://ideas.repec.org/a/eee/jfinec/v65y2002i3p415-437.html). Market and sample: analyst opinions on 322 US stocks aired on CNBC's Morning Call and Midday Call segments. Sample years not confirmed. Method: intraday event study. Key numbers (abstract text seen only in a search snippet of an [abstract copy](https://1library.net/document/zxo534wz-market-efficiency-in-real-time.html); the full text was paywalled and the copy blocked): prices respond to negative reports more gradually, over about 15 minutes, which the authors attribute to short-selling costs. Traders who act within 15 seconds of a positive Midday Call mention earn small but significant profits. UNVERIFIED: the often-repeated claim that positive reports are "fully incorporated within one minute". Status: classic 1990s-era data. Given faster markets today (see von Beschwitz et al. below), the 15-minute window is probably shorter now. That is an inference, not a measurement.
- **Bradley, Clarke, Lee & Ornthanalai, "Are analysts' recommendations informative? Intraday evidence on the impact of time stamp delays"** [WP dated 1 Feb 2012. Its acknowledgments thank JF editor Campbell Harvey, which suggests Journal of Finance publication, but I did not verify the final citation in this session]. [Working-paper PDF](https://www.scheller.gatech.edu/directory/research/finance/lee/pdf/jump2-1-12.pdf). Sample: 537 US firms, 2002-2007, TAQ data, newswire time stamps. Key numbers:
  - I/B/E/S time stamps for recommendations issued during trading hours are systematically late, by 2.4 hours on average (median 1.3 hours).
  - With correct newswire stamps, 30-minute returns are +1.83% after upgrades and −2.10% after downgrades. With the I/B/E/S stamps the same events show −0.07% and −0.09%.
  - At the 15-minute horizon, price jumps coincide with 28.3% of recommendation changes, 36.3% of earnings announcements and 39.1% of guidance announcements.
  - The authors find analyst recommendations to be the most important disclosure channel they examined.
- **von Beschwitz, Keim & Massa (2020), "First to 'Read' the News: News Analytics and Algorithmic Trading", Review of Asset Pricing Studies 10(1):122-178** [PEER]. [IDEAS](https://ideas.repec.org/a/oup/rasset/v10y2020i1p122-178..html); [Federal Reserve IFDP version](https://www.federalreserve.gov/econres/ifdp/first-to-quotreadquot-the-news-new-analytics-and-algorithmic-trading.htm). Method: compares news items that RavenPack's machine-readable analytics covered with items it did not. Key numbers are from the working-paper version and may differ in print. RavenPack coverage speeds the price and volume reaction in the first few seconds: by 1.3 percentage points (10% of the mean) for absolute returns and 0.5 pp (9%) for volume. It also reduces liquidity. Inaccurate analytics cause small price distortions that are corrected quickly.
- **Boudoukh, Feldman, Kogan & Richardson (2019), "Information, trading, and volatility: Evidence from firm-specific news", Review of Financial Studies 32(3):992-1033** [PEER]. [IDEAS](https://ideas.repec.org/a/oup/rfinst/v32y2019i3p992-1033..html); [HUJI record](https://cris.huji.ac.il/en/publications/information-trading-and-volatility-evidence-from-firm-specific-ne/). Method: textual analysis separates fundamental news from irrelevant news. Key numbers, from the abstract as summarized in search results (full text not checked): identified news accounts for about 49.6% of overnight idiosyncratic volatility, against 12.4% during trading hours. A sizable part comes from days with several news types.
- **Jiang, Li & Wang (2021), "Pervasive underreaction: Evidence from high-frequency data", JFE 141(2):573-599** [PEER]. [EconPapers abstract](https://econpapers.repec.org/RePEc:eee:jfinec:v:141:y:2021:i:2:p:573-599); [SSRN 2679614](https://papers.ssrn.com/abstract=2679614). Method: high-frequency decomposition of daily returns into news-driven and non-news-driven parts. Findings:
  - Prices drift in the direction of the initial news response for several days, without reversal.
  - A strategy exploiting the drift earns high abnormal returns and stays profitable after transaction costs.
  - The drift is stronger when investors are distracted.
  - Analysts' slow updating contributes.

  UNVERIFIED (paywalled): sample period, data vendor, return magnitudes.
- **Tetlock (2010), "Does public financial news resolve asymmetric information?", RFS 23(9):3520-3557** [PEER]. [IDEAS](https://ideas.repec.org/a/oup/rfinst/v23y2010i9p3520-3557.html); [2009 NBER draft](https://projects.nber.org/confer/2009/MMf09/Tetlock.pdf). Data: Dow Jones news archive. Return and volume patterns after news fit a model in which public news resolves information gaps between investors. The draft reports that the price impact of order flow is about 4.5% lower on news days. Effects are stronger in small and illiquid stocks. These are draft figures.
- **Lopez-Lira & Tang, "Can ChatGPT forecast stock price movements? Return predictability and large language models"** [WP; arXiv 2304.07619, v6 dated 30 Oct 2025, first version April 2023]. [arXiv](https://arxiv.org/abs/2304.07619v6). Full record under Q3. Findings on timing:
  - About 82% of firm headlines are "overnight" (released before 9 a.m. or after 4 p.m.); 18% are intraday.
  - For overnight news, the initial reaction is measured from the previous close to the open, and the drift **from the open to the close of the same day**. That window is essentially the ORB holding window.
  - GPT-4 predicts the non-tradable initial reaction with portfolio-day hit rates of 93.3% (overnight news) and 88.8% (intraday news). For the tradable drift, hit rates are 58% and 55%, with mean returns of 0.34% and 0.50% per day before costs.
  - For intraday news, entering 15 minutes after the release and exiting at the next day's close, a switch from neutral to positive score is associated with about 30 bps.
- **Dehkordi, Kargarzadeh, Khaledian, Parvini, Ghatak & Khaledian (2 Nov 2026), "Thinking Fast, Trading Late: System One Decision Models vs the Market"** [WP, arXiv 2611.03985]. [arXiv](https://arxiv.org/abs/2611.03985). Data: S&P 500 news, with a blinded test period of January-July 2026. Commercial LLM readings of news correlate with the overnight move to the open (information coefficient 0.074-0.077) but not with the move after the open. The authors conclude that the news is priced by the open, before a trader could act on it.
- **Kargarzadeh, Khaledian, Parvini, Ghatak & Khaledian (Aug 2026, revised Oct 2026), "Buy the Rumor, Sell the News: When Is News Priced In?"** [WP, arXiv 2608.14014, AI4F workshop at ICAIF 2026]. [arXiv HTML v2](https://arxiv.org/html/2608.14014v2). Sample: about 3,000 US stocks, 2023-2026; 4.57M articles kept from more than 70M raw; daily data only. Pooled, the cumulative move in the news direction is +0.579% at the publication-day close and +0.204% at day +20, a ratio of 2.84. So the move is essentially complete by the publication-day close and part of it is given back. The authors note the ratio overstates true reversal. By event type, the day-0 to day-20 ratio is 1.06 for earnings, 1.08 for guidance and 1.20 for analyst actions, so these hold or extend their move. News published during market hours lands on days moving 1.18 times the stock's normal absolute move, against 1.05 for overnight publications.
- **Gao, Han, Li & Zhou (2018), "Market intraday momentum", JFE 129(2):394-414** [PEER]. [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414). Sample: SPY, 1993-2013. The first half-hour return predicts the last half-hour return. The pattern also appears in 10 other heavily traded ETFs and survives reasonable costs. This is index-level evidence, not firm news. I could not confirm a link to news days specifically.

### Inferences
- About four-fifths of firm news is released outside trading hours, and 2026 evidence shows LLM readings line up with the overnight gap, not the post-open move. So by 9:45 ET most of a news item's information is already in the opening auction and the first 15-minute range. An LLM gives an ORB bot no speed edge on that news.
- What is left is the drift. The best direct measurement, Lopez-Lira & Tang's open-to-close return after overnight news, is positive on average but small at the portfolio level (tens of bps per day), concentrated in negative news, and declining over time (Q3).
- For news that arrives during the session, the reaction takes minutes, as the +1.83%/−2.10% 30-minute moves after analyst actions show. A retail feed plus an LLM call cannot front-run that. The useful intraday role is to react after the move: avoid new entries against the news, or decide whether to keep holding.
- The 1990s finding that negative news is absorbed more slowly, because shorting is costly, fits the later finding that drift is stronger after negative news. Both favour short-side continuation trades after bad news, which suits these short-only bots (see Implications).

### Gaps
- Busse & Green: sample years and the "within one minute" claim for positive reports are unverified (paywall, blocked copies).
- Jiang, Li & Wang: magnitudes, sample and holding-period details are unverified (paywall).
- Ke, Kelly & Xiu (2019), "Predicting returns with text data" ([NBER w26186](https://www.nber.org/papers/w26186)): the abstract confirms the SESTM method on Dow Jones Newswires text. Their speed-of-assimilation results and Sharpe ratios are not in the abstract and were not verified.
- No primary measurement of the intraday drift (minutes to hours) after pre-market news, specifically for mid- and small-cap breakouts, was found. Jiang, Li & Wang and Lopez-Lira & Tang (open-to-close) are the closest.

## 2. Do news-driven gaps and breakouts behave differently from no-news moves, and does news type matter?

### Takeaway
Yes, consistently. Large moves accompanied by fundamental news tend to continue, while large moves without news tend to reverse. High-attention stocks open too high and give it back intraday. News type matters:
- **Continuation:** quantified fundamental news (earnings, guidance, analyst actions).
- **Reversal:** soft or story news (product launches, leadership, macro commentary).
- **No significant post-news drift in 2023-2026 data:** M&A, legal and financing/dilution news.

For ORB specifically, the strongest documented filter is unusually high volume in the opening range ("stocks in play", mostly news-driven). It lifted a 5-minute ORB from Sharpe 0.48 to 2.81 in one working paper, but the hit ratio stayed below 50%.

### Cited Findings
**Study records (news vs no-news; news type)**

- **Chan (2003), "Stock price reaction to news and no-news: drift and reversal after headlines", JFE 70(2):223-260** [PEER]. [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:70:y:2003:i:2:p:223-260). Monthly returns after headline news are compared with stocks that had similar returns but no identifiable news. Strong drift after bad news; reversal after extreme moves without public news. The patterns survive risk adjustment but are concentrated in smaller, illiquid stocks. Sample years not verified. Horizon: monthly.
- **Savor (2012), "Stock returns after major price shocks: The impact of information", JFE 106(3):635-659** [PEER]. [IDEAS](https://ideas.repec.org/a/eee/jfinec/v106y2012i3p635-659.html); [UPenn repository](https://repository.upenn.edu/handle/20.500.14332/34495). Analyst reports serve as the information proxy. Sample: 1995-2009, stocks with at least five I/B/E/S recommendations in the prior 12 months. Price shocks with information drift; shocks without information reverse. There is momentum only when the price move and the analyst recommendation point the same way; when they point opposite ways, the move reverses. A combined strategy earning "35% annualized abnormal return" is reported by a [CFA Institute digest](https://rpc.cfainstitute.org/research/cfa-digest/2013/02/stock-returns-after-major-price-shocks-the-impact-of-information-digest-summary) [WEAK; not checked in the paper].
- **Jeon, McCurdy & Zhao (2022), "News as sources of jumps in stock returns: Evidence from 21 million news articles for 9000 companies", JFE 145(2):1-17** [PEER]. [IDEAS](https://ideas.repec.org/a/eee/jfinec/v145y2022i2p1-17.html). Data: Factiva. Jump intensity and jump size are significantly related to how often news appears and what it says, and the link has strengthened over recent decades. The sensitivity is higher for firms with more media visibility, analyst coverage and institutional ownership. A [Rotman summary](https://www-2.rotman.utoronto.ca/insightshub/finance-investing-accounting/news-stock-swings) [WEAK] says analyst ratings, earnings and M&A news are the types most associated with jumps.
- **Berkman, Koch, Tuttle & Zhang (2012), "Paying attention: overnight returns and the hidden cost of buying at the open", JFQA 47(4):715-741** [PEER]. [IDEAS](https://ideas.repec.org/a/cup/jfinqa/v47y2012i04p715-741_00.html); [working paper](https://kuscholarworks.ku.edu/bitstream/1808/10965/1/Koch_Paying%20Attention.pdf). Sample: the 3,000 largest US stocks, 1996-2008 (working-paper figures). Overnight returns are positive and then reverse during the day, because the opening price is high relative to intraday prices. In high-attention stocks the effect is +13 bp overnight and −13 bp intraday per day, against ±3 bp for low-attention stocks. The authors attribute it to attention-driven retail buying at the open. The implicit cost of buying high-attention stocks at the open often exceeds the effective half-spread. Status: older sample; whether it has decayed is unknown.
- **Kargarzadeh et al. (2026), "Buy the Rumor, Sell the News"** [WP]. [arXiv HTML v2](https://arxiv.org/html/2608.14014v2). Signed returns by tag, in percent. "Adjusted" subtracts a neutral-news baseline for the same size bucket; p-values come from a date bootstrap.

  | Tag | Days −5..0 | Day 0 | Adjusted days +6..+20 | p-value |
  |---|---|---|---|---|
  | Earnings results | +1.41 | +0.42 | +0.22 | <0.001 |
  | Guidance and outlook | +1.43 | +0.56 | +0.13 | 0.046 |
  | Analyst action | +1.12 | +0.22 | +0.10 | 0.012 |
  | M&A deal | +0.17 | +0.04 | −0.05 | 0.498 |
  | Legal and regulatory | +0.83 | +0.19 | −0.08 | 0.220 |
  | Financing and dilution | +0.77 | +0.30 | +0.07 | 0.554 |
  | Leadership and governance | +0.28 | +0.08 | −0.18 | 0.016 |
  | Product launch | −0.03 | +0.03 | −0.18 | 0.022 |
  | Macro through the stock | +0.04 | +0.05 | −0.34 | <0.001 |

  - About 55% of articles are follow-ups to an existing story. Keeping first reports only shrinks the earnings pre-publication drift from +1.41% to +1.02%; post-publication conclusions are unchanged.
  - M&A rumours: +0.24% on the rumour day, −0.32% between rumour and confirmation, −0.10% on confirmation, and −0.37% over days +6 to +20.
  - Neutral news still raises volatility on the publication day.
  - There is no separate FDA category, and no intraday data.
- **Loh & Stulz, "When are analyst recommendation changes influential?"** [WP copy; published version not verified this session]. [ECGI PDF](https://www.ecgi.global/sites/default/files/working_papers/documents/SSRN-id1401487.pdf). Per a search snippet, only 12% of recommendation changes are influential. Bradley et al. (Q1) report that earlier "analysts are uninformative" results came from delayed time stamps.
- **Gustafson (2018), "Price pressure and overnight seasoned equity offerings", JFQA 53(2):837-866** [PEER]. [IDEAS](https://ideas.repec.org/a/cup/jfinqa/v53y2018i02p837-866_00.html).
  - 75% of SEOs were announced and issued overnight in 2009-2014, against 27% in 2000-2008.
  - Issuers that did not use an overnight offering show a 2.5% pre-issue decline that reverses within 7 days.
  - Returns after overnight offerings are less positive and unrelated to offer size or pre-issue returns.
- **Zarattini, Barbon & Aziz (16 Feb 2024), "A Profitable Day Trading Strategy For The U.S. Equity Market"** [WP; SSRN 4729284; Swiss Finance Institute RP 24-98]. [PDF (Univ. St.Gallen repository)](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content); [IDEAS](https://ideas.repec.org/p/chf/rpseri/rp2498.html).
  - **Sample and rules:** more than 7,000 US stocks, 2016-2023. 5-minute ORB in the direction of the first 5-minute candle. Stop at 10% of the 14-day ATR; exit at the close; commission $0.0035 per share.
  - **"Stocks in Play" definition:** unusually high trading activity, "mostly because of fundamental news". The paper lists earnings, pre-announcements, FDA approvals or rejections, M&A, contracts, management changes and offerings or buybacks as catalysts. Measured as relative volume in the opening range; a [QuantConnect write-up](https://www.quantconnect.com/research/18444/opening-range-breakout-for-stocks-in-play/) [WEAK] describes it as first-5-minute volume divided by the average for the same window over the prior 14 days.
  - **Filters:** price above $5, 14-day average volume of at least 1M shares, 14-day ATR above $0.50, relative volume of at least 100%, and the top 20 by relative volume.
  - **Results:**

    | Strategy | Total return | Sharpe | Hit ratio | Max drawdown | Worst day | Alpha |
    |---|---|---|---|---|---|---|
    | ORB on all stocks | 29% | 0.48 | 41.4% | 13% | −0.8% | 3.3% |
    | ORB on top-20 Stocks in Play | 1,637% | 2.81 | 48.4% | 12% | −1.61% | 35.8% |
    | S&P 500 | 198% | 0.78 | 54.9% | 34% | −10.9% | n/a |

  - **Average PnL per trade:** −0.02R when relative volume is below 100%, +0.08R above 100%, and 0.38R above 30x.
  - **Status:** in-sample over one period; not peer-reviewed. An [independent replication on index CFDs](https://www.mql5.com/en/blogs/post/776235) [WEAK; different instruments] reproduced the gross edge but found it net zero after costs.
- **Tetlock (2007), "Giving content to investor sentiment: The role of media in the stock market", Journal of Finance 62(3):1139-1168** [PEER]. [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:62:y:2007:i:3:p:1139-1168); [author PDF](https://www.columbia.edu/~pt2238/papers/Tetlock_Media_Sentiment_JF.pdf). Market-level: pessimism in the WSJ "Abreast of the Market" column (1984-1999 per one listing) predicts downward pressure on prices followed by reversion, and extreme pessimism predicts high volume. Low returns precede pessimism. Tests reject the idea that the column carries new fundamental information: it is a sentiment or noise proxy.
- **Lopez-Lira & Tang v6** [WP]. [arXiv](https://arxiv.org/abs/2304.07619v6). Topic differences: GPT-4's advantage over GPT-3.5 is largest for insider transactions (25.2 bps on the initial reaction, 13.8 bps on the drift) and healthcare-conference news (20.4 bps drift advantage). Llama2-70b beats Llama2-7b by 316 bps on earnings announcements and 140 bps on rating changes (initial reaction). Headlines tagged "stock-gain" or "stock-loss", which only describe price moves, were excluded, and only news with a RavenPack relevance score of 100 was used.

### Inferences
- For a **short-only** ORB, the literature implies three setups:
  - **(a) Continuation short:** a stock gapping or breaking down on fresh, negative, quantified fundamental news (earnings miss, guidance cut, downgrade). Supported by Chan, Savor, Jiang-Li-Wang, Kargarzadeh, Busse & Green, and the Lopez-Lira & Tang short leg.
  - **(b) Reversal short:** a stock that is up on attention, sympathy or soft news with no fundamental catalyst. Supported by Chan (no-news reversal), Savor, Berkman et al. and the soft-news reversals in Kargarzadeh. The magnitudes per day are small.
  - **(c) Avoid:** shorting a stock that is up on fresh, positive, quantified fundamental news (beat-and-raise, upgrade). This means trading against documented drift, and it is exactly the trade the bots' existing "veto" rule targets.
- M&A, legal and financing/dilution news show no reliable post-news drift in the newest data. They are poor catalysts for directional continuation and, at most, risk flags.
- In the stocks-in-play paper, the relative-volume filter raised expectancy mainly by raising average R per trade. The hit ratio rose by only about 7 points, to 48.4%. A catalyst filter should therefore be judged mainly on expectancy (average R), not only on win rate.

### Gaps
- **FDA and binary biotech events:** no intraday evidence verified (search budget ran out). Treat as unknown and high-variance.
- **M&A targets after announcement:** the deal price "pinning" the stock and capping breakouts is a common practitioner view, but no source was verified this session.
- **Intraday dynamics of offerings** (at-the-market programs, registered direct offerings priced during the session): no verified source.
- **Decay of post-earnings drift:** Martineau, "Rest in peace post-earnings announcement drift" (Critical Finance Review), was not verified this session.
- No study found isolates **15-minute ORB** breakouts with news versus without news. The evidence is daily or monthly (Chan, Savor, Kargarzadeh) or relative-volume based (Zarattini).

## 3. LLM news-sentiment evidence: accuracy, returns, decay, costs and latency

### Takeaway
LLMs read the direction of news very well: about a 90% portfolio-day hit rate on the initial reaction. That reaction is already in the price by the time a retail bot can act. The tradable drift is modest:
- hit rates of 55-58%;
- pre-cost Sharpe ratios of about 2.6-3.0 for daily long-short portfolios;
- unprofitable at 20 bps round trip;
- concentrated in negative news and small caps.

It has decayed, with Sharpe falling from 6.54 in 2021Q4 to 1.22 in January-May 2024. The strictest 2026 tests find no robust alpha after costs, and LLM agents earn the same with or without headlines. Supervised embedding approaches report high Sharpe ratios, but at daily horizons, with frictions understated and, in one case, a random rather than time-ordered train/test split.

### Cited Findings
**Study records (LLM and NLP news signals)**

- **Lopez-Lira & Tang, "Can ChatGPT forecast stock price movements? Return predictability and large language models"** [WP; arXiv 2304.07619 v6, 30 Oct 2025, first posted April 2023; widely cited, not yet in a journal as far as verified]. [arXiv](https://arxiv.org/abs/2304.07619v6).
  - **Data:** CRSP and TAQ, plus web-scraped headlines matched to RavenPack. October 2021-May 2024, after the September 2021 training cutoff of the gpt-4-0314 snapshot. 159,137 firm-headline-day observations covering 4,123 firms (about 85% of CRSP); 67.5% are press releases. RavenPack relevance of 100 required; headlines that only describe a price move were excluded.
  - **Method:** zero-shot prompt classifying each headline as good, bad or neutral; daily long-short portfolios; trades at the opening and closing auctions.
  - **Drift results (long-short, annualized Sharpe before costs):** 2.97 for overnight news and 2.63 for intraday news. GPT-3.5 reaches 1.66 and DistilBART-MNLI 1.26; most basic models are negative. Embedding models trained on returns reach 2.53 (overnight) but only 1.71 (intraday, with 26,109 observations), against 2.63 for GPT-4.
  - **Long versus short:** for overnight news the long leg earns 8 bps per day (Sharpe 0.78) and the short leg 26 bps per day (Sharpe 2.01).
  - **Costs and turnover:** about 700% cumulative before costs; over 300% at 5 bps round trip, over 100% at 10 bps, unprofitable at 20 bps. Turnover is about 190% per day. Sharpe at 10 bps is 1.29 with daily full rebalancing and 1.34 with 25% partial rebalancing.
  - **Size:** excluding stocks at or below $5 and below the NYSE 20th size percentile still gives over 300% before costs.
  - **Decay:** Sharpe 6.54 in 2021Q4, 3.68 in 2022, 2.33 in 2023 and 1.22 in January-May 2024. The authors read this as LLM adoption improving market efficiency.
  - **Authors' caveat:** exploiting the drift "is only feasible for market participants whose transaction costs are sufficiently low, such as market makers."
  - **Status:** out-of-sample relative to the model's training cutoff. No independent replication was found. The decay is documented within the paper itself.
- **Kirtac & Germano (2024), "Sentiment trading with large language models", Finance Research Letters 62:105227** [PEER]. [arXiv 2412.19245](https://arxiv.org/html/2412.19245v1).
  - **Data:** Refinitiv news, 1 Jan 2010-30 Jun 2023. 965,375 unique articles after a novelty filter, covering 6,214 firms, with CRSP returns.
  - **Method:** fine-tuned OPT (2.7B parameters), BERT and FinBERT, against the Loughran-McDonald dictionary. Labels come from the sign of excess returns over the publication day plus two days. Daily value-weighted long-short portfolios on the top and bottom 20% of scores. News before 6 a.m. is traded open-to-close the same day; news between 6 a.m. and 4 p.m. from the close to the next day.
  - **Accuracy:** OPT 74.4%, BERT 72.5%, FinBERT 72.2%, Loughran-McDonald 50.1%.
  - **Returns at 10 bps costs, August 2021-July 2023:** OPT 355% (Sharpe 3.05), BERT 235% (2.11), FinBERT 165% (2.07). The Loughran-McDonald strategy has a Sharpe of 1.23.
  - **Caveats from the paper itself:** a random 20% test split rather than a time-ordered one; OPT's pretraining cutoff is not discussed; GPT-4 was not tested. Out-of-sample status is unclear.
- **Chen, Kelly & Xiu, "Expected returns and large language models"** [WP, 2022-2023, SSRN]. [Wharton Jacobs Levy slides](https://jacobslevycenter.wharton.upenn.edu/wp-content/uploads/2024/09/Kelly-WhartonJL.pdf). The slides confirm:
  - Thomson Reuters news on single-name stocks, with daily and monthly prediction.
  - Comparison of LLM embeddings with bag-of-words and Word2vec benchmarks, plus "polyglot" (multi-language) portfolios.
  - Claims of "strong out-of-sample success", "larger LLMs perform better", "fast and slow return prediction content in news text", and that the best strategy is an ensemble of many LLMs.

  UNVERIFIED: Sharpe ratios, the number of markets and languages, the sample period and costs. The numbers are in chart images or behind SSRN's block.
- **Anic, Barbon, Seiz & Zarattini (30 Oct 2025), "ChatGPT in Systematic Investing: Enhancing Risk-Adjusted Returns with LLMs"** [WP, arXiv 2510.26228]. [arXiv](https://arxiv.org/abs/2510.26228). Universe: S&P 500. ChatGPT judges whether recent firm news supports continuation for stocks entering a momentum portfolio, which affects selection and weights. The authors report higher Sharpe and Sortino ratios than long-only momentum, in-sample and after the pre-training cutoff, and say results are robust to costs. Numbers and sample dates are not in the abstract (UNVERIFIED). Horizon: daily or monthly, not intraday.
- **Wang (14 Nov 2026), "LLM Trading Agents Earn Beta, Not Alpha: A Look-Ahead-Free Benchmark"** [WP, arXiv 2611.19530]. [arXiv](https://arxiv.org/abs/2611.19530). Design: 91 runs of six models from four vendors over three US market regimes (rally, bear, crash), with headlines replayed by publication minute and each run checked for look-ahead.
  - No alpha was significant. Market and style exposure explain a median 78% of returns. Picks were no better than random stocks from the same sector.
  - Agents favoured the stocks with the most positive news but earned as much with headlines removed.
  - Runs of the same model differing only by random seed ended 5.2 points apart on average.
- **Dehkordi et al. (2 Nov 2026), "Thinking Fast, Trading Late"** [WP, arXiv 2611.03985]. [arXiv](https://arxiv.org/abs/2611.03985). Protocol: point-in-time inputs, masked company names, selection on validation data only, and an analysis plan frozen by hash. Results:
  - A model fine-tuned on 2024-2025 data had a daily information coefficient of 0.055 and 0.065 on two validation quarters, falling to 0.020 (t = 1.7) on the blinded January-July 2026 test.
  - Commercial models track the overnight move, not the move after the open.
  - No model distinguishes overreaction from underreaction.
  - No pre-registered strategy survived transaction costs and a deflated Sharpe ratio.
- **Glasserman & Lin (2023), "Assessing look-ahead bias in stock return predictions generated by GPT sentiment analysis"** [WP, arXiv 2309.17322; journal status not verified]. [arXiv](https://arxiv.org/abs/2309.17322). With GPT-3.5 in a Lopez-Lira & Tang-style long-short, anonymized headlines outperformed the originals in-sample. The authors call this a "distraction effect" (general knowledge about the firm biasing the reading) and find it larger than any look-ahead benefit, especially for large firms. Out of sample, look-ahead is not a concern but distraction remains.
- **Withdrawn, do not rely on:** Kargarzadeh et al., "Large Language Model-Driven Small-Capitalization Trading..." (arXiv 2608.12283). [arXiv](https://arxiv.org/abs/2608.12283). Russell 2000; reported a Sharpe of 2.33 at 100 bps for a 40-day holding period, but both versions are listed as withdrawn for "technical mistakes".

### Inferences
- **Speed:** the tradable LLM edge sits in the slower drift, not the reaction, so LLM latency of a few seconds does not matter for news scored before the open (the bots score at 09:00 ET). For headlines arriving during the session, the price moves within minutes (Q1), so no retail pipeline wins on speed.
- **Costs:** Lopez-Lira & Tang's drift dies at 20 bps round trip, and that is a diversified daily portfolio trading in auctions with no spread. A single-name intraday bot pays spread and slippage on market orders, so the cost hurdle is higher. Expect an LLM-sentiment direction signal, on its own, to be weak or negative net of costs for these bots.
- **Where an LLM helps:** it reads the economic direction and type of a headline about as well as a human (90%-level hit rates on the initial reaction). That is useful for **classification** (what kind of catalyst is this, which way does it point, is it fresh) feeding simple, literature-backed rules. It is not useful as a stand-alone return forecaster.
- **Decay:** the drift edge shrank by about 80% in Sharpe terms within 2.5 years. Any LLM-news edge measured on 2021-2023 data should be assumed smaller now.

### Gaps
- No peer-reviewed study tests an LLM news signal at **intraday, minute-level, single-stock** horizons with realistic spreads. The 2025-2026 working papers are daily, or test agents and benchmarks.
- LLM API latency and per-call cost were not measured in any study I verified.
- No independent replication of Lopez-Lira & Tang's drift results was found (only the follow-ups by Glasserman & Lin and Dehkordi et al.).

## 4. Practical design: catalyst filter, direction filter or risk/avoid filter, and the quality of retail news feeds

### Takeaway
The role best supported by evidence has three parts:
1. **Risk/avoid veto:** do not short into fresh, positive, quantified fundamental news; flag binary and halt-prone events.
2. **Catalyst filter:** require that the stock is actually "in play", measured by opening relative volume, with a fresh company-specific catalyst as a secondary check.
3. **Not a stand-alone direction or sizing signal.** The ORB break already observes the market's direction, and LLM sentiment mostly agrees with it.

The retail feed (Alpaca's news API, historically Benzinga-only) publishes no latency figures, had about 600-900 headlines per day in 2022, and has fields that may be empty. So "no headline" should be treated as "unknown", not as "no news".

### Cited Findings
- **Alpaca real-time news stream** [DOC]. [Docs](https://docs.alpaca.markets/us/docs/streaming-real-time-news).
  - Endpoint: `wss://stream.data.alpaca.markets/v1beta1/news`.
  - Fields: id, headline, summary, author, created_at, updated_at, content, url, symbols ("List of related or mentioned symbols") and source. summary, author and content "may be empty"; content may contain HTML.
  - Wildcard subscription `["*"]` is shown. No latency figures, ordering or delivery guarantees are stated.
  - The current sample message shows `"source": "fiscal.ai"` with a moomoo.com URL. That suggests sources beyond Benzinga, but the page does not say so.
- **Alpaca news API launch post (7 Feb 2022)** [DOC]. [Blog](https://alpaca.markets/blog/introducing-news-api-for-real-time-fiancial-news). It says:
  - "Currently, news data is only provided by Benzinga."
  - "real-time and historical news data dating back to 2015".
  - "600-900 real-time headlines per day" and "130-160 full-length articles".
  - Rate limits during the beta: 200 calls per minute on the Free plan and 10,000 on Unlimited.
  - "Alpaca is not affiliated with Benzinga".

  Volumes and plans may have changed since 2022.
- **Nasdaq news-pending halts** [DOC/regulatory]. Nasdaq Rule 5250(b)(1) and IM-5250-1 (mandatory since November 2009) require listed companies to notify Nasdaq MarketWatch at least 10 minutes before releasing certain material news between 7:00 a.m. and 8:00 p.m. ET, and before 6:50 a.m. ET for news released outside market hours. The purpose is to let MarketWatch consider a trading halt. Sources: [SEC release 34-61008](https://www.sec.gov/file/34-61008); [Akin Gump alert](https://www.akingump.com/en/insights/alerts/nasdaq-now-requires-notification-10-minutes-prior-to-releasing-material-information); [Nasdaq MarketWatch](https://nasdaqtrader.com/Trader.aspx?id=MarketWatch). Current rule text not re-checked; the sources are from 2009-2010.
- **Time stamps decide whether a news effect appears at all.** Delayed I/B/E/S stamps (median 1.3 hours late) turn a +1.83%/−2.10% 30-minute reaction into roughly zero ([Bradley et al. WP](https://www.scheller.gatech.edu/directory/research/finance/lee/pdf/jump2-1-12.pdf)).
- **Follow-up coverage is the majority.** About 55% of articles are follow-ups to an existing story, and they inflate apparent "anticipation". Articles after 16:00 New York time belong to the next trading day ([Kargarzadeh et al. 2026](https://arxiv.org/html/2608.14014v2)).
- **Machine-read news is priced within seconds.** Professional analytics coverage speeds the price reaction ([von Beschwitz, Keim & Massa 2020](https://ideas.repec.org/a/oup/rasset/v10y2020i1p122-178..html)). A retail pipeline (aggregator feed, then LLM, then a 5-minute polling bot) is structurally later.
- **Relative volume is the ORB-specific catalyst proxy with the strongest documented effect** (−0.02R versus +0.08R per trade below and above 100%, and 0.38R above 30x) ([Zarattini et al. 2024](https://www.alexandria.unisg.ch/server/api/core/bitstreams/3c2989c4-688d-4d78-8a71-f02690990d51/content)).
- **Lopez-Lira & Tang used only relevant headlines and dropped price-move headlines.** Only headlines with RavenPack relevance of 100 (the firm is the main subject) were used, and headlines that only describe a price move ("stock-gain"/"stock-loss") were excluded ([arXiv v6](https://arxiv.org/abs/2304.07619v6)).

### Inferences
- **Direction filter (trade only in the sentiment direction):** weak value-added for these bots. The ORB break direction already encodes the market's reading. LLM scores track the overnight gap, not the post-open path. A hard requirement would also remove the no-news reversal shorts (setup b in Q2), which have their own support.
- **Catalyst filter (trade only stocks with fresh news):**
  - News *presence* alone is a noisy filter. Coverage is incomplete, follow-ups dominate, and many items merely describe price moves.
  - Opening relative volume measures whether the catalyst matters to the market. Use relative volume as the primary filter and news as context.
- **Risk/avoid filter:** cheapest and best-supported role. A short into fresh positive fundamental news fights a documented drift. A stock that may be halted with news pending can gap through any stop.
- **Treat "no headline" as unknown.** Because summary and content may be empty and the feed is an aggregator, the LLM should score the headline and type. A missing headline should mean "unknown", and it should not trigger a veto or a boost.

### Gaps
- No published latency or coverage measurements were found for Benzinga-via-Alpaca, or for professional feeds (Dow Jones, Reuters, Bloomberg). Vendor latency claims were not retrieved (search budget). Measuring it yourself is the only reliable option (see Implications).
- The NYSE equivalent of the halt-notice rule and the current Limit Up-Limit Down pause details were not verified this session.

## 5. Risks of LLM news signals: hallucination, inconsistency, prompt overfitting, look-ahead and model drift

### Takeaway
The main risks are well documented:
- **Look-ahead and memorization:** these make LLM backtests on data from before the model's training cutoff close to meaningless. Masking company names does not fix it, because models re-identify the firms.
- **Unstable outputs:** they move with prompt formatting, random seed and silent model updates.
- **Weak accuracy on harder finance tasks:** LLMs fail many financial question-answering tasks.
- **Edge decay:** edges shrink as adoption grows.

The only reliable evaluation is forward, logged, version-pinned and pre-registered, which these bots can do in their existing log mode.

### Cited Findings
- **Lopez-Lira, Tang & Zhu (2025), "The Memorization Problem: Can We Trust LLMs' Economic Forecasts?"** [WP, arXiv 2504.14765, April 2025, revised December 2025; SSRN 5217505]. [arXiv](https://arxiv.org/abs/2504.14765v2). LLMs recall exact pre-cutoff values of economic and financial series, including indicators, headlines, stock returns and conference calls, and show no recall after the cutoff. Forecasting skill cannot be identified on data the model has seen, and small post-cutoff "robustness checks" cannot settle it. A follow-up paper summarizes this work as showing that masking and instruction-based mitigations fail [secondary, via search snippet].
- **Gao, Jiang & Yan, "Detecting Lookahead Bias in LLM Forecasts"** [WP, arXiv 2512.23847, December 2025, v2 June 2026]. [arXiv](https://arxiv.org/abs/2512.23847). A "Lookahead Propensity" test is positive throughout the in-sample period and roughly zero after the training cutoff. For news-headline return forecasts, predictive power is amplified where look-ahead propensity is high, and the effect disappears after the cutoff.
- **Dehkordi et al. (2026)** [WP]. [arXiv](https://arxiv.org/abs/2611.03985). Commercial models re-identify masked companies in 62-74% of cases, against a 28% baseline. Fine-tuned signals that validated on two quarters collapsed on a blinded test (IC 0.055 and 0.065, then 0.020).
- **Glasserman & Lin (2023)** [WP]. [arXiv](https://arxiv.org/abs/2309.17322). The "distraction effect": firm knowledge biases the reading of headline tone, most for large firms.
- **Wang (2026)** [WP]. [arXiv](https://arxiv.org/abs/2611.19530). Runs of the same model with different seeds ended 5.2 points apart on average. Models did follow explicit prompt rules reliably: a cash rule cut one GPT-based agent's stock allocation by 30.3 points in all six pairs. LLMs are therefore dependable at executing rules but not at finding alpha.
- **Sclar, Choi, Tsvetkov & Suhr (ICLR 2024), "Quantifying Language Models' Sensitivity to Spurious Features in Prompt Design"** [PEER conference]. [arXiv](https://arxiv.org/abs/2310.11324v2). Prompt-format changes alone shift accuracy by up to 76 points (LLaMA-2-13B, few-shot) and by about 10 points on average across more than 50 tasks. More examples, larger models or instruction tuning do not remove the sensitivity. The v1 preprint reported up to 56 points for GPT-3.5.
- **Chen, Zaharia & Zou (2023), "How Is ChatGPT's Behavior Changing over Time?"** [WP, arXiv 2307.09009]. [arXiv](https://arxiv.org/abs/2307.09009). Between the March and June 2023 GPT-4 snapshots, prime-number accuracy fell from 84% to 51% and instruction-following worsened, while some tasks improved. The numbers vary across paper versions.
- **Islam et al. (2023), "FinanceBench: A New Benchmark for Financial Question Answering"** [WP, arXiv 2311.11944]. [arXiv](https://arxiv.org/abs/2311.11944). The benchmark has 10,231 questions on public companies. In a review of 150 sampled cases (16 model configurations, 2,400 answers checked by hand), GPT-4-Turbo with retrieval "incorrectly answered or refused to answer 81% of questions". All models showed hallucinations.
- **Decay as adoption grows:** Sharpe fell from 6.54 to 1.22 between 2021Q4 and January-May 2024 ([Lopez-Lira & Tang v6](https://arxiv.org/abs/2304.07619v6)). That paper also cites Sarkar & Vafa (2024) on look-ahead bias in pretrained models (not separately verified).
- **Non-time-ordered evaluation:** Kirtac & Germano used a random 20% test split ([arXiv](https://arxiv.org/html/2412.19245v1)), which allows leakage across time.

### Inferences
- A backtest of the bots' news gate on past Alpaca news is uninformative for any period before the scoring model's training cutoff. It is also risky after the cutoff if the window is short. The bots' existing `ORB_NEWS_GATE=log` mode, which prints "would veto" and trades anyway, is the right instrument: a forward, look-ahead-free shadow test.
- Small integer outputs (−2..+2), a frozen prompt, a pinned model ID and deterministic settings reduce, but do not remove, variation from prompt format, seed and model version. Without logging the model ID and prompt version, an unannounced model change would show up as an unexplained shift in veto rates.
- Asking for **classification** plays to what LLMs do reliably: event type, whether the news is company-specific, whether it is fresh, and the sign of quantified surprises. Open-ended return forecasting does not.

### Gaps
**Lead verification status** (leads named in the assignment):

| Lead | Status |
|---|---|
| Busse & Green (2002) | Confirmed (journal, CNBC data, 322 stocks, 15-minute negative-news window, 15-second profits); "within one minute" not confirmed |
| Jiang, Li & Wang (2021, JFE) | Confirmed from the abstract; numbers not |
| Boudoukh, Feldman, Kogan & Richardson (2019, RFS) | Confirmed at abstract level (49.6% vs 12.4% from a summary) |
| Tetlock (2007, JF) and Tetlock (2010, RFS) | Confirmed |
| Chan (2003, JFE) | Confirmed; sample years not |
| Lopez-Lira & Tang (2023) | Confirmed with full text (v6, 2025) |
| Glasserman & Lin (2023) | Confirmed on arXiv; journal not verified |
| Kirtac & Germano (2024, FRL) | Confirmed with details |
| Chen, Kelly & Xiu | Title, authors, data and claims confirmed via slides and listing; numbers not |
| "2024-2026 intraday or real-time LLM news trading" | Only daily or agent-benchmark working papers found (2025-2026); none is a minute-level single-stock study with realistic costs |

Not verified: Sarkar & Vafa (2024); Tetlock (2011) on stale news; Martineau (2022) on decay of post-earnings drift.

## Implications for the ORB bots

What the bots do now (from `bot_strategies.md`, "Strategy at a glance" and §8, News context):
- **Direction:** all three bots trade **short only** (`ORB_LONGS=false`).
- **Scanner:** runs at 09:00 ET on Alpaca most-actives and movers (gainers and losers). Filters: price $5-500, reference-session volume of at least 1M, range of at least 3%, prior move of at most 15%. Picks up to 6 names: the top 3 by range plus the top 3 by absolute move.
- **Opening range and entry:** 15-minute range from IEX 5-minute bars. Short entry when a 5-minute close is below the range low, between 09:45 and 11:30. Shorts are blocked by the SPY-VWAP gate.
- **Exits:** bot b uses a trailing stop; bot c a bracket with a 1.25R target capped at 2×ATR; bot f a bracket with a 5R target.
- **News module:** Alpaca/Benzinga headlines from the last 24 hours, maximum 15. A Claude Haiku call (`NEWS_MODEL`, max_tokens 100) returns a net company catalyst score from −2 to +2. It **fails open to 0**. It is used **only as an entry veto**, which defaults to `log` mode. In `veto` mode it blocks a short only when the score is +2. It never sets direction or size. The day-level news regime (`ORB_NEWS_REGIME`) has been off since 11-23. Whether the gate ran live is still marked TODO in that file.

So the module already sits in the risk/avoid role, which is the role the evidence supports best. The changes below sharpen it and add the "in play" catalyst check. Apply every change identically to bot b, bot c and bot f, per the repo's clone rule. Expected effects are given as direction plus any magnitude found in the literature; none of these numbers has been measured on these bots.

**Guardrails: things not to do (strong evidence against)**
- **G1. Do not use the LLM score to set direction, scale size, or gate the whole day.**
  - Evidence: LLM drift edges are small, cost-fragile and decaying (Lopez-Lira & Tang: Sharpe 6.54 → 1.22; unprofitable at 20 bps). Strict 2026 tests find no alpha after costs (Dehkordi et al.; Wang). Market-level media tone is noise that reverses (Tetlock 2007).
  - Effect: protects expectancy by not adding an overfit-prone signal; keeping `ORB_NEWS_REGIME` off is consistent with this.
  - Trade-off: none beyond giving up an attractive-sounding feature.
- **G2. Do not backtest the gate on historical Alpaca news scored by a current model.** Memorization and look-ahead make the result uninformative (Lopez-Lira, Tang & Zhu; Gao, Jiang & Yan; masked firms re-identified 62-74% of the time). Evaluate forward only.

**Changes, ranked by strength of evidence**

1. **Turn the score into a catalyst classification and activate a counter-catalyst veto for shorts, after a forward shadow test.**
   - **Change:**
     - Extend the prompt to return: event type (earnings, guidance, analyst action, M&A, FDA/regulatory, financing/offering, legal, leadership, product, macro or sector, price-move-only, none); whether the news is company-specific; whether it is a first report or a follow-up; and the direction of any quantified surprise.
     - Veto a short when fresh (released after the prior session's 16:00 ET close), company-specific, **quantified** news points up: earnings beat, guidance raise or upgrade. Do not require a score of +2; a +1 on this kind of news also counts.
     - Keep `log` mode until the test below passes.
   - **Evidence (strongest available, several peer-reviewed papers, mostly daily horizons):**
     - News-confirmed moves continue (Chan 2003; Savor 2012; Jiang, Li & Wang 2021).
     - Earnings, guidance and analyst news keep drifting (+0.22%, +0.13% and +0.10% adjusted over days 6-20; Kargarzadeh et al. 2026).
     - Upgrades move +1.83% within 30 minutes (Bradley et al.).
   - **Expected effect:**
     - Win rate: up, because the removed shorts are the ones fighting a drift and most likely to squeeze.
     - Average loss: down, with fewer full stop-outs at the range high or trail.
     - Expectancy: up, if the vetoed group's mean R is below the rest.

     The size of the effect for these bots is unknown.
   - **Trade-offs:**
     - Fewer trades.
     - LLM misclassification can veto good shorts.
     - The evidence is daily, and an ORB short that triggers has already shown intraday weakness against the news.
     - The fail-open design means API outages silently switch the veto off.
   - **Test:**
     - Log every candidate's classification fields and the realized R of all entries, both "would veto" and normal.
     - Pre-register the rule, for example: switch to `veto` only if would-veto trades have a mean R below 0 and below the rest, with a bootstrap confidence interval that excludes 0.
     - Pool the three bots.
     - Power, by my own normal-approximation arithmetic: detecting a 10-point win-rate gap (45% vs 55%) at 80% power needs about 390 trades per group. Judge on R-expectancy and confidence intervals, not on 20-30 trades.

2. **Add a same-day "in play" check: opening-range relative volume, computed at 09:45.**
   - **Change:** In `stockbot.js` at 09:45, compute the volume of the first 15 minutes divided by the average for the same window over the prior 14 sessions. Log it for every candidate. Then test requiring at least 1.0x and ranking by it. Use the presence of a fresh company-specific catalyst only as a tie-breaker or an explanation.
   - **Why:** today's scanner ranks on reference-session movers at 09:00 and cannot see whether today's open is unusually active.
   - **Evidence:** a single working paper, but ORB-specific: Zarattini et al. 2024 (average PnL −0.02R below 1x relative volume, +0.08R above 1x, 0.38R above 30x; hit ratio 41.4% → 48.4%; Sharpe 0.48 → 2.81). It is consistent with peer-reviewed news-jump links (Jeon et al. 2022; Boudoukh et al. 2019).
   - **Expected effect:**
     - Win rate: modestly up (the paper's portfolio hit ratio rose about 7 points).
     - Average loss in R: about unchanged, since it is set by the stop. Fewer trades with no follow-through.
     - Expectancy: up. This is the largest documented ORB improvement.

     It probably helps the larger-target designs (bot f's 5R, bot b's trail) most, because the paper's edge came from letting winners run. That is an inference.
   - **Trade-offs:**
     - The paper used a 5-minute range, long and short, the top 20 names and 2016-2023 data, in-sample only, and the edge was net-zero in a replication on other instruments.
     - The bots use IEX-only bars, which see only part of total volume (inference). Check that IEX relative volume tracks consolidated relative volume before trusting thresholds.
     - Fewer candidates, from an already small list of 6 or fewer.
   - **Test:** log relative volume for all candidates for several weeks, then compare mean R by bucket (<1x, 1-3x, >3x) before gating anything.

3. **Rank shorts with fresh negative fundamental news first ("continuation shorts"). Do not make news a requirement.**
   - **Evidence (moderate):**
     - The short leg of Lopez-Lira & Tang earns 26 bps per day open-to-close after overnight news, against 8 bps for the long leg. This is the ORB window, but it is a portfolio average and decaying.
     - Strong drift after bad news (Chan 2003).
     - Negative news is absorbed more slowly (Busse & Green).
   - **Expected effect:** small win-rate gain; average loss about unchanged; expectancy slightly up. The edge is small next to single-name costs and shrinking.
   - **Trade-offs:** a hard "news required" rule would also drop no-news reversal shorts (change 4) and cut trade count.
   - **Test:** compare R for shorts tagged with fresh negative quantified news against the rest, using the log data from change 1.

4. **Keep, and test as a distinct class, shorts of gainers without fundamental news (attention or sympathy moves).**
   - **Evidence (moderate, older samples):**
     - Large moves without news reverse (Chan 2003; Savor 2012).
     - High-attention stocks open high and fall −13 bp intraday on average (Berkman et al. 2012, 1996-2008).
     - Soft news (product, leadership, macro) reverses (Kargarzadeh et al. 2026).
   - **Expected effect:** supports win rate on gap-up fades. The average per-day effects are small, so the benefit comes mainly from avoiding wrong-way shorts in change 1.
   - **Trade-offs:** risk of misclassifying real catalysts as "no news", given incomplete retail coverage. Require high relative volume (change 2) to cut the risk of shorting a stock that is still being bid up.

5. **Add an event-risk avoid list: no new shorts, and optionally flatten, around halt-prone or binary events.**
   - **What it covers:** pending FDA decisions, scheduled intraday company events, active M&A targets and same-day offerings. Also any symbol that was halted with news pending earlier that day.
   - **Evidence (regulatory document plus indirect evidence):**
     - Nasdaq requires 10 minutes' notice of material news so it can halt (IM-5250-1). Stops cannot execute during a halt, which is an inference.
     - News published during the session lands on days moving 1.18x the stock's normal absolute move (Kargarzadeh et al.).
     - M&A and financing news show no significant post-news drift (same paper), so these stocks offer little continuation and pinning or gap risk.
     - FDA evidence was not verified.
   - **Expected effect:** win rate about unchanged; **average and maximum loss down**, by cutting gap-through-stop tail losses; expectancy slightly up.
   - **Trade-offs:** needs event data the Alpaca news feed does not carry, such as an FDA calendar and a halt feed. Some good trades are skipped.

6. **Fix news hygiene in `newsContext.js`** (best-practice evidence; improves the quality of every change above):
   - Define "fresh" as `created_at` after the prior session's 16:00 ET close, and log `created_at`, `updated_at` and the receipt time. Time stamps can be hours late (Bradley et al.), and post-close items belong to the next day (Kargarzadeh et al.).
   - Drop headlines that only describe a price move ("shares are trading higher…") and multi-ticker roundups. This matches Lopez-Lira & Tang's relevance-100 filter and exclusion of price-move headlines.
   - Flag follow-ups versus first reports. About 55% of articles are follow-ups.
   - Treat "no headlines" as unknown: no veto and no boost. The retail feed had 600-900 headlines per day in 2022, and fields may be empty.
   - Pin the model ID, freeze and version the prompt, use deterministic settings, and log the raw model output, model ID and prompt hash. This guards against prompt sensitivity of up to 76 points (Sclar et al.), version drift (GPT-4 prime accuracy 84% → 51%), and seed spread of 5.2 points (Wang).
   - Count fail-open events (missing key, API error or parse failure, all of which become score 0) per day. Otherwise outages are invisible.
   - Expected effect: no direct win-rate change. It prevents silent degradation and makes changes 1-5 measurable.
   - Trade-off: a little more code and logging.

7. **Experimental, weakest evidence: an intraday headline monitor for open positions.**
   - **Change:** subscribe to the WebSocket news stream for held symbols, and on a fresh, company-specific, strongly positive quantified headline (for example an upgrade or guidance raise), tighten the stop or flatten the short.
   - **Evidence:** moves after analyst news take 15-30 minutes (+1.83% within 30 minutes; Bradley et al.), and there is drift afterwards (Jiang, Li & Wang). But retail feed latency is unmeasured (Alpaca publishes none), and professional machine-read flow reacts within seconds (von Beschwitz et al.).
   - **Expected effect:** possibly a lower average loss on the few trades hit by intraday news; win rate about unchanged. Benefit unproven.
   - **Trade-offs:** complexity; false exits on misread headlines.
   - **Test first:** measure the feed's lag yourself, as the gap between the article's `created_at` and the bot's receipt time, and the size of the price move before receipt, before acting on any headline.

**Summary table**

| Rank | Change | Evidence strength | Win rate | Average loss | Expectancy | Main trade-off |
|---|---|---|---|---|---|---|
| G1/G2 | No LLM-driven direction, size or day regime; no pre-cutoff backtests | Strong (multiple, incl. 2026 look-ahead-free tests) | ~0 | ~0 | Protects | Gives up an attractive-looking feature |
| 1 | Counter-catalyst veto for shorts (quantified positive fresh news), after shadow test | Strong (several peer-reviewed papers; daily horizons) | Up | Down | Up if vetoed mean R < 0 | Fewer trades; misclassification; fail-open outages |
| 2 | Opening relative-volume "in play" filter at 09:45 | Moderate (one ORB-specific working paper, large effect) | Modestly up (paper: +7 pts) | ~0 in R | Up (paper: −0.02R → +0.08R per trade) | Fewer names; IEX-only volume; in-sample result |
| 3 | Rank negative-fundamental-news shorts first | Moderate (decaying) | Slightly up | ~0 | Slightly up | Small, shrinking edge |
| 4 | Keep no-news gainer fades as a tested class | Moderate (older samples) | Up on that class | ~0 | Small up | Coverage gaps cause misclassification |
| 5 | Event-risk avoid list (halts, binary, M&A, offerings) | Regulatory document plus indirect | ~0 | Down (tails) | Slightly up | Needs extra data; skips trades |
| 6 | News hygiene, version pinning, logging, freshness rule | Strong on failure modes | Indirect | Indirect | Makes 1-5 measurable | Small engineering cost |
| 7 | Intraday headline monitor for open shorts | Weak | ~0 | Possibly down | Unproven | Latency unmeasured; false exits |
