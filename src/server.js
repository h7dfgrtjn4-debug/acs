import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync } from 'node:fs';
import { timingSafeEqual } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import {
  NullTransport,
  ValidationError,
  acknowledge,
  createBooking,
  dispatchPending,
} from './service.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MAX_BODY = 10 * 1024;

function json(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('bad json'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function tokenMatches(header, expected) {
  const given = Buffer.from((header || '').replace(/^Bearer\s+/i, ''));
  const want = Buffer.from(expected);
  return given.length === want.length && timingSafeEqual(given, want);
}

// config: { priceText, retentionText, staffToken }. Empty values mean "not decided yet".
export function createApp({ db, transport = new NullTransport(), config = {} }) {
  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    try {
      if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
        const html = await readFile(join(ROOT, 'public', 'index.html'));
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        res.end(html);
        return;
      }

      if (req.method === 'GET' && pathname === '/api/config') {
        json(res, 200, {
          priceText: config.priceText || null,
          retentionText: config.retentionText || null,
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/bookings') {
        const body = await readJson(req);
        let booking;
        try {
          booking = createBooking(db, body);
        } catch (err) {
          if (err instanceof ValidationError) {
            json(res, 422, { error: 'invalid', fields: err.fields });
            return;
          }
          // Storage failed: say so. Never report a request as received.
          json(res, 503, { error: 'unavailable' });
          return;
        }
        // The request is stored. A failed staff notification is retried later
        // and must not turn a stored request into an error for the customer.
        dispatchPending(db, transport).catch(() => {});
        json(res, booking.duplicate ? 200 : 201, {
          caseId: booking.caseId,
          status: 'received',
          confirmed: false,
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/staff/ack') {
        if (!config.staffToken) {
          json(res, 503, { error: 'staff_ack_not_configured' });
          return;
        }
        if (!tokenMatches(req.headers.authorization, config.staffToken)) {
          json(res, 401, { error: 'unauthorized' });
          return;
        }
        const body = await readJson(req);
        const { result } = acknowledge(db, body?.caseId);
        json(res, result === 'not_found' ? 404 : 200, { result });
        return;
      }

      json(res, 404, { error: 'not_found' });
    } catch (err) {
      json(res, err.status || 500, { error: err.status ? 'bad_request' : 'internal' });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dbPath = process.env.DB_PATH || join(ROOT, 'data', 'bookings.sqlite');
  mkdirSync(dirname(dbPath), { recursive: true });
  const app = createApp({
    db: openDb(dbPath),
    config: {
      priceText: process.env.PRICE_TEXT,
      retentionText: process.env.RETENTION_TEXT,
      staffToken: process.env.STAFF_TOKEN,
    },
  });
  const port = Number(process.env.PORT || 3000);
  app.listen(port, '127.0.0.1', () => {
    console.log(`ชุดทดลองรับคำขอจองคิว: http://127.0.0.1:${port}`);
  });
}
