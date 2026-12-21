// Public: records how far a visitor gets through a deck (one record per visit, updated as they move).
const L = require('./_lib.js');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Use POST.' });
  if (L.limited(req, 'track', 90)) return L.send(res, 429, { ok: false });
  const b = await L.body(req);
  const id = String(b.id || ''), sid = String(b.sid || '');
  if (!L.safeId(id) || !L.safeId(sid) || !L.vaultHas(`decks/${id}.enc`)) return L.send(res, 404, { ok: false });
  try {
    const p = `views/${id}/${sid}.json`, now = new Date().toISOString();
    const v = (await L.blobJSON(p, null)) || { deck: id, sid, first: now, updates: 0, slides: {} };
    if (v.updates > 400) return L.send(res, 200, { ok: true });
    const total = Math.max(1, Math.min(40, Math.round(+b.total) || 1));
    v.total = total; v.last = now; v.updates++;
    v.maxSlide = Math.max(v.maxSlide || 0, Math.min(total, Math.round(+b.maxSlide) || 1));
    Object.entries(b.slides || {}).forEach(([k, s]) => { const i = Math.round(+k); if (i >= 1 && i <= total) v.slides[i] = Math.min(3600, Math.round(+s) || 0); });
    v.country = String(req.headers['x-vercel-ip-country'] || v.country || '').slice(0, 4);
    v.city = decodeURIComponent(String(req.headers['x-vercel-ip-city'] || v.city || '')).slice(0, 60);
    v.device = /Mobi/i.test(req.headers['user-agent'] || '') ? 'phone' : 'computer';
    await L.blobPut(p, v);
    return L.send(res, 200, { ok: true });
  } catch (e) { return L.send(res, 200, { ok: false }); }
};
