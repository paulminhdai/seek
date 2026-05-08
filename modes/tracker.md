# Mode: tracker — View and update applications

> Read `AGENTS.md` first.

When the user runs `/seek tracker [filter]`, read `data/applications.md` and present a summary.

## Reading

`data/applications.md` is a single Markdown table with this column order:

```
| # | Date | Company | Role | Score | Status | PDF | Report | Notes |
```

Possible statuses (from `templates/states.yml`):

`Evaluated` → `Applied` → `Responded` → `Interview` → `Offer` / `Rejected` / `Discarded` / `Skip`

## Filters

The user can pass a filter as the second token: `/seek tracker applied`, `/seek tracker interview`, `/seek tracker offer`, etc. Match case-insensitive against the `Status` column.

If no filter → show **everything**.

## Output format

```
📊 Applications Tracker — {today's date}

Status counts:
  Evaluated  : 12
  Applied    :  8
  Responded  :  3
  Interview  :  2
  Offer      :  1
  Rejected   :  4
  Discarded  :  6
  Skip       :  9
  ─────────────
  Total      : 45

Average score (evaluated only): 4.1/5
PDFs generated: 18 / 21 (86%)
Reports written: 21 / 21 (100%)

Top 5 by score (Evaluated, no decision yet):
  ┌─────┬───────────┬─────────────────────────────┬───────┐
  │  #  │ Company   │ Role                        │ Score │
  ├─────┼───────────┼─────────────────────────────┼───────┤
  │ 042 │ Acme      │ Senior Backend Engineer     │  4.6  │
  │ 038 │ Globex    │ Staff Platform Engineer     │  4.5  │
  │ 040 │ Initech   │ Senior SRE                  │  4.3  │
  │ 035 │ Hooli     │ Senior Backend Engineer     │  4.2  │
  │ 044 │ Pied Piper│ Staff Distributed Systems   │  4.2  │
  └─────┴───────────┴─────────────────────────────┴───────┘

Recent activity (last 7 days):
  - 2026-05-08 — #044 Pied Piper / Staff Distributed Systems → Evaluated (4.2)
  - 2026-05-07 — #043 Stripe / Senior Backend → Interview
  - 2026-05-06 — #042 Acme / Senior Backend → Applied
  …
```

## Updates

If the user asks to update a row ("mark #042 as Applied", "set #038 to Interview"):

1. Verify the new status is canonical (must match `templates/states.yml` exactly).
2. Edit `data/applications.md` directly (status updates are allowed — see `AGENTS.md` → "Tracker rules").
3. Confirm the change back to the user.
4. If the new status is `Applied`, suggest `/seek outreach {Company}` for the follow-up message.

## Adding new rows

**Don't.** New rows must come from the TSV mechanism (`batch/tracker-additions/*.tsv` + `npm run merge`). If the user asks to add a row directly, route them to:

> "I won't insert rows directly — the integrity scripts depend on the TSV pipeline. Run `/seek <URL>` for the offer and the row will be added automatically. Want me to run that now?"

## Health check

Always offer to run `npm run verify` if you spot anomalies (non-canonical statuses, missing reports, broken links). The script exits non-zero on errors so the user can integrate it into a pre-commit hook later.

## Visual summary in Cursor

If the user asks for a visual dashboard, suggest building a quick `canvas.tsx` (React) view inside Cursor that reads the same `data/applications.md` and presents it with charts. That's a future enhancement, not in scope for the basic tracker.
