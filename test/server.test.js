import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';
import { createApp } from '../src/server.js';
import { NullTransport } from '../src/service.js';

async function start(options = {}) {
  const db = options.db || openDb();
  const transport = options.transport || new NullTransport();
  const app = createApp({ db, transport, config: options.config || {} });
  await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${app.address().port}`;
  const post = (path, body, headers = {}) =>
    fetch(base + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  return { db, transport, base, post, close: () => new Promise((r) => app.close(r)) };
}

const valid = {
  name: 'คุณทดสอบ',
  contact: 'line: test-only',
  topic: 'เรื่องงาน',
  consent: true,
  idempotencyKey: 'key-http-0001',
};

test('serves the form with the privacy consent and the not-confirmed wording', async () => {
  const s = await start();
  const html = await (await fetch(s.base + '/')).text();
  assert.match(html, /เพื่อประสานนัดหมายเท่านั้น/);
  assert.match(html, /ยังไม่ใช่คิวที่ยืนยัน/);
  await s.close();
});

test('shows no price until one is approved, then shows the approved text', async () => {
  const a = await start();
  assert.equal((await (await fetch(a.base + '/api/config')).json()).priceText, null);
  await a.close();
  const b = await start({ config: { priceText: 'ข้อความราคาที่อนุมัติแล้ว' } });
  assert.equal((await (await fetch(b.base + '/api/config')).json()).priceText, 'ข้อความราคาที่อนุมัติแล้ว');
  await b.close();
});

test('accepts a request, queues staff notification, and is safe to resend', async () => {
  const s = await start();
  const first = await s.post('/api/bookings', valid);
  assert.equal(first.status, 201);
  const body = await first.json();
  assert.match(body.caseId, /^ARI-\d{8}-001$/);
  assert.equal(body.confirmed, false);
  const again = await s.post('/api/bookings', valid);
  assert.equal(again.status, 200);
  assert.equal((await again.json()).caseId, body.caseId);
  assert.deepEqual(s.transport.sent, [{ caseId: body.caseId }]);
  await s.close();
});

test('returns field messages for an invalid request and stores nothing', async () => {
  const s = await start();
  const res = await s.post('/api/bookings', { ...valid, name: ' ', consent: false });
  assert.equal(res.status, 422);
  const { fields } = await res.json();
  assert.ok(fields.name && fields.consent);
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM bookings').get().n, 0);
  await s.close();
});

test('never reports success when storage is unavailable', async () => {
  const db = openDb();
  db.exec('DROP TABLE outbox');
  const s = await start({ db });
  const res = await s.post('/api/bookings', valid);
  assert.equal(res.status, 503);
  assert.equal((await res.json()).caseId, undefined);
  await s.close();
});

test('still accepts the request when staff notification is down', async () => {
  const s = await start({ transport: { send: async () => { throw new Error('down'); } } });
  const res = await s.post('/api/bookings', valid);
  assert.equal(res.status, 201);
  await s.close();
});

test('rejects malformed and oversized bodies', async () => {
  const s = await start();
  assert.equal((await s.post('/api/bookings', '{not json')).status, 400);
  const big = await s.post('/api/bookings', { ...valid, topic: 'x'.repeat(20000) }).catch(() => null);
  assert.ok(big === null || big.status === 413);
  await s.close();
});

test('staff ACK needs a configured token and the right one', async () => {
  const off = await start();
  assert.equal((await off.post('/api/staff/ack', { caseId: 'ARI-20261225-001' })).status, 503);
  await off.close();

  const s = await start({ config: { staffToken: 'test-token-not-a-secret' } });
  const { caseId } = await (await s.post('/api/bookings', valid)).json();
  assert.equal((await s.post('/api/staff/ack', { caseId })).status, 401);
  assert.equal((await s.post('/api/staff/ack', { caseId }, { authorization: 'Bearer wrong' })).status, 401);
  const auth = { authorization: 'Bearer test-token-not-a-secret' };
  assert.equal((await (await s.post('/api/staff/ack', { caseId }, auth)).json()).result, 'acknowledged');
  assert.equal((await (await s.post('/api/staff/ack', { caseId }, auth)).json()).result, 'already_acknowledged');
  assert.equal((await s.post('/api/staff/ack', { caseId: 'ARI-20261225-999' }, auth)).status, 404);
  await s.close();
});
