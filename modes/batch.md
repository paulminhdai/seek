# Mode: batch — Bulk-process many offers

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek batch <input.tsv>` (or with no args → fall back to `batch/batch-input.tsv`), evaluate many offers in parallel using sub-agents.

This is the highest-throughput mode. Use it when the user has dozens of pending URLs (e.g., after a big `/seek scan` run).

## Architecture

```
Conductor (this main session)
  │
  ├─ Reads batch/batch-input.tsv (one URL per row)
  ├─ Reads batch/batch-state.tsv (already-processed, skipped)
  │
  ├─ Spawns Task(subagent_type=generalPurpose, run_in_background=true) per URL
  │     - Each sub-agent reads the JD, runs A–F, writes the report,
  │       generates the PDF (if score ≥ 3.0), writes the TSV row.
  │     - Each sub-agent has its own context — won't pollute the conductor.
  │
  └─ When all sub-agents complete:
       - Run `npm run merge`
       - Run `npm run verify`
       - Print a clean summary table
```

## Files

```
batch/
  batch-input.tsv             # The URLs to process (input)
  batch-state.tsv             # Auto-generated progress (gitignored)
  tracker-additions/          # One .tsv per evaluation (gitignored)
  logs/                       # One .log per evaluation (gitignored)
```

## `batch-input.tsv` format

One URL per line, optional second column with a hint:

```
https://jobs.example.com/posting/123
https://boards.greenhouse.io/anthropic/jobs/456	Anthropic | Forward Deployed Engineer
local:jds/manual-paste-1.md	Notion | Senior Backend Engineer
```

If the second column exists, use it as a hint for company/role disambiguation.

## `batch-state.tsv` format

Auto-generated. One line per processed URL:

```
id	url	status	started_at	completed_at	report_num	score	error	retries
1	https://...	completed	2026-05-08T10:00	2026-05-08T10:03	245	4.2	-	0
2	https://...	failed	2026-05-08T10:00	2026-05-08T10:01	-	-	JD inaccessible	1
3	https://...	pending	-	-	-	-	-	0
```

## Workflow

1. Read `batch-input.tsv` → list of URLs.
2. Read `batch-state.tsv` → skip already `completed`.
3. Calculate the **starting `REPORT_NUM`** by looking at `reports/` (max + 1) → assign each pending URL a unique number up-front.
4. For each pending URL, spawn a sub-agent with `Task(subagent_type=generalPurpose, run_in_background=true)`. The sub-agent prompt should include:
   - The full content of `modes/auto-pipeline.md`.
   - The full content of `modes/_shared.md`.
   - The full content of `AGENTS.md`.
   - The specific URL.
   - The pre-assigned `REPORT_NUM`.
   - The path `batch/tracker-additions/{REPORT_NUM}-{slug}.tsv` to write to.
   - The path `batch/logs/{REPORT_NUM}-{slug}.log` to log to.
   - **Constraint**: do NOT use Playwright (sub-agents collide). Use WebFetch or WebSearch instead — accept worse extraction in exchange for parallelism.
5. As each sub-agent completes, update `batch-state.tsv`.
6. When **all** sub-agents complete:
   - Run `npm run merge` → moves all TSVs into `data/applications.md`.
   - Run `npm run verify` → health check.
   - Print the summary.

## Resumability

- If the conductor dies → re-running picks up where it left off (skips `completed`).
- If a sub-agent fails → marked `failed` in state. Re-run with `--retry-failed` (semantic, not a real flag — pass it as text in the user's message).
- Each sub-agent is independent: failure on URL #47 doesn't affect anything else.

## Concurrency limits

- Default: spawn up to **5 parallel sub-agents** at a time. More than that and you'll hit rate limits or context budget issues.
- For 50 URLs → 10 batches of 5.
- For 200+ URLs → tell the user this will take 30+ minutes and ask whether to proceed.

## Per-sub-agent constraints (REPEAT in the prompt)

Every sub-agent prompt MUST include:

> **Sub-agent constraints (read carefully):**
> 1. You have full context of `seek` from the attached `AGENTS.md`, `modes/_shared.md`, and `modes/auto-pipeline.md`.
> 2. **Do NOT use Playwright.** It collides across sub-agents. Use WebFetch + WebSearch only.
> 3. **Do NOT edit `data/applications.md`.** Write your TSV row to `batch/tracker-additions/{REPORT_NUM}-{slug}.tsv` and stop.
> 4. **Do NOT edit `data/pipeline.md` or `data/scan-history.tsv`.** The conductor handles those.
> 5. Mark the JD verification status as `unconfirmed (batch mode)` in your report header — the user verifies manually later.
> 6. Generate a PDF only if score ≥ 3.0. Otherwise leave PDF: N.
> 7. Write a brief progress log to `batch/logs/{REPORT_NUM}-{slug}.log`.

## Output summary (after all complete)

```
Batch run — {YYYY-MM-DD}
━━━━━━━━━━━━━━━━━━━━━━━━━━━
URLs in input:        47
Already completed:     6
Pending at start:     41
Processed:            38
Failed:                3 (see batch-state.tsv → status=failed)

Score distribution:
  4.5+:  4 offers (highly recommend applying)
  4.0-4.4:  9 offers (worth applying)
  3.0-3.9:  18 offers (borderline — your call)
  < 3.0:    7 offers (recommend skipping)

Top 5:
  4.7 — #245 — Anthropic — Forward Deployed Engineer
  4.6 — #246 — Stripe — Senior Backend Engineer
  4.5 — #247 — Vercel — Platform Engineer
  4.5 — #248 — Cloudflare — SRE
  4.4 — #249 — Notion — Backend Engineer

Failed (re-run with: /seek batch --retry-failed):
  - #250 — https://workday-thing/... → JD behind login
  - #251 — https://lever-old/... → 404
  - #252 — https://...

Tracker updated. Run /seek tracker to review.
```
