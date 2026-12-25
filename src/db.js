import { DatabaseSync } from 'node:sqlite';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS bookings (
  case_id        TEXT PRIMARY KEY,
  idem_key       TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  contact        TEXT NOT NULL,
  topic          TEXT NOT NULL,
  preferred_time TEXT NOT NULL DEFAULT '',
  consent_at     TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'received',
  created_at     TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS outbox (
  case_id    TEXT PRIMARY KEY REFERENCES bookings(case_id),
  status     TEXT NOT NULL DEFAULT 'pending',
  attempts   INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS day_counter (
  day  TEXT PRIMARY KEY,
  last INTEGER NOT NULL
);
`;

export function openDb(path = ':memory:') {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  return db;
}

// Runs fn inside one transaction; any throw rolls everything back.
export function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
