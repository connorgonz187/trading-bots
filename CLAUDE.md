# Trading bots

See `README.md` for the layout and `.claude/skills/trading-bot-conventions/` for
the rules (clones must stay identical, paper only, never touch `.env`).

## Multi-agent workflow (lead / worker / verifier)

Start it with `claude --agent lead` from this folder. Agents live in
`.claude/agents/`.

**Use it for** multi-file or multi-step work: a change that must land in
`bot b`, `bot c` and `bot f`; a feature touching scan.js + stockbot.js + docs; an
audit that needs several independent checks; anything you can split into 3+
small, separately checkable tasks.

**Don't use it for** small fixes: one or two files, a typo, a one-line config
change, a question, a quick read of a log. A single session is cheaper there,
because every agent pays its own startup and context cost.

Rules: the lead delegates and merges but does not edit files on big tasks. Each
worker result is checked by the verifier; on FAIL the lead retries at most twice,
then asks the user. Skills are never edited without approval: the lead proposes
changes as a diff in `.claude/skill-proposals.md`.
