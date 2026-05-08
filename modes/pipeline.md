# Mode: pipeline — Inbox of URLs (second brain)

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek pipeline`, process every URL queued in `data/pipeline.md` under `## Pending` by running the auto-pipeline on each.

## Workflow

1. Run `npm run sync-check` (Bash). Surface warnings, then continue.
2. Read `data/pipeline.md` → collect items under `## Pending` matching `- [ ] …`.
3. For each pending item:
   a. Calculate the next sequential `REPORT_NUM` by listing `reports/` and taking `max + 1`.
   b. Extract the JD using the priority order from `modes/auto-pipeline.md` Step 0.
   c. If unreachable, mark the line as `- [!] {url} — Error: {reason}` and continue.
   d. Run the **full auto-pipeline** (`modes/auto-pipeline.md`) for this URL.
   e. Move the line from `## Pending` to `## Processed` with: `- [x] #{NNN} | {url} | {Company} | {Role} | {X.X}/5 | PDF {Y/N}`.
4. If 3+ pending URLs: spawn sub-agents in parallel using the Task tool (`subagent_type=generalPurpose`, `run_in_background=true`). One sub-agent per URL. **Do not** parallelize Playwright across sub-agents — serialize JD extraction within each sub-agent.
5. After all are done, run `npm run merge` then `npm run verify` and show the summary.

## `data/pipeline.md` format

```markdown
# Pipeline (Inbox)

## Pending
- [ ] https://jobs.example.com/posting/123
- [ ] https://boards.greenhouse.io/company/jobs/456 | Company Inc | Senior PM
- [!] https://private.url/job — Error: login required

## Processed
- [x] #143 | https://jobs.example.com/posting/789 | Acme Corp | AI PM | 4.2/5 | PDF Y
- [x] #144 | https://boards.greenhouse.io/xyz/jobs/012 | BigCo | Junior SA | 2.1/5 | PDF N
```

## URL extraction priority (recap)

1. **Playwright** — `browser_navigate` + `browser_snapshot`. Works for SPAs.
2. **WebFetch** — static HTML.
3. **WebSearch** — last resort, find the JD on a secondary indexer.

## Special cases

- **LinkedIn** often requires login → mark as `- [!]` and ask the user to paste the JD text.
- **PDF URLs** → use the `Read` tool directly.
- **`local:` prefix** → read the file. Example: `local:jds/linkedin-pm-ai.md` → `Read('jds/linkedin-pm-ai.md')`.

## Numbering

Reports are numbered sequentially. To get the next number:
1. List files in `reports/` matching `(\d+)-.*\.md`.
2. Take the max number found.
3. Next number = `max + 1` (3-digit zero-padded).

If two sub-agents both try to write report #245 simultaneously, the second one will collide. Defensive approach: assign numbers up-front in the conductor, pass each sub-agent its specific `REPORT_NUM`.

## Output summary

```
Pipeline run — {YYYY-MM-DD}
━━━━━━━━━━━━━━━━━━━━━━━━━━━
Pending at start:  12
Processed:         11
Failed (kept in [!]):  1

| #   | Company    | Role                       | Score | PDF | Verdict          |
|-----|------------|----------------------------|-------|-----|------------------|
| 145 | Anthropic  | Forward Deployed Engineer  | 4.6   | Y   | Strong fit       |
| 146 | Stripe     | Senior Backend Engineer    | 4.4   | Y   | Apply            |
| 147 | Globex     | Platform Engineer          | 3.2   | N   | Pass             |
| ... | ...        | ...                        | ...   | ... | ...              |

Tracker updated. Run /seek tracker to see status counts.
```
