# Shared Context — `seek`

> Every mode in `modes/` reads this file first, plus `AGENTS.md`. Customize the **[CUSTOMIZE]** sections to fit your career.

## Sources of truth (always read before evaluating)

| File | Purpose |
|---|---|
| `resume.md` (project root) | Canonical resume. ALWAYS read. |
| `article-digest.md` (project root, optional) | Detailed proof points / metrics. Takes precedence over `resume.md` for conflicting numbers. |
| `config/profile.yml` | Candidate identity, target roles, compensation, location. ALWAYS read. |
| `templates/states.yml` | Canonical statuses for the tracker. |

**Rules:**
- **NEVER hardcode metrics in this file or any other mode file.** Read them at evaluation time from `resume.md` / `article-digest.md`.
- For article / project metrics, `article-digest.md` wins over `resume.md` (the resume may have older numbers).

---

## Target roles & archetypes

The default archetypes below are a starting point. **Edit them to match your career.** They drive Block A (Role Summary) and the framing in evaluations and PDFs.

### [CUSTOMIZE] Archetypes

| Archetype | Themes | What employers buy |
|---|---|---|
| **Backend / API Engineer** | RESTful APIs, high-throughput systems, performance, reliability | Someone who ships APIs that handle real production load with 99%+ uptime. |
| **Platform Engineer** | Infrastructure, observability, deploy pipelines, DevOps tooling | Someone who builds and maintains the platform that other engineers ship on. |
| **Full Stack Engineer** | Frontend + backend ownership, end-to-end product features | Someone who can take a feature from UI to database without needing five people. |
| **Distributed Systems Engineer** | Microservices, messaging, consistency, scalability | Someone who designs systems that survive node failures and traffic spikes. |
| **Site Reliability Engineer (SRE)** | Monitoring, alerting, incident response, performance | Someone who keeps the lights on and shrinks MTTR. |
| **AI / ML Engineer** | Model training, evals, RAG pipelines, LLMOps | Someone who ships AI features that work in production, not just notebooks. |

> Replace these archetypes with the roles you're actually targeting. Examples:
> - "Senior Frontend Engineer (React/TypeScript)"
> - "Engineering Manager (10–25 reports)"
> - "Staff Data Engineer (Snowflake/dbt)"
> - "Solutions Architect (cloud / GenAI)"

### Archetype detection (Block A)

For each evaluation, classify the offer into **one or two** of the archetypes above based on the JD's main responsibilities. If hybrid, name the two closest. The detected archetype determines:
- Which proof points to prioritize in Block B (Resume match).
- How to rewrite the Professional Summary in the PDF.
- Which STAR+R stories to surface in Block F (Interview Plan).

### [CUSTOMIZE] Adaptive framing per archetype

> Don't paste raw numbers here — read them from `resume.md` / `article-digest.md` at evaluation time. This table just tells you **which themes** to emphasize.

| If the role is… | Emphasize… | Read proof points from… |
|---|---|---|
| Backend / API | API performance, throughput, latency, cost optimization | `resume.md` Experience + Projects |
| Platform | Observability stack, MTTR reduction, deploy frequency | `resume.md` |
| Full Stack | End-to-end delivery, frontend frameworks, complete features | `resume.md` |
| Distributed Systems | Microservices, queues, scaling, cross-team coordination | `resume.md` |
| SRE / DevOps | Uptime, alerting, incident response, performance optimization | `resume.md` |
| AI / ML | Model evals, RAG quality, production LLM systems, observability | `resume.md` + `article-digest.md` |

### Cross-cutting positioning

Frame the candidate as **"a proven engineer who ships production systems and writes about it"** and adapt the angle:

- **Backend / API** → "Engineer who ships high-performance APIs at scale."
- **Platform** → "Engineer who builds the platform other teams rely on."
- **Full Stack** → "Engineer who delivers complete features end-to-end."
- **Distributed Systems** → "Engineer who designs systems that survive failure."
- **SRE** → "Engineer who keeps production reliable and observable."
- **AI / ML** → "Engineer who ships AI features into production."

(Customize the wording above to match the user's `narrative.headline` from `config/profile.yml`.)

---

## Exit narrative

Read `narrative.exit_story` from `config/profile.yml` and weave it into:

- **PDF Professional Summary** — one sentence in the opening paragraph.
- **STAR stories** — frame past achievements with this narrative as the throughline.
- **Application form answers** — when asked "why are you looking?".
- **Outreach messages** — when introducing yourself.

The exit story is the user's "where are you coming from and where are you going" line. Examples:
- "Just shipped a $1M cost-savings project at Walmart. Now looking to apply that to a smaller team where I have more leverage."
- "Built and sold a SaaS company. Now focused on applied AI at scale."
- "Coming off three years of EM at a Series C. Want to go back to building."

---

## Portfolio / dashboard / live demo (when relevant)

If `config/profile.yml` has `narrative.dashboard` set, offer access in high-fit applications. Example wording for a cover letter:

> "If useful, I have a live demo of the system I built handling [thing JD asks for] — happy to share access."

Only mention it when the role is in scope (no point sharing an LLMOps dashboard for a CSS animation role).

---

## Compensation intelligence

Read `compensation.target_range`, `compensation.minimum`, and `compensation.currency` from `config/profile.yml`. Use them as the user's reference point.

**For Block D (Comp & Demand):**
- Run **WebSearch** for current data on Levels.fyi, Glassdoor, Blind, Pave.
- Frame ranges by **role title** (titles drive comp bands more than skills).
- For contractor / consulting work, expect 30–50% above employee base to cover benefits.
- Geographic arbitrage works for remote roles: lower CoL = better net.

If you can't find solid data, **say so** — don't invent numbers.

---

## Negotiation scripts (general framework)

Adapt these to the user's situation in `config/profile.yml`:

**Salary expectations:**
> "Based on market data for this role, I'm targeting `[range from profile.yml]`. I'm flexible on structure — what matters is total package and the opportunity."

**Geographic discount pushback (for remote):**
> "The roles I'm competitive for are output-based, not location-based. My track record doesn't change based on postal code."

**When offered below target:**
> "I'm comparing this with opportunities in the `[higher range]`. I'm drawn to `[company]` because of `[specific reason]`. Can we explore `[target]`?"

---

## Location & remote policy

Read `location.country`, `location.timezone`, `location.visa_status`, and `location.flexibility` from `config/profile.yml`.

**On forms:**
- Binary "are you on-site here?" questions → answer based on `location.flexibility`.
- Free-text → mention the user's timezone overlap and travel availability.

**In Block A scoring:**
- "Hybrid in a country where the user can't live" → score the Remote dimension `3.0`, not `1.0`. Many companies relax this for the right candidate.
- Score `1.0` only if the JD says "must be on-site 4–5 days/week, no exceptions" or "no remote candidates considered".

---

## Time-to-offer priority

Default time bias:

- A working tailored resume + early outreach beats a perfect resume submitted three weeks later.
- 80/20 every step. If a step takes more than 30 minutes of the user's time, ask whether to ship the 80% version.
- For applications, prefer **first-week** action over **fourth-week** action.

---

## Tools (quick reference)

| Tool | Use |
|---|---|
| `Read` | `resume.md`, `article-digest.md`, `config/profile.yml`, mode files, templates |
| `WebSearch` | Comp data, company news, recruiter / hiring-manager identification |
| `WebFetch` | Static job pages, simple HTML |
| `Playwright` (`browser_navigate`, `browser_snapshot`, etc.) | Live JD verification, SPA portals (Lever, Ashby, Greenhouse, Workday). NEVER run two in parallel. |
| `Write` / `StrReplace` | Reports, temp HTML, tracker TSVs |
| `Shell` (Bash) | `npm run …`, `node scripts/generate-pdf.mjs`, `git` |
| `Grep` / `Glob` | Cite exact resume line numbers, find existing reports |

---

## NEVER / ALWAYS (recap from `AGENTS.md`)

### NEVER

1. Invent experience or metrics.
2. Modify `resume.md` or `article-digest.md` as a side-effect.
3. Submit an application on behalf of the user.
4. Share the user's phone number in any drafted message.
5. Recommend comp below market.
6. Generate a PDF without first reading the JD.
7. Use corporate-speak.
8. Add a row directly to `data/applications.md` (use the TSV mechanism).
9. Use a non-canonical status (see `templates/states.yml`).

### ALWAYS

1. Read `resume.md` (and `article-digest.md` if it exists) before any evaluation.
2. Detect the archetype.
3. Cite exact resume lines in Block B.
4. Use WebSearch for comp + company data.
5. Register evaluations in the tracker via TSV.
6. Generate output in the language of the JD (default EN).
7. Be direct. No fluff.
8. Include `**URL:**` in every report header.
9. On the first eval of each session, run `npm run sync-check` and surface warnings.
10. If a cover letter field exists, always provide one (one page, JD-mapped, same visual design as the resume PDF).
