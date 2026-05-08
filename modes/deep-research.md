# Mode: deep-research — Deep research prompt for a target company

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek deep-research <company> [role]` (or `/seek deep <company>`), generate a structured research prompt the user can paste into a deep-research tool (Perplexity, ChatGPT, Claude, Gemini) — **and** do as much of the research as you can right here using WebSearch.

## Step 1 — Personalize the prompt

Read `resume.md` and `config/profile.yml`. The Section 6 (Candidate Angle) needs the user's specific experience.

## Step 2 — Output the prompt

```markdown
# Deep Research: {Company} — {Role}

Context: I'm evaluating a candidacy for **{Role}** at **{Company}**. I need actionable information for the interview and to decide whether to invest more time on this opportunity.

## 1. Strategy & products
- What is their primary product / business model?
- What's their stage (early / growth / mature / public)?
- What are their core technical bets?
- Who are their main customers / segments?

## 2. Engineering & technical culture
- How do they ship? (deploy cadence, CI/CD, mono-repo vs multi-repo)
- Primary languages / frameworks?
- Remote-first, hybrid, or office-first?
- Engineering blog — what are they publishing?
- Talks, papers, open-source work?

## 3. Recent moves (last 6 months)
- Notable hires (eng leadership, IC senior+)?
- Acquisitions or partnerships?
- Product launches or pivots?
- Funding rounds, layoffs, or leadership changes?

## 4. Likely challenges
- Scaling problems they're facing?
- Reliability / cost / latency issues?
- Migrations underway (infra, languages, platforms, ML stacks)?
- Pain points repeatedly cited in Glassdoor / Blind reviews?

## 5. Competitors & differentiation
- Main competitors?
- Their moat?
- How do they position themselves?

## 6. Candidate angle (from `resume.md`)
{Pull 3-5 specific bullets from resume.md that map to the role}

- Given my background in {X}, where can I add unique value?
- Which of my projects are most relevant to mention?
- What story should I lead with in interviews?

## 7. Comp & negotiation intel
- Typical comp band for this role at {Company} on Levels.fyi?
- Equity refresh policy?
- Reviews on Glassdoor / Blind about the comp / culture / growth?
```

## Step 3 — Pre-fill what you can with WebSearch

Don't just hand the user the prompt — also do the easy 30% yourself:

- WebSearch for sections 1, 3, and 7 → summarize findings inline above each section.
- For section 2 → WebSearch the engineering blog and recent posts.
- For section 4 → search Glassdoor/Blind threads.
- Cite every fact with a URL. If you can't find solid info → say so.

## Step 4 — Output back to the user

```markdown
## Deep research: {Company} — {Role}

### Quick findings (from WebSearch)
- **Stage**: {data + URL}
- **Tech stack**: {data + URL}
- **Recent news**: {bullet + URL}, {bullet + URL}
- **Engineering blog**: {URL}
- **Glassdoor signal**: {one-line summary + URL}
- **Comp band (Levels.fyi)**: {data + URL}

### Open questions (run a deep-research tool with the prompt below)

{paste the full prompt from Step 2}

### Suggested next steps
- /seek outreach {Company} → message a hiring manager / peer
- /seek apply → assist live on the application form
```

## Optional: store the research

If the user has a report for this company, **append** the deep-research findings to it under a new section `## Deep Research Findings` so the context lives next to the evaluation.
