# TeamBoard — Brownfield Edition

A retrospective board ("retro board") web app used as the brownfield base for the
**AI-Accelerated Software Development Workshop** (Driessen variant).

**Used in**:
- **S7: Brownfield Discovery & Spec Workshop** — practice `/gsd-map-codebase`, identify bugs/features
- **S8: SDD Execution on Internal Code** — ship a fix or feature using the SDD workflow

> If you have access to your own internal codebase, prefer that. This repo is the
> safety-net practice target when corp access or VPN issues block real systems.

## What's a retro board?

After each sprint, an Agile team runs a **retrospective meeting** — usually 30-60 min — to
review what just happened. The team writes short cards into three columns:

| Column            | What goes in it                       |
|:------------------|:--------------------------------------|
| What went well    | wins to repeat next sprint            |
| What needs work   | friction, blockers, things that hurt  |
| Action items      | concrete commitments for next sprint  |

Teammates vote on cards to surface what matters most. TeamBoard is a tiny web app that
runs the meeting.

## Quick Start

```bash
bun install
bun server.js
# Open http://localhost:3000
```

## Planted Brownfield Issues (for the workshop)

This codebase intentionally ships with the following debt — teams discover these via
`/gsd-map-codebase`, write a SPEC.md for one of them, then ship a fix in S8.

| Tag    | Issue                                                          | Type            |
|:-------|:---------------------------------------------------------------|:----------------|
| TB-101 | Vote endpoint has no idempotency (one user can vote infinitely) | Bug             |
| TB-110 | `GET /boards/:id/cards` returns all rows, no pagination         | Perf / Bug      |
| TB-120 | `oldCardSerializer` is dead code, never called                  | Tech Debt       |
| TB-130 | Column list `VALID_COLUMNS` is hardcoded, not per-board         | Tech Debt       |
| TB-142 | `PATCH /cards/:id` missing (edit card text)                     | Missing Feature |
| TB-143 | `DELETE /cards/:id` missing                                     | Missing Feature |
| TB-150 | No export endpoint (CSV/JSON)                                   | Missing Feature |
| TB-160 | No tests anywhere                                               | Tech Debt       |

## Workshop Flow

```
S7 (90 min):
  1. Clone + bun install + bun server.js → verify it works
  2. /gsd-map-codebase → produce ARCH.md
  3. Pick ONE ticket (TB-101..TB-160) per team
  4. Write SPEC.md → critique with AI → commit draft

S8 (90 min):
  1. Fresh-eyes review across teams
  2. Spec freeze + git commit
  3. /gsd-import --from SPEC.md
  4. Execute Phase 1 → verify → atomic commit
```
