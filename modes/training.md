# Mode: training — Evaluate a course or certification

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek training <course or cert>`, evaluate whether it's worth the time given their current goals.

## Six-dimension evaluation

| Dimension | What it measures |
|---|---|
| **North Star alignment** | Does this move you toward your target archetype, or sideways? |
| **Recruiter signal** | What does a hiring manager think when they see this on a resume? |
| **Time & effort** | Weeks × hours/week. Honest estimate. |
| **Opportunity cost** | What can't you do during that time? (Job applications, portfolio builds, networking.) |
| **Risks** | Outdated content? Weak brand? Too basic? Too hand-wavy? |
| **Portfolio output** | Does it produce a tangible artifact (code, demo, paper, project) you can show? |

For each dimension, give a 1–5 score and a one-line justification.

## Verdict (one of three)

- **DO IT** — solid alignment + good signal + portfolio output.
  → Output: 4–12 week plan with weekly deliverables and a scoreboard.

- **DON'T DO IT** — weak alignment OR poor signal OR no artifact.
  → Output: a better alternative with justification.

- **DO IT, BUT TIMEBOX** — partial value; only do the high-leverage parts.
  → Output: condensed plan, max X weeks, only the essentials.

## Priority filter (today's bias)

Higher priority for credentials that improve "production-grade engineering" credibility:

1. System design at scale (distributed systems, microservices, queues).
2. Observability (Prometheus, Grafana, OpenTelemetry, eBPF, performance tooling).
3. AI / LLM engineering (evals, RAG, agentic systems, LLMOps).
4. Cloud architecture certs only if the user is targeting Solutions Architect / Platform roles.
5. Language-specific certs (Java cert, Python cert) — generally low signal; usually `DON'T DO IT` unless the role explicitly requires it.

Lower priority:

- Generic "AI for Everyone" courses.
- Certifications with no exam (just attendance).
- Bootcamps with weak placement signal.

## Output format

```markdown
## Training evaluation: {course / cert name}

| Dim | Score | Notes |
|---|---|---|
| North Star alignment | 4/5 | Maps directly to AI/ML Engineer archetype |
| Recruiter signal | 3/5 | Recognized but not differentiating |
| Time & effort | 3/5 | 8 weeks × 6 hrs = 48 hours |
| Opportunity cost | 2/5 | High — could ship 1 portfolio project instead |
| Risks | 4/5 | Content updated 2025, instructor solid |
| Portfolio output | 5/5 | Capstone project = public demo |

**Verdict: DO IT, BUT TIMEBOX (4 weeks, focus on capstone)**

### Plan
- Week 1: Modules 1-3 (foundations) — 6 hrs
- Week 2: Modules 4-5 (the meat) — 8 hrs
- Week 3: Capstone v1 — 10 hrs
- Week 4: Polish capstone + write a blog post about it — 6 hrs

### What to skip
- Modules 6-8 (overlap with what you already know from resume.md).

### What to add to your portfolio
- The capstone repo with README + 2-min video.
- A blog post: "What I learned building {capstone}".

### Better alternative (if you'd rather)
- Skip the course; instead, build the capstone project from scratch and write the blog post. Same recruiter signal, no $XXX cost.
```
