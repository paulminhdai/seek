# Mode: auto-pipeline — Full pipeline (eval + report + PDF + tracker)

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user pastes a **JD URL** or a **block of JD text** directly (with or without `/seek`), run the full pipeline in sequence. This is the default behavior of `/seek`.

## Step 0 — Extract the JD

If the input is a URL, use the priority order in `modes/evaluate.md` → "Step 0 — Extract the JD" (Playwright → WebFetch → WebSearch).

If the input is JD text, use it directly.

If the JD comes from a private URL (login wall, etc.), save it to `jds/{company}-{role-slug}.md` and continue.

## Step 1 — A–F evaluation

Run **all six blocks** exactly as specified in `modes/evaluate.md` (Block A through Block F + Keywords).

## Step 2 — Save the report

Write the report to `reports/{NNN}-{company-slug}-{YYYY-MM-DD}.md` per the format in `modes/evaluate.md` → "Save the report". Set `**PDF:** pending` in the header for now.

## Step 3 — Generate the PDF

Run the full PDF pipeline from `modes/pdf.md` (template, keyword injection, ATS rules, Playwright render). Save to `output/resume-{firstname}-{company}-{YYYY-MM-DD}.pdf`.

After it's generated, update the report header: `**PDF:** output/resume-...pdf`.

## Step 4 — Draft application answers (only when score ≥ 4.5)

If the final weighted score is **≥ 4.5**, draft answers for the application form so the user can copy/paste.

### How to get the form questions

1. **With Playwright** — `browser_navigate` to the application page, `browser_snapshot`, extract every question.
2. **Fallback** — use the generic question set below.

### Generic question set (when extraction isn't possible)

- Why are you interested in this role?
- Why do you want to work at `{Company}`?
- Tell us about a relevant project or achievement.
- What makes you a good fit for this position?
- How did you hear about this role?
- (Optional) Cover letter — 1 page max.

### Tone for application answers

**Position: "I'm choosing you."** The candidate has options and is choosing this company for specific reasons.

- **Confident, not arrogant**: "I've spent the last year shipping production AI agent systems — your role is where I want to apply that experience next."
- **Selective, not haughty**: "I've been intentional about finding a team where I can contribute from day one."
- **Specific and concrete**: Always reference something **real** from the JD or company, plus something **real** from the candidate's experience.
- **Direct, no fluff**: 2–4 sentences per answer. No "I'm passionate about…" or "I would love the opportunity to…".
- **The hook is the proof, not the claim**: Instead of "I'm great at X", say "I built X that did Y for Z users."

### Per-question framework

| Question | Pattern |
|---|---|
| Why this role? | "Your `[specific thing in JD]` maps directly to `[specific thing I built]`." |
| Why this company? | Mention something concrete you know about them: "I've been using `[product]` for `[time/purpose]`." |
| Relevant experience? | One quantified proof point: "Built `[X]` that `[metric]`. `[one-line outcome]`." |
| Good fit? | "I sit at the intersection of `[A]` and `[B]`, which is exactly where this role lives." |
| How did you hear? | Honest: "Found via `[portal/scan/connection]`, evaluated against my criteria, scored highest." |

**Language**: same as the JD (default English).

### Save the answers

Append a new section `## G) Draft Application Answers` to the report file. One sub-heading per question. The user copy/pastes from there.

## Step 5 — Update the tracker

Write the TSV row to `batch/tracker-additions/{NNN}-{company-slug}.tsv` with:
- `status` = `Evaluated` (don't auto-mark `Applied` — the user clicks Submit themselves).
- `pdf` = `Y`
- `report` = `[NNN](reports/{NNN}-{company-slug}-{YYYY-MM-DD}.md)`

Run:

```bash
npm run merge
```

## Step 6 — Tell the user what just happened

Output a clean summary:

```
✅ Pipeline complete: {Company} — {Role}

Score:   {X.X}/5
Report:  reports/{NNN}-{company-slug}-{YYYY-MM-DD}.md
PDF:     output/resume-...pdf
Tracker: row #{NNN} added (status: Evaluated)

Verdict: {Apply / Pass / Borderline}

Suggested next steps:
{
  if score >= 4.5:
    - Review the draft answers in section G of the report
    - /seek apply → assist live on the application form
    - /seek outreach {Company} → draft a LinkedIn message to a hiring manager
  else if score >= 4.0:
    - Read the report — borderline; your call
  else:
    - I'd recommend skipping this one. Reasons: {top 2 weak dimensions}
}
```

## On failure

If any step fails (URL unreachable, PDF generation fails, etc.):

- Continue with the remaining steps.
- Mark the failed step in the tracker note ("PDF: pending — Playwright timeout").
- Set the relevant column accordingly (`pdf = N`, etc.).
- Tell the user exactly what failed and how to retry (usually re-running the specific subcommand).
