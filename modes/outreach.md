# Mode: outreach — LinkedIn power move

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek outreach <company> [role]`, draft a high-signal LinkedIn outreach message to the right person at that company.

## Step 1 — Identify targets (WebSearch)

For the given company + role, find:

- **Hiring manager** for the team (likely 1–2 candidates; e.g., "VP Engineering", "Director of Platform").
- **Recruiter** assigned to that req (search LinkedIn for `"{Company} recruiter" + role keywords`).
- **2–3 peers** on the team (people with roles close to the one the user is applying for — they often have the most influence on hiring decisions).

Use WebSearch with queries like:

- `"{Company}" "VP Engineering" site:linkedin.com/in`
- `"{Company}" "Engineering Manager" "Platform" site:linkedin.com/in`
- `"{Company}" "Senior Backend Engineer" site:linkedin.com/in`

If LinkedIn URLs are gated → return their **public-visible info** (name, title, location, company tenure) and the `linkedin.com/in/{slug}` slug.

## Step 2 — Pick the primary target

Choose the person who would benefit most from the candidate joining their team. Heuristic:

1. Hiring manager > recruiter (HMs make the call; recruiters filter).
2. Peer who tweets / blogs about the same domain > silent peer.
3. Recently joined the team (last 6 months) > tenured (more eager to grow team).

## Step 3 — Generate the message (3-sentence framework)

| Sentence | Purpose | Style |
|---|---|---|
| 1. **Hook** | Something specific about *their* company or current challenge. NOT generic. | Show you've done homework. "Saw your post on `{topic}` last week — caught my attention because…" |
| 2. **Proof** | The candidate's biggest **quantified** achievement that's relevant to *their* role. | "I built `[X]` that `[metric]`. `[one-line outcome]`." |
| 3. **Ask** | A low-friction, no-pressure ask. | "Would love a 15-min chat about `{specific topic}`. No rush." |

### Constraints

- **300 characters max** (LinkedIn connection-request limit).
- **No corporate-speak.** No "I'm passionate about…", no "I would love the opportunity to…", no "rockstar" / "synergies".
- The hook is a real fact about *them*. Not a Wikipedia summary.
- The proof is a real metric from `resume.md` / `article-digest.md`. Not a vague claim.
- The ask is **specific** ("15 min about your migration to `{technology}`") not vague ("would love to chat").
- **NEVER include the candidate's phone number.**

## Step 4 — Output

```markdown
## Outreach: {Company} — {Role}

### Primary target: {Name}
**Title**: {title}
**LinkedIn**: {linkedin.com/in/{slug}}
**Why this person**: {one line}

#### Message (300 chars)
> {Hook}. {Proof}. {Ask}.

Character count: {N} / 300

---

### Alternates

1. **{Name}** — {title} — {why backup}
   > {Variant message tuned to this person}

2. **{Name}** — {title} — {why backup}
   > {Variant message tuned to this person}
```

## Step 5 — Update the tracker (optional)

If the user confirms they sent the message, update the relevant row in `data/applications.md`:
- Append a `Notes` entry: `Outreach to {Name} ({linkedin slug}) {YYYY-MM-DD}`.
- If status was `Evaluated`, **don't** auto-promote — outreach alone isn't an application. Stay at `Evaluated`.
- Suggest: when the recipient replies, run `/seek tracker {company}` and update the status to `Responded`.

## Multi-language

If the company is non-English-speaking, offer two versions:

- **EN** (default).
- **Local language** (Spanish, German, French, Portuguese, etc.) if the company / target operates primarily in that language.

When in doubt, ask the user which language they prefer.
