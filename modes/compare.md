# Mode: compare — Multi-offer comparison

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek compare`, score 2+ offers against the same 10-dimension weighted matrix and produce a clear ranking + recommendation. This mode also defines the **canonical scoring matrix used by every evaluation** in `/seek evaluate` and `/seek auto-pipeline`.

## Inputs

The user can pass:
- Multiple URLs.
- Multiple JD text blobs.
- References to already-evaluated reports (e.g., `#042`, `#038`, `#044`).

If neither, ask the user which offers they want to compare.

## Scoring matrix (1–5 per dimension, weighted)

This is the **canonical 10-dimension matrix** used everywhere in `seek`.

| # | Dimension | Weight | 5 = | 1 = |
|---|---|---|---|---|
| 1 | **North Star alignment** | 25% | Exact target role, archetype matches | Unrelated to target career |
| 2 | **Resume match** | 15% | 90%+ JD requirements covered by `resume.md` | < 40% covered |
| 3 | **Level (senior+)** | 15% | Staff+ scope, decision-making authority | Junior IC, no autonomy |
| 4 | **Estimated comp** | 10% | Top quartile of market for role + location | Below market or no signal |
| 5 | **Growth trajectory** | 10% | Clear path to next level within 12–18 months | Dead end or unclear |
| 6 | **Remote quality** | 5% | Full async remote, no surveillance | On-site only with no flexibility |
| 7 | **Company reputation** | 5% | Top employer signal (Glassdoor 4.5+, strong eng brand) | Red flags (litigation, layoffs, terrible reviews) |
| 8 | **Tech stack modernity** | 5% | Cutting-edge, modern tooling, recent migrations | Heavy legacy, no investment |
| 9 | **Time-to-offer speed** | 5% | Process closes in 2–4 weeks | 6+ months, unclear timeline |
| 10 | **Cultural signal** | 5% | Builder culture, async-first, high autonomy | Bureaucratic, micromanagement signals |

**Weighted score** = `Σ(score_i × weight_i)`. Result is on a 0–5 scale.

## Per-offer table

For each offer:

```markdown
### {Company} — {Role} ({URL or Report #})

| Dim | Score | Notes |
|---|---|---|
| North Star alignment | 5/5 | Exact target archetype |
| Resume match | 4/5 | 80% requirements covered, missing X |
| Level | 4/5 | Senior, possible Staff at next review |
| Comp | 4/5 | Levels.fyi p75 ~$X total |
| Growth | 3/5 | Unclear path to Staff, last promo was 18 months ago |
| Remote | 5/5 | Full async, async docs culture |
| Reputation | 4/5 | Glassdoor 4.2, strong eng brand |
| Tech stack | 5/5 | Modern Go + Postgres + Kubernetes |
| Speed | 4/5 | 4-week process based on Blind reports |
| Culture | 4/5 | Builder-first per CTO interviews |
| **Weighted** | **4.4 / 5** | |
```

## Final ranking + recommendation

```markdown
## Ranking

| Rank | Company | Role | Weighted score | One-line take |
|---|---|---|---|---|
| 1 | Acme | Senior Backend | 4.6 | Best comp + growth, archetype-perfect |
| 2 | Globex | Staff Platform | 4.4 | Top tech, slightly below comp target |
| 3 | Hooli | Senior SRE | 3.9 | Strong company, weaker level fit |

## Recommendation

**Acme** is the strongest fit. Apply first. Use the Globex offer as leverage if Acme negotiates.

If you only have time for two: drop Hooli — the level mismatch will be a downstream blocker.

## Time-to-offer considerations

- Acme: 4-week process → start now.
- Globex: 6-week process → start in week 2 to align timing.
- Hooli: unknown → ask in the recruiter call.

## Negotiation leverage

If you get an offer from Globex first → use comp data from Acme's posting (Levels.fyi range) to push Globex up. Don't bluff offers you don't have.
```

## Save the comparison

Write the comparison to `reports/compare-{YYYY-MM-DD}-{shortname}.md` so the user can refer back.
