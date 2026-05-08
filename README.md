# seek

> AI-powered job search command center built on Cursor. Evaluate offers, generate tailored ATS-ready CVs, scan portals, and track every application — all driven by Cursor's agent. No external LLM API keys required.

[![Cursor](https://img.shields.io/badge/Cursor-000?style=flat&logo=cursorai&logoColor=white)](https://cursor.com)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org)
[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat&logo=playwright&logoColor=white)](https://playwright.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## What this is

`seek` turns Cursor's agent into a full job-search pipeline:

- **Evaluates offers** against your resume with a structured A–G report and a 10-dimension weighted score (1–5).
- **Generates ATS-optimized resume PDFs** customized per job description.
- **Scans portals** automatically (Greenhouse, Ashby, Lever, custom company pages) via Playwright + WebSearch.
- **Tracks every application** in a single source of truth (`data/applications.md`) with integrity checks.
- **Drafts application answers, recruiter outreach, and deep-research prompts** on demand.
- **Human-in-the-loop**: the agent never submits an application — it prepares everything; you click Submit.

> **`seek` is a filter, not a sprayer.** It strongly discourages applying to anything that scores below `4.0/5`. The point is fewer, better applications.

## Why Cursor (and no LLM API key)

Everything in this repo is just Markdown instructions, YAML config, HTML templates, and small Node helper scripts. The "brain" is Cursor's built-in agent — when you run `/seek`, Cursor reads `AGENTS.md` plus the relevant `modes/*.md` and acts on it. **No Anthropic / OpenAI keys, no per-token bills.** Your Cursor subscription covers the LLM calls.

If you ever want to run this on a server or schedule (cron), you'd then need an LLM API key — see [docs/automation.md](docs/automation.md) for that path.

## Quick start

```bash
# 1) Install Node deps (needed for PDF + integrity scripts)
npm install
npx playwright install chromium

# 2) Personalize
cp config/profile.example.yml config/profile.yml      # fill in your details
cp templates/portals.example.yml portals.yml           # pick the companies you care about

# 3) Drop your resume at the project root
#    Create resume.md (markdown) — see examples/resume.example.md for the structure

# 4) Open this folder in Cursor and ask the agent
#    /seek                       → show all subcommands
#    /seek <paste a job URL>     → full auto-pipeline (evaluate + PDF + tracker)
#    /seek scan                  → scan portals for new offers
```

That's it. The agent reads `AGENTS.md` automatically and routes your input to the right mode.

## Subcommands

Invoke any of these by typing `/seek <subcommand>` in Cursor (or just paste a JD/URL and the agent auto-routes):

| Command | What it does |
|---------|--------------|
| `/seek` | Show this help / route based on input |
| `/seek <URL or JD text>` | **Auto-pipeline**: evaluate + report + PDF + tracker entry |
| `/seek evaluate` | Single-offer A–F evaluation (no PDF) |
| `/seek pdf` | Generate ATS-optimized resume tailored to a JD |
| `/seek apply` | Live assistant for filling an application form |
| `/seek scan` | Scan configured portals for new offers |
| `/seek pipeline` | Process URLs queued in `data/pipeline.md` |
| `/seek tracker` | Show application tracker stats |
| `/seek outreach` | Draft a LinkedIn outreach message |
| `/seek deep-research` | Generate a deep-research prompt for a target company |
| `/seek compare` | Compare 2+ offers side-by-side with a 10-dimension matrix |
| `/seek training` | Evaluate whether a course/cert is worth your time |
| `/seek project` | Evaluate a portfolio project idea |
| `/seek batch` | Process many URLs in batch (uses sub-agents) |

Type the command and the agent will read `modes/<command>.md` for the playbook.

## How it works (high level)

```
You paste a job URL or description
        │
        ▼
┌──────────────────┐
│  Archetype       │   Classifies the role (Backend / Platform / SRE / PM / etc.)
│  detection       │   Archetypes are configurable in modes/_shared.md
└────────┬─────────┘
         │
┌────────▼─────────┐
│  A–F evaluation  │   Reads resume.md + config/profile.yml
│  (1-5 score)     │   Cites JD requirements ↔ resume lines
└────────┬─────────┘
         │
    ┌────┼────┐
    ▼    ▼    ▼
 Report  PDF  Tracker
  .md   .pdf   .md row
```

## Project structure

```
seek/
├── AGENTS.md                    ← The brain. Cursor reads this every session.
├── README.md                    ← You are here.
├── resume.md                    ← Your resume (you create this)
├── article-digest.md            ← Optional: detailed proof points / metrics
├── package.json                 ← Helper script entrypoints
├── .cursor/
│   ├── commands/
│   │   └── seek.md              ← The /seek slash command
│   └── rules/
│       └── seek.mdc             ← Always-on system rules
├── modes/                       ← One Markdown file per subcommand
│   ├── _shared.md               ← Shared context (CUSTOMIZE this)
│   ├── auto-pipeline.md
│   ├── evaluate.md
│   ├── pdf.md
│   ├── apply.md
│   ├── scan.md
│   ├── pipeline.md
│   ├── tracker.md
│   ├── outreach.md
│   ├── deep-research.md
│   ├── compare.md
│   ├── training.md
│   ├── project.md
│   └── batch.md
├── config/
│   ├── profile.example.yml
│   └── profile.yml              ← gitignored — your data
├── templates/
│   ├── resume-template.html     ← ATS-clean resume template
│   ├── portals.example.yml      ← Portal scanner config template
│   └── states.yml               ← Canonical application statuses
├── scripts/
│   ├── generate-pdf.mjs         ← HTML → PDF via Playwright
│   ├── verify-pipeline.mjs      ← Integrity checks
│   ├── normalize-statuses.mjs   ← Clean non-canonical statuses
│   ├── dedup-tracker.mjs        ← Remove duplicate entries
│   ├── merge-tracker.mjs        ← Merge batch additions
│   └── sync-check.mjs           ← Are resume / profile / portals in sync?
├── data/                        ← gitignored — your tracking data
│   ├── applications.md          ← The single source of truth
│   ├── pipeline.md              ← URLs queued for evaluation
│   └── scan-history.tsv         ← Dedup log for the scanner
├── reports/                     ← gitignored — generated evaluations
├── output/                      ← gitignored — generated PDFs
├── jds/                         ← gitignored — locally pasted JDs
├── interview-prep/
│   └── story-bank.md            ← Accumulated STAR+R stories
└── examples/
    └── resume.example.md        ← Reference resume structure
```

## Customizing the system

Everything in `modes/`, `config/`, and `templates/` is plain text designed to be edited by you (or by the Cursor agent on request). Common requests:

- "Change the archetypes to data engineering roles" → updates `modes/_shared.md`
- "Add Stripe and Notion to my tracked companies" → updates `portals.yml`
- "Update my profile with the resume I'm pasting" → rewrites `resume.md` + `config/profile.yml`
- "Switch the scoring weights to favor remote and comp" → updates `modes/_shared.md`

Just ask the agent in Cursor — it knows exactly which file to edit because it reads the same files it acts on.

## Helper scripts

```bash
npm run pdf -- <input.html> <output.pdf> [--format=letter|a4]   # HTML → PDF
npm run verify          # Health check on data/applications.md
npm run normalize       # Map non-canonical statuses → canonical (states.yml)
npm run dedup           # Merge duplicate company+role entries
npm run merge           # Merge batch tracker additions → applications.md
npm run sync-check      # Verify resume.md / profile.yml / portals.yml are present and look sane
```

## Ethics

- The agent **never** submits an application on your behalf.
- The agent **never** invents experience or metrics — it only reformulates real resume content with JD vocabulary.
- The agent **never** shares your phone number in messages it drafts.
- If a score is < 4.0/5 the agent will tell you not to apply unless you have a specific reason.

## Credits

Architecture and prompt design heavily inspired by [`career-ops` by santifer](https://github.com/santifer/career-ops). This is a from-scratch English-only Cursor-native rebuild.

## License

MIT
