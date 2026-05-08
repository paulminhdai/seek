# Mode: apply — Live application assistant

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek apply`, they're sitting in front of an application form (in Chrome or another browser) and want help filling it. This mode reads what's on screen, loads any prior context for that company, and generates copy/paste-ready answers per question.

## Workflow

```
1. DETECT     → Read the active browser tab (URL / title / visible content)
2. IDENTIFY   → Extract company + role from the page
3. SEARCH     → Look for an existing report in reports/ for that company
4. LOAD       → Read the full report + Section G (draft answers) if present
5. COMPARE    → Has the role title changed since the evaluation? If yes → flag
6. ANALYZE    → Identify every visible question on the form
7. GENERATE   → Produce a personalized answer for each question
8. PRESENT    → Format as numbered list, ready to copy/paste
```

## Step 1 — Detect the offer

**With Playwright:** `browser_snapshot` of the active tab. Read title, URL, and visible content.

**Without Playwright:** ask the user to:
- Share a screenshot of the form (Cursor's `Read` tool can read images), OR
- Paste the form questions as text, OR
- Tell you the company + role and you'll search for context.

## Step 2 — Identify company & role and search context

1. Pull the company name and role title from the page / paste / screenshot.
2. `Grep` `reports/` (case-insensitive) for that company name.
3. If a report exists → load it in full.
4. If the report has a `## G) Draft Application Answers` section → use those answers as the base; refine instead of rewriting.
5. If no report → tell the user, and offer to run a fast auto-pipeline first:
   > "I don't have a prior evaluation for `{Company}`. Want me to run `/seek <URL>` first? It'll generate a tailored resume PDF and draft answers in ~2 minutes."

## Step 3 — Detect role drift

If the role title on the form differs from the evaluated role:

> "The role on screen is **{title-on-screen}** but I evaluated **{title-in-report}** ({date}). Want me to:
> 1. Re-evaluate (full A–F, ~2 minutes), or
> 2. Adapt the existing answers to the new title (fast, less precise)?"

If the user picks (1) → run the full evaluate flow, then continue with the new context. Update the tracker row's role.
If the user picks (2) → just adapt the wording.

## Step 4 — Analyze the form

Identify **every** visible field. Classify each:

| Field type | Examples |
|---|---|
| Free-text long | Cover letter, "why this role", "tell us about a project" |
| Free-text short | "Years of experience", "Notice period" |
| Dropdown | "How did you hear about us", "Work auth status" |
| Yes / No | Relocation, sponsorship, equity preference |
| Compensation | Target salary, target equity |
| File upload | Resume, cover letter PDF, portfolio |
| Demographics (optional) | EEO / diversity questions |

For each, decide:
- **Answer already exists in Section G** → adapt it (don't lose nuance).
- **New question** → generate from `resume.md` + report + `config/profile.yml`.
- **Demographics** → flag and let the user choose (don't auto-answer).

## Step 5 — Generate answers

Apply the same tone as `modes/auto-pipeline.md` Step 4: **"I'm choosing you"**. Per-question framework:

- **Why this role?** "Your `[specific JD thing]` maps directly to `[specific candidate thing]`."
- **Why this company?** Real fact about the company + real candidate angle.
- **Relevant experience?** One quantified proof point.
- **Good fit?** "I sit at the intersection of `[A]` and `[B]`."
- **How did you hear?** Honest.
- **Salary expectation?** Read `compensation.target_range` from `config/profile.yml`. Default phrasing: "Target: `[range]`. Open to discussing the full package."
- **Visa / work auth?** Read `location.visa_status`. Verbatim, no interpretation.
- **Notice period?** If unknown, ask the user.
- **Cover letter?** **ALWAYS** include one if the form supports it. 1 page. Map JD requirements to proof points. Save as `output/cover-{company-slug}-{YYYY-MM-DD}.pdf` if generated as PDF (use the same template + Playwright pipeline as `/seek pdf`).

## Step 6 — Present the answers

```markdown
## Answers for {Company} — {Role}

Based on: report #{NNN} | Score: {X.X}/5 | Archetype: {detected}

---

### 1. {Exact question text from the form}
> {Ready-to-paste answer}

### 2. {Next question}
> {Answer}

…

### Cover letter (1 page)
> {Cover letter body — already 1-page-shaped}

---

Notes:
- {Any flags about the role having changed}
- {Anything the candidate should personalize before submitting}
- {EEO questions left blank — your call}
```

## Step 7 — Post-apply (optional)

When the user confirms they hit Submit:

1. Update the tracker row in `data/applications.md`:
   - `Status` from `Evaluated` → `Applied`
   - Append today's date to `Notes`
2. Append the final-submitted answers to the report's Section G (replacing the drafts).
3. Suggest: `/seek outreach {Company}` to send a follow-up message to the hiring manager.

## Scrolling forms

If the form has more questions than what's visible:

- Ask the user to scroll and share another screenshot, OR
- Process in iterations until the full form is covered.

## Hard rules (recap)

- **Never** click Submit on the user's behalf.
- **Never** answer EEO / demographic questions automatically.
- **Never** invent salary, dates, or background facts.
