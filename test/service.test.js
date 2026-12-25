import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';
import {
  MAX_ATTEMPTS,
  NullTransport,
  ValidationError,
  acknowledge,
  bangkokDay,
  createBooking,
  dispatchPending,
} from '../src/service.js';

const valid = (over = {}) => ({
  name: 'คุณทดสอบ',
  contact: 'line: test-only',
  topic: 'เรื่องงาน',
  preferredTime: 'เสาร์บ่าย',
  consent: true,
  idempotencyKey: 'key-00000001',
  ...over,
});
const count = (db, table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
const at = new Date('2026-12-25T03:00:00Z');

test('stores a request and returns a case ID in SOP format', () => {
  const db = openDb();
  const r = createBooking(db, valid(), at);
  assert.equal(r.caseId, 'ARI-20261225-001');
  assert.equal(r.duplicate, false);
  assert.equal(count(db, 'bookings'), 1);
  assert.equal(count(db, 'outbox'), 1);
});

test('numbers cases per day and dates them in Thai time', () => {
  const db = openDb();
  createBooking(db, valid({ idempotencyKey: 'key-aaaaaaa1' }), at);
  assert.equal(createBooking(db, valid({ idempotencyKey: 'key-aaaaaaa2' }), at).caseId, 'ARI-20261225-002');
  // 18:30 UTC on the 25th is already the 26th in Bangkok.
  const late = new Date('2026-12-25T18:30:00Z');
  assert.equal(bangkokDay(late), '20261226');
  assert.equal(createBooking(db, valid({ idempotencyKey: 'key-aaaaaaa3' }), late).caseId, 'ARI-20261226-001');
});

test('a repeated submission returns the same case and creates nothing new', () => {
  const db = openDb();
  const first = createBooking(db, valid(), at);
  const again = createBooking(db, valid({ topic: 'แก้ข้อความ' }), at);
  assert.equal(again.caseId, first.caseId);
  assert.equal(again.duplicate, true);
  assert.equal(count(db, 'bookings'), 1);
  assert.equal(count(db, 'outbox'), 1);
});

test('rejects missing, blank and invisible-only values', () => {
  const db = openDb();
  const bad = [
    { name: '' },
    { name: '   ' },
    { name: '\u200b\ufeff' },
    { contact: 'ab' },
    { topic: undefined },
    { topic: 'x'.repeat(501) },
    { consent: false },
    { consent: 'true' },
    { idempotencyKey: '' },
    { idempotencyKey: '\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b' },
    { preferredTime: 'x'.repeat(201) },
  ];
  for (const over of bad) {
    assert.throws(() => createBooking(db, valid(over), at), ValidationError, JSON.stringify(over));
  }
  assert.throws(() => createBooking(db, null, at), ValidationError);
  assert.equal(count(db, 'bookings'), 0);
  assert.equal(count(db, 'outbox'), 0);
});

test('rolls back the request when the staff queue cannot be written', () => {
  const db = openDb();
  db.exec('DROP TABLE outbox');
  assert.throws(() => createBooking(db, valid(), at));
  assert.equal(count(db, 'bookings'), 0);
  assert.equal(count(db, 'day_counter'), 0);
});

test('staff notification carries the case ID only', async () => {
  const db = openDb();
  const { caseId } = createBooking(db, valid(), at);
  const transport = new NullTransport();
  assert.deepEqual(await dispatchPending(db, transport, at), { sent: 1, retry: 0, failed: 0 });
  assert.deepEqual(transport.sent, [{ caseId }]);
  // Already sent: a second pass sends nothing.
  await dispatchPending(db, transport, at);
  assert.equal(transport.sent.length, 1);
});

test('retries a failing notification a limited number of times', async () => {
  const db = openDb();
  const { caseId } = createBooking(db, valid(), at);
  let calls = 0;
  const broken = { send: async () => { calls += 1; throw new Error('down'); } };
  for (let i = 0; i < MAX_ATTEMPTS + 2; i += 1) await dispatchPending(db, broken, at);
  assert.equal(calls, MAX_ATTEMPTS);
  const row = db.prepare('SELECT status, attempts FROM outbox WHERE case_id = ?').get(caseId);
  assert.deepEqual({ ...row }, { status: 'failed', attempts: MAX_ATTEMPTS });
});

test('staff ACK closes the queue once; repeats and unknown cases change nothing', async () => {
  const db = openDb();
  const { caseId } = createBooking(db, valid(), at);
  await dispatchPending(db, new NullTransport(), at);
  assert.equal(acknowledge(db, caseId, at).result, 'acknowledged');
  assert.equal(acknowledge(db, caseId, at).result, 'already_acknowledged');
  assert.equal(acknowledge(db, 'ARI-20261225-999', at).result, 'not_found');
  assert.equal(acknowledge(db, "x' OR 1=1 --", at).result, 'not_found');
  assert.equal(acknowledge(db, undefined, at).result, 'not_found');
  assert.equal(db.prepare('SELECT status FROM bookings WHERE case_id = ?').get(caseId).status, 'acknowledged');
});
