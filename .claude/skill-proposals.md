# Skill proposals (new entries are pending user approval until marked APPLIED)

## [APPLIED 2026-12-02 with user approval] 2026-11-30 — from the post-migration performance analysis

Status: applied to SKILL.md on 2026-12-02 at the user's request ("Yes on skill proposal"), after a fact-check against the current code: the cycle-header wording now follows stockbot.js (`[date hh:mm ET] TAG market OPEN|closed | shorts= trailing= regime= newsRegime= cfg=`); `FLATTEN = 950` is described as history next to the broker-clock flatten (`flattenAt`); the analysis bullet points to `/api/perf` (fill truth) and `/api/state` (live equity/orders); the stock-trades.csv bullet was reworded to what the code does (unpriced exits: empty Price, `-unpriced` reason); no stockbot.js line numbers. Pre-edit copy: `/home/admin/trading/bot-backup-2026-12-01-pre-orb-repairs/SKILL.md.before-2026-12-02b`. The diff below is the ORIGINAL proposal, kept for the record; SKILL.md holds the corrected wording.

Reasoning: analysis tasks repeatedly needed each bot's runtime flags and broker truth without reading `.env` or calling the broker; workers rediscovered how each time (several ran out of turns doing it), and the skill's "only `.env` differs" understated that B's flags were changed on 11-23 with no record. Also, the hardcoded 15:50 flatten stranded positions over a half-day weekend, so "all market times are ET" is not enough — session end is not fixed.

```diff
--- a/.claude/skills/trading-bot-conventions/SKILL.md
+++ b/.claude/skills/trading-bot-conventions/SKILL.md
@@ -20,6 +20,12 @@
 - Any change to one goes to all three folders. Afterwards prove it with `cmp`.
   Behaviour differences belong in `.env` flags, never in forked code.
+- Runtime flags are NOT fixed per bot — they live in `.env` and have changed
+  without a README update (B: `ORB_LONGS` and `ORB_NEWS_REGIME` off since
+  2026-11-23 14:40 ET). To learn what a bot actually ran with, read its
+  `stockbot.log` cycle header instead of `.env`: the tag is L/S/T
+  (longs/shorts/trailing, stockbot.js `TAG`), followed by
+  `shorts= trailing= regime= newsRegime=`.
 
 ## Safety
@@ -38,6 +44,10 @@
 - All market times are **America/New_York** (ET). The Pi's clock is UTC.
+- The session end is NOT always 16:00: early-close days (e.g. the day after
+  Thanksgiving, 13:00 ET) exist. Do not add new hardcoded session-end times;
+  prefer Alpaca `/v2/clock` `next_close` / `/v2/calendar`. (`FLATTEN = 950` in
+  stockbot.js stranded C/F positions over the 2026-11-27 weekend.)
 - Files may carry a UTF-8 BOM and odd characters in comments. Do not rewrite
   whole files to "fix" encoding; make small targeted edits or append.
@@ -50,3 +60,12 @@
 - Runtime state (`stock-state*.json`, `*.log`, `.bar-cache/`, `.news-cache/`,
   `regime.json`) is generated. Do not edit or commit it.
+
+## Analysing performance
+- Broker truth without touching `.env`: if the dashboard is running,
+  `curl -s http://localhost:4000/api/state` (read-only) gives equity history and
+  recent orders/fills per bot. It only lists orders since 00:00 ET today.
+- `stock-trades.csv` misses exits for stranded/sweep closes and some
+  "already closed" flattens; reconcile against broker equity, label figures
+  [broker] / [log] / [implied].
+- `.bar-cache/` snapshots overlap and often stop mid-morning; dedupe by
+  timestamp and state the cutoff.
```

## [APPLIED 2026-12-01 with user approval] 2026-12-01 — from implementing the ORB loss-control repairs (ranks 1–5)

Status: applied to SKILL.md on 2026-12-01 at the user's request; verifier confirmed the added lines match this diff exactly. Pre-edit copy: `/home/admin/trading/bot-backup-2026-12-01-pre-orb-repairs/SKILL.md.before`. Kept here for the record. Note the 11-30 proposal above was written against the older SKILL.md; its line numbers are now shifted (content still applies cleanly by context).

Reasoning: the "log-only first" rule was ambiguous for pure protection (GTC exit legs, an OTO stop at entry, per-symbol flatten, atomic state) — there is nothing to "log" there, and delaying it keeps positions naked — so the skill should say that protection/plumbing ships on while anything that skips or resizes trades ships log-only; it also did not mention the CRLF line endings of `stockbot.js`/`README.md`, the existing `.env.example` drift that broke `ORB_LAST_ENTRY`, or the new runtime outputs (`stock-signals.jsonl`, `stock-state.json.prev`, `-sip` bar-cache files).

```diff
--- a/.claude/skills/trading-bot-conventions/SKILL.md
+++ b/.claude/skills/trading-bot-conventions/SKILL.md
@@ -30,5 +30,12 @@
 - New risk-affecting behaviour ships in **log-only** mode first (print what it
   would do, trade anyway) and gets switched on only after the logs look right.
+  This applies to anything that SKIPS, RESIZES or REDIRECTS a trade (filters,
+  guards, budgets, level sources): give it an `off|log|enforce` knob defaulting
+  to `log`. Pure protection and plumbing (GTC exit legs, stops attached at
+  entry, per-symbol cancel-then-close, atomic state writes, parse fixes) ships
+  ON, behind a knob that can restore the old behaviour where one makes sense.
 - Fail **open** for optional enrichment (news, extras): an error must degrade to
   the old behaviour, never kill a trading cycle. Fail **closed** for anything
   that sizes or risks money when its input is unknown.
+- Check `.env.example` values against how the code parses them: before
+  2026-12-01 `ORB_LAST_ENTRY=15:30` parsed as 15 (00:15) and never entered.
@@ -46,6 +53,12 @@
 - There is no test suite. The check is `node --check <file>` on every touched
   `.js` file, plus `cmp` across the three clones for shared files.
+- `stockbot.js` and the top-level `README.md` use CRLF line endings; preserve
+  them (check `grep -c $'\r$' f` equals `wc -l < f`). Pure helper logic can be
+  tested by copying it into a standalone `node -e` — never by importing a bot
+  file, which runs `main()`.
 - Never run `stockbot.js`, `scan.js`, `flatten.js` or `regime.js` to "test":
   they call the broker.
 - Runtime state (`stock-state*.json`, `*.log`, `.bar-cache/`, `.news-cache/`,
-  `regime.json`) is generated. Do not edit or commit it.
+  `regime.json`, `stock-signals.jsonl`, `stock-state.json.prev`) is generated.
+  Do not edit or commit it.
```

## [APPLIED 2026-12-02 with user approval] 2026-12-02 — from the dashboard P&L-surface work and the Bot N switch-over

Status: applied to SKILL.md on 2026-12-02 at the user's request ("Add the skill"). Pre-edit copy: `/home/admin/trading/bot-backup-2026-12-01-pre-orb-repairs/SKILL.md.before-2026-12-02`. A verifier found "TRACKED by git" unprovable (no git repo on the Pi), so the applied bullet says "NOT ignored by git … when it is added"; the diff below carries the corrected wording.

Reasoning: (1) the dashboard reads `public/*` from disk on every request but loads `server.js` only at service start, so editing the page before restarting broke the live dashboard with `/api/perf` 404s; the skill should say so. (2) Real Alpaca keys were pasted into `bot n/.env.example`, which the repo's `.gitignore` deliberately does not ignore (`!.env.example`); the skill says never write keys into files but not that `.env.example` is the likely place it happens. (3) Fill-based reconciliation only matched broker equity once the initial $100k funding journal (JNLC) was treated as capital, a rule future analyses will need again. (4) Bot N (`bot n/`) is now live and shares `alpaca.js`/`notify.js`/`flatten.js` with the ORB clones, which the layout section does not mention.

```diff
--- a/.claude/skills/trading-bot-conventions/SKILL.md
+++ b/.claude/skills/trading-bot-conventions/SKILL.md
@@ -6,6 +6,10 @@
 - `bot b/`, `bot c/`, `bot f/` are **runtime clones of one codebase**. Only `.env`
   (and a few behaviour flags in it) differ between them.
+- `bot n/` (noise band on QQQ, live since 2026-12-02 on its own paper account) is
+  a different bot, but its `alpaca.js`, `notify.js` and `flatten.js` must stay
+  byte-identical to the ORB clones' (`cmp`). Bot F is retired since 2026-12-02:
+  `pi-cron.sh` skips F automatically whenever `bot n/.env` has keys.
 - `regime.js` (repo root) writes `regime.json`, the day's direction call, which
   the bots read via `regime-gate.js`.
@@ -28,6 +32,9 @@
 - Never read, edit, print or copy `.env` files (live keys). `.env.example` is
   fine. Never write a real key or secret into any file.
+- `.env.example` is NOT ignored by git (`!.env.example` in `.gitignore`): keys
+  pasted there get committed when it is added. Key lines in it stay empty
+  (`APCA_API_KEY_ID=`); new keys go only into `.env`, created with `chmod 600`.
@@ -60,3 +67,14 @@
+
+## Dashboard (`dashboard/`)
+- `trading-dashboard.service` serves `public/*` (index.html, surface.js) from
+  disk on every request but loads `server.js` only at start: a page change that
+  needs a new server route breaks the live page until the service restarts.
+  Ship server.js first (restart, with the user's OK), or test on a temp port
+  (`HOST=127.0.0.1 PORT=4100 node server.js`) before touching `public/`.
+- Broker truth: Alpaca `/v2/account/activities` fills, paired by
+  `dashboard/fills.js` (`node dashboard/fills.selftest.js`). Deposits/journals
+  (JNLC, CSD, …) are capital, not P&L; with that, B/C/E/F reconciled to $0.00 on
+  2026-12-02. Bot E and Bot F share one account, split at 2026-11-23 by
+  position open date.
```
