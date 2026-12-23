// Shared helpers for CelSync server functions.
// - Vault: AES-256-GCM encrypted JSON files in /vault (written by Autopilot runs, readable only with CELSYNC_DATA_KEY).
// - Blob: private Vercel Blob store for settings, the add-company queue, deck views and deck chat.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { put, get, list } = require('@vercel/blob');

function send(res, status, obj, extra) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  if (extra) Object.entries(extra).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(obj));
}
async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; } }
  return await new Promise(r => { let d = ''; req.on('data', c => { d += c; if (d.length > 2e6) req.destroy(); }); req.on('end', () => { try { r(JSON.parse(d || '{}')); } catch (e) { r({}); } }); req.on('error', () => r({})); });
}
function query(req) { try { return Object.fromEntries(new URL(req.url, 'http://x').searchParams); } catch (e) { return {}; } }
function authed(req) {
  const code = process.env.CELSYNC_ACCESS_CODE || '';
  const got = String(req.headers['x-celsync-code'] || query(req).code || '');
  if (!code || got.length !== code.length) return false;
  return crypto.timingSafeEqual(Buffer.from(got), Buffer.from(code));
}
function requireAuth(req, res) {
  if (!process.env.CELSYNC_ACCESS_CODE) { send(res, 503, { error: 'CELSYNC_ACCESS_CODE is not set in Vercel.' }); return false; }
  if (!authed(req)) { send(res, 401, { error: 'Wrong or missing access code. Enter it in Settings → AI.', auth: true }); return false; }
  return true;
}

/* ---------- vault (encrypted files in the repo) ---------- */
const VAULT = path.join(process.cwd(), 'vault');
function key() {
  const k = process.env.CELSYNC_DATA_KEY;
  if (!k) { const e = new Error('CELSYNC_DATA_KEY is not set in Vercel.'); e.status = 503; throw e; }
  return Buffer.from(k, 'base64');
}
function decrypt(txt) {
  const o = JSON.parse(txt);
  const d = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(o.iv, 'base64'));
  d.setAuthTag(Buffer.from(o.tag, 'base64'));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(o.data, 'base64')), d.final()]).toString('utf8'));
}
const safeId = id => /^[A-Za-z0-9_-]{4,64}$/.test(String(id || ''));
function vaultRead(rel) {
  const p = path.join(VAULT, rel);
  if (!p.startsWith(VAULT) || !fs.existsSync(p)) return null;
  return decrypt(fs.readFileSync(p, 'utf8'));
}
const vaultHas = rel => { const p = path.join(VAULT, rel); return p.startsWith(VAULT) && fs.existsSync(p); };

/* ---------- blob ---------- */
async function blobJSON(pathname, fallback) {
  try {
    const r = await get(pathname, { access: 'private', useCache: false });
    if (!r || r.statusCode !== 200) return fallback;
    return JSON.parse(await new Response(r.stream).text());
  } catch (e) { if (e && /not.?found/i.test(e.name + e.message)) return fallback; throw e; }
}
async function blobPut(pathname, obj) {
  return put(pathname, JSON.stringify(obj), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 });
}
async function blobList(prefix, max = 1000) {
  const out = []; let cursor;
  do { const r = await list({ prefix, cursor, limit: 1000 }); out.push(...r.blobs); cursor = r.hasMore ? r.cursor : null; } while (cursor && out.length < max);
  return out;
}

const DEFAULT_CONFIG = {
  active: true, daily: 20,
  sources: { list: true, meta: true, hunter: true },
  icp: { industries: ['D2C brands', 'Fashion & beauty', 'OTT & media', 'Fintech & NBFC', 'Edtech', 'Healthcare', 'Real estate', 'Retail chains', 'Travel & hospitality'], cities: ['India'], size: '11-1000 employees', roles: ['Founder', 'CEO', 'CMO', 'Head of Marketing', 'Growth', 'CRM / Retention', 'Customer Experience'] },
  followups: { fu1: 3, fu2: 7, last: 14 },
  countries: [{ code: 'IN', name: 'India', mode: 'send', lang: 'English', industries: '' }],
  runNow: null,
  cc: ['lalit@celetel.com'],
  queue: [], stop: [], overrides: {}, updatedAt: null
};
async function getConfig() { const c = await blobJSON('config.json', null); return Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_CONFIG)), c || {}); }

/* deck views + chat, summarised per deck */
async function engagement(sinceISO) {
  const [views, chats] = await Promise.all([blobList('views/', 2000), blobList('chat/', 2000)]);
  const since = sinceISO ? new Date(sinceISO) : null;
  const pick = arr => arr.filter(b => !since || new Date(b.uploadedAt) > since).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)).slice(0, 400);
  const read = async arr => (await Promise.all(arr.map(b => blobJSON(b.pathname, null).catch(() => null)))).filter(Boolean);
  const [V, C] = await Promise.all([read(pick(views)), read(pick(chats))]);
  const out = {};
  const slot = id => (out[id] = out[id] || { deck: id, sessions: 0, maxSlide: 0, total: 0, seconds: 0, first: null, last: null, slides: {}, places: [], chats: [] });
  V.forEach(v => {
    const o = slot(v.deck); o.sessions++; o.maxSlide = Math.max(o.maxSlide, v.maxSlide || 0); o.total = v.total || o.total;
    o.seconds += Math.round(Object.values(v.slides || {}).reduce((a, b) => a + b, 0));
    Object.entries(v.slides || {}).forEach(([k, s]) => { o.slides[k] = (o.slides[k] || 0) + s; });
    if (!o.first || v.first < o.first) o.first = v.first; if (!o.last || v.last > o.last) o.last = v.last;
    const pl = [v.city, v.country].filter(Boolean).join(', '); if (pl && !o.places.includes(pl)) o.places.push(pl);
  });
  C.forEach(c => { const o = slot(c.deck); o.chats.push({ sid: c.sid, at: c.last, contact: c.contact || '', messages: (c.messages || []).slice(-30) }); });
  return out;
}

/* simple per-instance rate limit */
const hits = new Map();
function limited(req, bucket, max) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const k = bucket + ':' + ip, now = Date.now(), w = hits.get(k) || [];
  const recent = w.filter(t => now - t < 60000); recent.push(now); hits.set(k, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}

// A deck link is /d/<deck id> or the short /d/<company>-<4 chars>; returns the deck id or ''.
function deckIdFor(x) {
  x = String(x || '');
  if (!safeId(x)) return '';
  if (vaultHas(`decks/${x}.enc`)) return x;
  try { const idx = vaultRead('links.enc') || {}; return idx[x.toLowerCase()] || ''; } catch (e) { return ''; }
}
module.exports = { deckIdFor, send, body, query, authed, requireAuth, vaultRead, vaultHas, safeId, blobJSON, blobPut, blobList, getConfig, DEFAULT_CONFIG, engagement, limited, decrypt };
