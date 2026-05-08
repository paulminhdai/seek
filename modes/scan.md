# Mode: scan — Portal scanner (offer discovery)

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek scan`, scan configured portals for new offers, filter by relevance, dedup against history + tracker + pipeline, and append the new ones to `data/pipeline.md` for later evaluation.

## Recommended execution

For larger scans (10+ companies), spawn this as a sub-agent so it doesn't bloat the main session context:

```
Task(
  subagent_type="generalPurpose",
  prompt="<contents of this file + portals.yml + dedup sources>",
  run_in_background=true
)
```

For smaller scans (< 10 companies) just do it inline.

## Configuration: `portals.yml`

The scanner reads `portals.yml` at the project root. It contains:

- `title_filter`: positive / negative / seniority_boost keywords for filtering titles.
- `tracked_companies`: explicit list of companies with `careers_url` for direct navigation (most reliable).
- `search_queries`: WebSearch queries with `site:` filters per portal (broad discovery).

If `portals.yml` doesn't exist, fall back to `templates/portals.example.yml` and tell the user to copy + customize.

## Discovery strategy (3 levels, additive)

### Level 1 — Playwright direct (PRIMARY, most reliable)

For each company in `tracked_companies` with `enabled: true` and a `careers_url`:

1. `browser_navigate` to `careers_url`.
2. `browser_snapshot` to read every visible job listing.
3. If the page has filters / departments, navigate the relevant sections.
4. Extract `{title, url, company}` for each listing.
5. Paginate if the page has "Next".
6. Add to the candidate list.
7. If the URL fails (404 / redirect), try `scan_query` as a fallback and flag the URL for manual update.

This is the **most reliable** level because it sees the live page, works with SPAs, and isn't dependent on Google's index.

### Level 2 — Greenhouse JSON API (COMPLEMENTARY, fast)

For companies with a Greenhouse board, the JSON API gives clean structured data:

```
https://boards-api.greenhouse.io/v1/boards/{slug}/jobs
```

WebFetch the URL → parse JSON → extract `{title, url, company}` → add to the candidate list (dedup against Level 1).

Faster than Playwright but only works for Greenhouse boards.

### Level 3 — WebSearch with `site:` filters (DISCOVERY, may be stale)

Useful for finding companies you don't yet have in `tracked_companies`. Each query in `search_queries` (with `enabled: true`) is a WebSearch.

Extraction patterns from search results (titles usually look like "{Role} @ {Company}" or "{Role} at {Company}"):

- Ashby: `"Senior AI PM (Remote) @ EverAI"` → title=`Senior AI PM`, company=`EverAI`
- Greenhouse: `"AI Engineer at Anthropic"` → title=`AI Engineer`, company=`Anthropic`
- Lever: `"Product Manager - AI @ Temporal"` → title=`Product Manager - AI`, company=`Temporal`

Generic regex: `(.+?)(?:\s*[@|—–-]\s*|\s+at\s+)(.+?)$`

## Workflow

1. Read `portals.yml`.
2. Read `data/scan-history.tsv` → URLs already seen.
3. Read `data/applications.md` and `data/pipeline.md` → already evaluated / queued.
4. Run **Level 1** in batches of 3–5 companies (parallel — but **not** with Playwright in parallel; serialize Playwright calls within each sub-agent).
5. Run **Level 2** in parallel (it's just WebFetch).
6. Run **Level 3** in parallel.
7. Merge candidate lists, dedup by URL.
8. Apply the **title filter**:
   - At least 1 keyword from `positive` must match the title (case-insensitive).
   - 0 keywords from `negative` may match.
   - `seniority_boost` keywords add priority but are not required.
9. Dedup against the 3 sources:
   - `data/scan-history.tsv` → exact URL already seen.
   - `data/applications.md` → company + normalized role already in the tracker.
   - `data/pipeline.md` → URL already pending.
10. For each new offer that passes filters:
    - Append to `data/pipeline.md` under `## Pending`: `- [ ] {url} | {company} | {title}`.
    - Log to `data/scan-history.tsv`: `{url}\t{date}\t{source}\t{title}\t{company}\tadded`.
11. For offers filtered out:
    - Log to `data/scan-history.tsv` with status `skipped_title` or `skipped_dup`.

## `data/scan-history.tsv` format

```
url	first_seen	source	title	company	status
https://...	2026-05-08	playwright:anthropic	Forward Deployed Engineer	Anthropic	added
https://...	2026-05-08	greenhouse-api:stripe	Senior Backend Engineer	Stripe	skipped_title
https://...	2026-05-08	websearch:Ashby — AI PM	Junior PM	Acme	skipped_dup
```

## Output summary

```
Portal Scan — {YYYY-MM-DD}
━━━━━━━━━━━━━━━━━━━━━━━━━━
Companies scanned (Level 1):    18
Greenhouse boards (Level 2):     6
WebSearch queries (Level 3):    12
─────────────────────────────────
Total candidate offers:        237
Filtered by title:              42 relevant
Duplicates skipped:             18 (already in tracker / pipeline)
NEW added to pipeline.md:       24

  + Anthropic | Forward Deployed Engineer       | Level 1
  + Stripe    | Senior Backend Engineer         | Level 2
  + Vercel    | Platform Engineer               | Level 1
  …

→ Run /seek pipeline to evaluate the new offers.
```

## `careers_url` management

Each company in `tracked_companies` should have its direct `careers_url` saved (the URL to its jobs page). Patterns by platform:

- Ashby: `https://jobs.ashbyhq.com/{slug}`
- Greenhouse: `https://job-boards.greenhouse.io/{slug}` or `https://job-boards.eu.greenhouse.io/{slug}`
- Lever: `https://jobs.lever.co/{slug}`
- Custom: the company's own URL (e.g., `https://openai.com/careers`)

If a `careers_url` is missing for a company:
1. Try the platform pattern.
2. WebSearch `"{company}" careers jobs`.
3. Verify with Playwright that it works.
4. **Save it back to `portals.yml`** so future scans use it.

If a `careers_url` returns 404 / redirect:
1. Note in the output summary.
2. Try `scan_query` as fallback.
3. Flag for manual update.

## Maintaining `portals.yml`

- Always save `careers_url` when adding a new company.
- Add new queries when you discover useful portals or roles.
- Disable noisy queries with `enabled: false`.
- Adjust `title_filter` keywords as the user's target evolves.
- Verify `careers_url` periodically — companies migrate between ATS platforms.
