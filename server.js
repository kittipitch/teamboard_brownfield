// TeamBoard — Retro Board (Brownfield Edition)
// Used in: S7 (Brownfield Discovery) + S8 (SDD Execution on Internal Code)
//
// NOTE: This codebase intentionally ships with brownfield issues:
//   - Inconsistent naming (camelCase vs snake_case)
//   - Missing tests
//   - Bugs in vote endpoint (double-counting)
//   - Missing pagination on /cards (will hurt at scale)
//   - Dead code (see oldCardSerializer below)
//   - Missing /cards/:id PATCH route (feature request from PM)
//   - Hardcoded column list (technical debt)
//
// Teams use /gsd-map-codebase to discover these, then ship fixes via SDD.

const express = require('express');
const path = require('path');
const { Database } = require('bun:sqlite');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ──────────────────────────────────────────────────────────────────────────
// Database setup (in-memory for workshop simplicity)
// ──────────────────────────────────────────────────────────────────────────
const db = new Database(':memory:');

db.exec(`
  CREATE TABLE boards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id INTEGER NOT NULL,
    column_name TEXT NOT NULL,
    text TEXT NOT NULL,
    author TEXT,
    votes INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (board_id) REFERENCES boards(id)
  );
`);

// Seed one default board
const now = new Date().toISOString();
db.prepare("INSERT INTO boards (name, created_at) VALUES (?, ?)").run('Sprint 42 Retro', now);
const seedBoardId = 1;
const seedCards = [
  ['went_well', 'Sprint planning was clear', 'alice'],
  ['went_well', 'Tests caught 2 bugs early', 'bob'],
  ['needs_work', 'Standups ran 30+ min', 'carol'],
  ['needs_work', 'PR reviews still slow', 'dave'],
  ['action', 'Time-box standups to 15 min', 'alice'],
];
for (const [col, text, author] of seedCards) {
  db.prepare("INSERT INTO cards (board_id, column_name, text, author, votes, created_at) VALUES (?, ?, ?, ?, 0, ?)")
    .run(seedBoardId, col, text, author, now);
}

// ──────────────────────────────────────────────────────────────────────────
// Hardcoded column list — TECH DEBT: should be configurable per board
// ──────────────────────────────────────────────────────────────────────────
const VALID_COLUMNS = ['went_well', 'needs_work', 'action'];

// ──────────────────────────────────────────────────────────────────────────
// DEAD CODE — used by old v0.5 UI, never called now. Should be removed.
// ──────────────────────────────────────────────────────────────────────────
function oldCardSerializer(card) {
  return {
    cardId: card.id,
    boardId: card.board_id,
    cardText: card.text,
    voteCount: card.votes
  };
}

// ──────────────────────────────────────────────────────────────────────────
// Health check
// ──────────────────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: '0.7.3', timestamp: new Date().toISOString() });
});

// ──────────────────────────────────────────────────────────────────────────
// Boards
// ──────────────────────────────────────────────────────────────────────────
app.get('/boards', (req, res) => {
  const rows = db.prepare('SELECT * FROM boards ORDER BY id').all();
  res.json(rows);
});

app.post('/boards', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare("INSERT INTO boards (name, created_at) VALUES (?, ?)").run(name, new Date().toISOString());
  res.status(201).json({ id: result.lastInsertRowid, name });
});

// ──────────────────────────────────────────────────────────────────────────
// Cards — BUG: no pagination, will return all rows even at 10k+ scale
// ──────────────────────────────────────────────────────────────────────────
app.get('/boards/:boardId/cards', (req, res) => {
  const boardId = parseInt(req.params.boardId);
  const rows = db.prepare('SELECT * FROM cards WHERE board_id = ? ORDER BY votes DESC, id ASC').all(boardId);
  res.json(rows);
});

app.post('/boards/:boardId/cards', (req, res) => {
  const boardId = parseInt(req.params.boardId);
  const { column_name, text, author } = req.body;
  if (!text) return res.status(400).json({ error: 'text required' });
  if (!VALID_COLUMNS.includes(column_name)) {
    return res.status(400).json({ error: `column_name must be one of ${VALID_COLUMNS.join(', ')}` });
  }
  const result = db.prepare(
    "INSERT INTO cards (board_id, column_name, text, author, votes, created_at) VALUES (?, ?, ?, ?, 0, ?)"
  ).run(boardId, column_name, text, author || 'anonymous', new Date().toISOString());
  const card = db.prepare('SELECT * FROM cards WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(card);
});

// ──────────────────────────────────────────────────────────────────────────
// BUG: vote endpoint has no idempotency — same user can vote infinite times
// Also: doesn't track WHO voted, so we can't undo
// ──────────────────────────────────────────────────────────────────────────
app.post('/cards/:id/vote', (req, res) => {
  const id = parseInt(req.params.id);
  const card = db.prepare('SELECT * FROM cards WHERE id = ?').get(id);
  if (!card) return res.status(404).json({ error: 'card not found' });
  db.prepare('UPDATE cards SET votes = votes + 1 WHERE id = ?').run(id);
  const updated = db.prepare('SELECT * FROM cards WHERE id = ?').get(id);
  res.json(updated);
});

// ──────────────────────────────────────────────────────────────────────────
// MISSING: PATCH /cards/:id  (edit card text)  — PM filed this as TB-142
// MISSING: DELETE /cards/:id (remove card)     — PM filed this as TB-143
// MISSING: export endpoint (CSV/JSON)          — PM filed this as TB-150
// ──────────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`TeamBoard (brownfield) running on http://localhost:${PORT}`);
});
