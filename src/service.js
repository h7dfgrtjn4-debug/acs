import { transaction } from './db.js';

export const MAX_ATTEMPTS = 3;

export class ValidationError extends Error {
  constructor(fields) {
    super('invalid booking request');
    this.fields = fields;
  }
}

// Control and zero-width characters make blank-looking values pass a naive trim.
const INVISIBLE = /[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202f\u2060\ufeff]/g;

function clean(value, max) {
  if (typeof value !== 'string') return null;
  const text = value.replace(INVISIBLE, ' ').trim();
  return text.length > 0 && text.length <= max ? text : null;
}

export function validate(input) {
  const src = input && typeof input === 'object' ? input : {};
  const fields = {};
  const name = clean(src.name, 80);
  const contact = clean(src.contact, 120);
  const topic = clean(src.topic, 500);
  const idemKey = clean(src.idempotencyKey, 100);
  let preferredTime = '';
  if (src.preferredTime !== undefined && src.preferredTime !== '') {
    preferredTime = clean(src.preferredTime, 200);
    if (preferredTime === null) fields.preferredTime = 'ระบุช่วงเวลาไม่เกิน 200 ตัวอักษร';
  }
  if (!name) fields.name = 'กรุณาใส่ชื่อเรียก';
  if (!contact || contact.length < 3) fields.contact = 'กรุณาใส่ช่องทางติดต่อกลับ';
  if (!topic) fields.topic = 'กรุณาบอกเรื่องที่สนใจ';
  if (!idemKey || idemKey.length < 8) fields.idempotencyKey = 'รหัสกันส่งซ้ำไม่ถูกต้อง';
  if (src.consent !== true) fields.consent = 'กรุณายอมรับการใช้ข้อมูลเพื่อประสานนัดหมาย';
  if (Object.keys(fields).length > 0) throw new ValidationError(fields);
  return { name, contact, topic, preferredTime, idemKey };
}

// Case IDs follow the reception SOP: ARI-YYYYMMDD-NNN, dated in Thai time.
export function bangkokDay(now) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' })
    .format(now)
    .replaceAll('-', '');
}

export function createBooking(db, input, now = new Date()) {
  const v = validate(input);
  const iso = now.toISOString();
  return transaction(db, () => {
    const existing = db
      .prepare('SELECT case_id FROM bookings WHERE idem_key = ?')
      .get(v.idemKey);
    if (existing) return { caseId: existing.case_id, duplicate: true };

    const day = bangkokDay(now);
    db.prepare(
      `INSERT INTO day_counter (day, last) VALUES (?, 1)
       ON CONFLICT(day) DO UPDATE SET last = last + 1`,
    ).run(day);
    const { last } = db.prepare('SELECT last FROM day_counter WHERE day = ?').get(day);
    const caseId = `ARI-${day}-${String(last).padStart(3, '0')}`;

    db.prepare(
      `INSERT INTO bookings
         (case_id, idem_key, name, contact, topic, preferred_time, consent_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(caseId, v.idemKey, v.name, v.contact, v.topic, v.preferredTime, iso, iso);
    db.prepare('INSERT INTO outbox (case_id, updated_at) VALUES (?, ?)').run(caseId, iso);
    return { caseId, duplicate: false };
  });
}

// Sends only the case ID to staff. Never the name, contact or topic.
export async function dispatchPending(db, transport, now = new Date()) {
  const rows = db
    .prepare("SELECT case_id FROM outbox WHERE status = 'pending' AND attempts < ?")
    .all(MAX_ATTEMPTS);
  const summary = { sent: 0, retry: 0, failed: 0 };
  for (const { case_id: caseId } of rows) {
    const iso = now.toISOString();
    let ok = false;
    try {
      await transport.send({ caseId });
      ok = true;
    } catch {
      ok = false;
    }
    if (ok) {
      db.prepare(
        "UPDATE outbox SET status = 'sent', attempts = attempts + 1, updated_at = ? WHERE case_id = ?",
      ).run(iso, caseId);
      summary.sent += 1;
    } else {
      db.prepare(
        `UPDATE outbox
            SET attempts = attempts + 1,
                status = CASE WHEN attempts + 1 >= ? THEN 'failed' ELSE 'pending' END,
                updated_at = ?
          WHERE case_id = ?`,
      ).run(MAX_ATTEMPTS, iso, caseId);
      const { status } = db.prepare('SELECT status FROM outbox WHERE case_id = ?').get(caseId);
      summary[status === 'failed' ? 'failed' : 'retry'] += 1;
    }
  }
  return summary;
}

// Staff confirm they have seen the case. Repeating an ACK changes nothing.
export function acknowledge(db, caseId, now = new Date()) {
  if (typeof caseId !== 'string' || !/^ARI-\d{8}-\d{3,}$/.test(caseId)) {
    return { result: 'not_found' };
  }
  return transaction(db, () => {
    const row = db.prepare('SELECT status FROM outbox WHERE case_id = ?').get(caseId);
    if (!row) return { result: 'not_found' };
    if (row.status === 'acked') return { result: 'already_acknowledged' };
    const iso = now.toISOString();
    db.prepare("UPDATE outbox SET status = 'acked', updated_at = ? WHERE case_id = ?").run(
      iso,
      caseId,
    );
    db.prepare("UPDATE bookings SET status = 'acknowledged' WHERE case_id = ?").run(caseId);
    return { result: 'acknowledged' };
  });
}

// Default transport: delivers nowhere, records what it was asked to send.
export class NullTransport {
  constructor() {
    this.sent = [];
  }
  async send(message) {
    this.sent.push(message);
  }
}
