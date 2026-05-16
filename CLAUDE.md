# CLAUDE.md — TeamBoard Brownfield

You are working in **TeamBoard**, a small retro-board web app used as the brownfield
target for the AI-Accelerated Software Development workshop (Driessen variant, Day 2).

## Golden Rule

1. NEVER run: `git reset --hard`, `git checkout .`, `git restore .`, `git clean -fd`
2. ALWAYS ask permission before any destructive git operation
3. Preserve original code and logic as much as possible — this is brownfield
4. If you need the original file, use `git show HEAD:filename`

## What this project is

A web app for running sprint retrospectives. Three columns
(*What went well* / *What needs work* / *Action items*), cards, voting.

Stack:
- **Runtime**: Bun
- **Server**: Express.js (`server.js`)
- **DB**: SQLite in-memory (`bun:sqlite`)
- **Frontend**: vanilla HTML + JS in `public/index.html`

## Workshop context

This is the **S7-S8 brownfield base**. The codebase ships with planted issues
(see `README.md` table). Teams pick ONE ticket per session.

When asked to map, fix, or extend this codebase:
1. First read `server.js` end-to-end before proposing changes
2. Prefer **minimum-diff** edits — preserve existing patterns
3. If adding a feature, follow existing route style (camelCase params, snake_case DB cols)
4. Run `curl` to verify endpoints before declaring done

## Quick verification

```bash
bun install
bun server.js
curl http://localhost:3000/health
curl http://localhost:3000/boards
```
