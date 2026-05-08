# Jane Smith

> Senior Backend Engineer with 8 years building production APIs that serve 100K+ users at sub-100ms p99 latency. Sold a SaaS in 2024. Currently focused on observability and applied AI in production systems.

**Email**: jane@example.com
**LinkedIn**: linkedin.com/in/jane-smith
**Portfolio**: https://janesmith.dev
**Location**: San Francisco, CA (open to remote)

---

## Summary

Backend engineer who ships production systems with strong observability instincts. Eight years across two startups (one acquired) and one Fortune 500. Focus on RESTful APIs, distributed systems, and the operational discipline (alerts, runbooks, postmortems) that lets a team sleep at night. Built and sold a B2B SaaS in 2024 that still runs with paying customers.

---

## Experience

### Walmart Global Tech — Senior Software Engineer II
**Bentonville, AR** | 2022 – present

- Designed and shipped the Supplier Notification System used by 100K+ global suppliers. Reduced manual support inquiries by 75% in the first quarter post-launch.
- Built API performance monitoring on Prometheus + Grafana that dropped p99 latency by 40% and cut MTTR from 45 min to 12 min across the supplier platform.
- Led a $1M annual cost-savings project by re-architecting the document workflow service from synchronous calls to event-driven processing on Kafka.
- Mentored 4 mid-level engineers; two have been promoted to Senior in the last 18 months.
- Wrote 14 RFCs and 9 postmortems. The supplier-platform postmortem template is now used by 6 sister teams.

### Acme SaaS Co. (acquired 2024) — Founder & CTO
**Remote** | 2018 – 2024

- Founded and built a B2B SaaS for inventory reconciliation. Grew to $850K ARR with 32 paying customers before acquisition.
- Designed the entire stack: Postgres + TypeScript + Node + React + AWS Lambda. Single-tenant deployments per customer with shared control plane.
- Hired and managed a remote team of 5 (3 engineers, 1 designer, 1 customer success).
- Negotiated and closed the acquisition in Q3 2024. Earned a 2-year earn-out.

### Initech Inc. — Software Engineer → Senior Engineer
**Mountain View, CA** | 2016 – 2018

- Built the order-fulfillment API serving 12K req/s at p99 < 80ms.
- Migrated the legacy MySQL cluster to Postgres + RDS without downtime over 6 weekends. Cut DB cost 35%.
- On-call rotation for the payments service. Authored the runbook now used by the entire payments org (24 engineers).

---

## Projects

### `cache-clarity` — open-source observability tool
**TypeScript, Rust core**

CLI + web dashboard that surfaces cache hit/miss patterns from Redis logs in real time. 1.2K GitHub stars, used by 20+ teams (per inbound DMs). Solves the "I have no idea what my cache is actually doing" problem.

### `cv-santiago` portfolio site (fork)
**Next.js, TailwindCSS**

My personal site at [janesmith.dev](https://janesmith.dev). Forked from cv-santiago, customized for my domain (backend / observability). Includes a writeup of every architecture decision in my career so far.

### `latency-budget` — RFC and reference implementation
**Go**

Wrote an internal RFC at Walmart for a "latency budget" approach to multi-service request tracing. Implemented a reference library in Go that's now used by 6 teams.

---

## Education

### MS Computer Science — Stanford University
2014 – 2016 | Focus: distributed systems, databases.

### BS Computer Science — UC Berkeley
2010 – 2014 | Magna cum laude.

---

## Certifications

- AWS Certified Solutions Architect — Associate (2023, recerted 2025)
- CNCF Certified Kubernetes Application Developer (CKAD) (2024)

---

## Skills

- **Languages**: Go, TypeScript, Python, Rust (read), SQL.
- **Backend**: Postgres, Redis, Kafka, Kubernetes, AWS, Fly.io, Terraform.
- **Observability**: Prometheus, Grafana, OpenTelemetry, Datadog, Sentry.
- **Frontend** (when needed): React, TypeScript, TailwindCSS.
- **Testing**: pytest, Vitest, Playwright, k6 (load), chaos engineering basics.
