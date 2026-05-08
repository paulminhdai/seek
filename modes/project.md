# Mode: project — Evaluate a portfolio project idea

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek project <idea>`, evaluate whether building this portfolio project is worth their time, given their target archetypes and time-to-offer priority.

## Six-dimension scoring (1–5, weighted)

| Dimension | Weight | 5 = | 1 = |
|---|---|---|---|
| **Signal for target roles** | 25% | Directly demonstrates a skill the JD asks for | No connection to target archetype |
| **Uniqueness** | 20% | Few/no people have built this | Everyone has it on their GitHub |
| **Demo-ability** | 20% | Live demo in 2 minutes | Code only, nothing visual |
| **Metric potential** | 15% | Clear measurable outcomes (latency, accuracy, cost) | No measurable outcome possible |
| **Time to MVP** | 10% | < 1 week | 3+ months |
| **STAR-story potential** | 10% | Rich narrative with trade-offs to discuss | Just an implementation, no story |

## Verdict (one of three)

- **BUILD IT** — strong signal + measurable + ship-able in < 4 weeks.
  → Output: weekly milestones + interview pack requirements (below).

- **SKIP** — low signal OR too long OR redundant with existing portfolio.
  → Output: why, plus a better alternative.

- **PIVOT TO {variant}** — the idea has merit but a sharper variant exists.
  → Output: the variant + plan.

## Required interview pack (if `BUILD IT`)

For every approved project, ship these three things:

1. **One-pager** — Markdown file: product description + architecture diagram + metrics + evaluation plan.
2. **Demo** — live URL or 2-min recorded walkthrough.
3. **Postmortem** — what worked, what didn't, what you'd do differently.

These three together turn a side project into a hiring signal.

## 80/20 plan template

- **Week 1**: MVP with the core metric working end-to-end. Ugly UI is fine.
- **Week 2**: Polish + ship the interview pack (one-pager, demo, postmortem).
- (Stop here unless the project gets traction.)

## Output format

```markdown
## Project evaluation: {idea}

| Dim | Score | Weighted | Notes |
|---|---|---|---|
| Signal for target roles | 4/5 | 1.00 | Maps to Backend / API archetype |
| Uniqueness | 3/5 | 0.60 | Several similar repos, but yours has the metric angle |
| Demo-ability | 5/5 | 1.00 | CLI + web UI, both demo-able |
| Metric potential | 4/5 | 0.60 | Latency + cost, very measurable |
| Time to MVP | 4/5 | 0.40 | ~6 days realistic |
| STAR-story potential | 5/5 | 0.50 | Cache-invalidation trade-off is a great story |
| **Weighted total** | | **4.10** | |

**Verdict: BUILD IT**

### Plan
- Week 1: Core MVP — read traffic, write benchmark, deploy to fly.io
- Week 2: Polish UI, write the README + 2-min demo + postmortem

### Interview pack
- README.md with architecture diagram + metrics
- Live demo: https://{slug}.fly.dev
- 2-min Loom walkthrough
- Blog post: "Why we measured X and what surprised us"

### How to weave it into the resume
- Add to `resume.md` Projects section: 2 bullets (what it does, what metric it moved)
- Mention in PDF Summary if applying to roles that ask for the JD-relevant skill
```
