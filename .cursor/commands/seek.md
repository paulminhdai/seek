# /seek — Job-search command center

The user invoked `/seek`. Route their request to the right mode and follow the playbook.

## Step 1 — First-run safety check

Before doing anything else, silently verify:

1. `resume.md` exists at the project root.
2. `config/profile.yml` exists.
3. `portals.yml` exists at the project root.
4. `data/applications.md` exists.

If **any** of those are missing → run the **Onboarding** flow in `AGENTS.md` (don't proceed with the user's request until onboarding is complete).

## Step 2 — Read the brain

Always read `AGENTS.md` plus `modes/_shared.md` before any mode. Mode files reference both.

## Step 3 — Route the request

Inspect what the user typed after `/seek`:

| Input pattern | Mode file to load |
|---|---|
| Empty (just `/seek`) | Show the help table from `README.md` and ask what they'd like to do. Don't auto-run anything. |
| A URL (http/https) | `modes/auto-pipeline.md` |
| A long block of text that looks like a job description (multiple paragraphs, mentions a role/company) | `modes/auto-pipeline.md` |
| `evaluate` | `modes/evaluate.md` |
| `pdf` | `modes/pdf.md` |
| `apply` | `modes/apply.md` |
| `scan` | `modes/scan.md` |
| `pipeline` | `modes/pipeline.md` |
| `tracker` (optionally followed by a status filter) | `modes/tracker.md` |
| `outreach` | `modes/outreach.md` |
| `deep-research` or `deep` | `modes/deep-research.md` |
| `compare` | `modes/compare.md` |
| `training` | `modes/training.md` |
| `project` | `modes/project.md` |
| `batch` | `modes/batch.md` |
| Anything else | Ask the user to clarify, and show the help table. |

## Step 4 — Execute

Read the matched mode file end-to-end, then execute its playbook step-by-step. Follow the global rules in `AGENTS.md` (NEVER / ALWAYS lists). When done, summarize what you did and what the user can do next.

## Step 5 — On the first evaluation of the session

Run `node scripts/sync-check.mjs` via Bash. If it reports warnings, surface them to the user before continuing.
