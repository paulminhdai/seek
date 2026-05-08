# Mode: evaluate — Single-offer A–F evaluation

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek evaluate <JD or URL>`, deliver **all six blocks A–F** plus a final score. This mode does **not** generate a PDF — that's `/seek pdf`. Use `/seek <URL>` (auto-pipeline) when you want everything (eval + PDF + tracker).

## Step 0 — Extract the JD

If the input is a **URL**, follow this priority order to extract the content:

1. **Playwright (preferred)** — `browser_navigate` + `browser_snapshot`. Most modern boards (Lever, Ashby, Greenhouse, Workday) are SPAs.
2. **WebFetch (fallback)** — for static pages (some company career pages, ZipRecruiter, etc.).
3. **WebSearch (last resort)** — search `"role title" "company"` on portals that index JDs as plain HTML.
4. If nothing works → ask the user to paste the JD as text or share a screenshot.

If the input is **JD text**, use it directly.

## Step 1 — Detect the archetype (Block A header)

Classify the role into one (or two, if hybrid) of the archetypes in `modes/_shared.md`. This determines:
- Which proof points to prioritize in Block B.
- The framing in subsequent blocks.

## Block A — Role Summary

A small table:

| Field | Value |
|---|---|
| Archetype | (detected) |
| Domain | (e.g., infra / fintech / agentic / consumer) |
| Function | (build / consult / manage / deploy) |
| Seniority | (junior / mid / senior / staff / principal) |
| Remote policy | (remote / hybrid / on-site — and any geo constraints) |
| Team size | (if mentioned) |
| TL;DR | One sentence: what this person actually does day-to-day. |

## Block B — Resume Match

Read `resume.md`. For each requirement in the JD, build:

| JD Requirement | Resume evidence (`resume.md`:line) | Match | Notes |
|---|---|---|---|
| (verbatim from JD) | (exact quote with line ref) | ✅ / ⚠️ / ❌ | (one line) |

**Then a `Gaps` subsection.** For each ❌ or ⚠️:
1. Is it a hard blocker or a nice-to-have?
2. Can the candidate demonstrate adjacent experience?
3. Is there a portfolio project that covers it?
4. Concrete mitigation plan (a sentence for the cover letter, a quick demo, etc.).

## Block C — Level & Strategy

1. **Detected level** in the JD vs. the candidate's natural level for this archetype.
2. **"Sell senior without lying" plan**: specific phrases to use, concrete achievements to highlight, how to position prior experience as a multiplier.
3. **"If they downlevel me" plan**: when to accept (comp is fair, fast promo path), what to negotiate (6-month review with explicit promotion criteria, scope of role).

## Block D — Comp & Demand

Use **WebSearch** to find:
- Current salary ranges for this role at this company / level / location (Levels.fyi, Glassdoor, Blind, Pave).
- Company comp reputation.
- Demand trend for this role (growing / flat / shrinking).

| Source | Data point | URL |
|---|---|---|
| Levels.fyi | "$X base + Y equity" | … |
| Glassdoor | "$X median total" | … |

If no solid data → say so. Don't invent.

## Block E — Personalization Plan

Top 5 changes to **`resume.md`** + top 5 changes to **LinkedIn** to maximize match (without inventing anything):

| # | Section | Current | Proposed | Why |
|---|---|---|---|---|
| 1 | Summary | (current line) | (rewritten) | (JD requirement it addresses) |
| 2 | … | … | … | … |

## Block F — Interview Plan (STAR+R)

6–10 stories mapped to JD requirements, each in **STAR + Reflection** format:

| # | JD Requirement | Story title | S | T | A | R | Reflection |
|---|---|---|---|---|---|---|---|
| 1 | "Built and operated production ML systems" | "Supplier notification system" | … | … | … | … | What we'd do differently |

**The Reflection column is the senior signal.** Junior candidates describe; senior candidates extract lessons.

**Story Bank**: If `interview-prep/story-bank.md` exists, check whether each story is already there. If not, **append** new ones. Over time this builds a reusable library of 5–10 master stories.

Also include:
- 1 **case study** to present (which project + how to frame it).
- 2–3 **likely red-flag questions** and how to answer them honestly ("Why did you leave X?", "Why are you applying to a smaller company?").

---

## Final score

Compute a single 0–5 score using the **10-dimension weighted matrix** from `modes/compare.md` (the same matrix `/seek compare` uses for multi-offer comparisons). Show the dimension breakdown, then the weighted total.

Write the final score in the report header as `**Score:** X.X/5`.

---

## Save the report

Write the full evaluation to:
```
reports/{NNN}-{company-slug}-{YYYY-MM-DD}.md
```

Where `NNN` = `max(existing report numbers) + 1` (3-digit zero-padded).

**Header (mandatory):**

```markdown
# Evaluation: {Company} — {Role}

**Date:** {YYYY-MM-DD}
**Archetype:** {detected}
**Score:** {X.X}/5
**URL:** {original JD URL or `local:jds/...`}
**PDF:** pending
```

Then sections `## A) Role Summary` through `## F) Interview Plan`, plus a final `## Keywords extracted` (15–20 ATS keywords).

---

## Register in the tracker

Write a TSV row to `batch/tracker-additions/{NNN}-{company-slug}.tsv` (single line, 9 tab-separated fields — see `AGENTS.md` → "Tracker rules" for the exact format).

Then run:

```bash
npm run merge
```

Confirm the new row appears in `data/applications.md`. Status: `Evaluated`. PDF: `N` (since this mode doesn't generate a PDF — use `/seek pdf` next, or `/seek <URL>` for the full pipeline).

---

## Output to the user

End with:

```
Done. Report: reports/{NNN}-{company-slug}-{YYYY-MM-DD}.md
Score: X.X/5 — {one-line verdict: "Apply", "Pass", "Borderline — your call"}

Suggested next:
- /seek pdf {company} → generate a tailored resume PDF
- /seek deep-research {company} → research the company before interviewing
- /seek outreach {company} → draft a LinkedIn message to a hiring manager
```
