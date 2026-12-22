// Private: Autopilot settings, add-company queue, stop list and pipeline overrides (access code required).
// GET  /api/autopilot            -> { config, engagement }   (Autopilot runs read this before working)
// POST /api/autopilot { op, ... } -> { config }
//   op: 'config'   { config: {active, daily, sources, icp, followups} }
//       'queue'    { add: [{name, website, notes}] }
//       'unqueue'  { id }
//       'stop'     { value }      (domain or email Autopilot must never contact again)
//       'unstop'   { value }
//       'override' { id, stage }  (stage you set in CelSync; Autopilot respects it)
//       'runNow'   { countries: ['AT'], count }  find leads in these countries at the next hourly check
//                  { cancel: true }
const crypto = require('crypto');
const L = require('./_lib.js');
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
module.exports = async (req, res) => {
  if (!L.requireAuth(req, res)) return;
  try {
    if (req.method === 'GET') {
      const q = L.query(req);
      const [config, engagement] = await Promise.all([L.getConfig(), q.engagement === '0' ? {} : L.engagement(q.since).catch(e => ({ _error: e.message }))]);
      return L.send(res, 200, { config, engagement });
    }
    if (req.method !== 'POST') return L.send(res, 405, { error: 'Use GET or POST.' });
    const b = await L.body(req), c = await L.getConfig();
    if (b.op === 'config') {
      const n = b.config || {};
      if (typeof n.active === 'boolean') c.active = n.active;
      if (n.daily != null) c.daily = Math.max(0, Math.min(50, Math.round(+n.daily) || 0));
      if (n.sources) ['list', 'meta', 'hunter'].forEach(k => { if (typeof n.sources[k] === 'boolean') c.sources[k] = n.sources[k]; });
      if (n.icp) ['industries', 'cities', 'roles'].forEach(k => { if (Array.isArray(n.icp[k])) c.icp[k] = n.icp[k].map(x => clean(x, 60)).filter(Boolean).slice(0, 30); });
      if (n.icp && n.icp.size != null) c.icp.size = clean(n.icp.size, 60);
      if (Array.isArray(n.cc)) c.cc = n.cc.map(x => clean(x, 120).toLowerCase()).filter(x => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)).slice(0, 5);
      if (Array.isArray(n.countries)) {
        const seen = new Set();
        const L2 = n.countries.map(x => ({ code: clean(x.code, 2).toUpperCase(), name: clean(x.name, 60), mode: x.mode === 'draft' ? 'draft' : 'send', lang: clean(x.lang, 30) || 'English', industries: clean(x.industries, 200) }))
          .filter(x => /^[A-Z]{2}$/.test(x.code) && x.name && !seen.has(x.code) && seen.add(x.code)).slice(0, 40);
        if (L2.length) c.countries = L2;
      }
      if (n.followups) ['fu1', 'fu2', 'last'].forEach(k => { if (n.followups[k] != null) c.followups[k] = Math.max(1, Math.min(60, Math.round(+n.followups[k]) || c.followups[k])); });
    } else if (b.op === 'queue') {
      (Array.isArray(b.add) ? b.add : []).slice(0, 100).forEach(x => {
        const name = clean(x.name, 120); if (!name) return;
        if (c.queue.some(q => q.name.toLowerCase() === name.toLowerCase())) return;
        c.queue.push({ id: 'q' + crypto.randomBytes(5).toString('hex'), name, website: clean(x.website, 200), notes: clean(x.notes, 500), mode: x.mode === 'research' ? 'research' : 'full', at: new Date().toISOString() });
      });
      c.queue = c.queue.slice(-300);
    } else if (b.op === 'unqueue') {
      c.queue = c.queue.filter(q => q.id !== b.id);
    } else if (b.op === 'stop' || b.op === 'unstop') {
      const v = clean(b.value, 200).toLowerCase(); if (!v) return L.send(res, 400, { error: 'Nothing to stop.' });
      c.stop = c.stop.filter(x => x !== v); if (b.op === 'stop') c.stop.push(v);
    } else if (b.op === 'override') {
      if (!L.safeId(b.id)) return L.send(res, 400, { error: 'Bad company id.' });
      if (b.stage) c.overrides[b.id] = { stage: clean(b.stage, 20), at: new Date().toISOString() }; else delete c.overrides[b.id];
    } else if (b.op === 'runNow') {
      if (b.cancel) c.runNow = null;
      else {
        const codes = (Array.isArray(b.countries) ? b.countries : []).map(x => clean(x, 2).toUpperCase()).filter(x => c.countries.some(y => y.code === x));
        if (!codes.length) return L.send(res, 400, { error: 'Add the country first.' });
        c.runNow = { id: 'rq' + crypto.randomBytes(5).toString('hex'), countries: codes, count: Math.max(1, Math.min(20, Math.round(+b.count) || 10)), at: new Date().toISOString() };
      }
    } else return L.send(res, 400, { error: 'Unknown op.' });
    c.updatedAt = new Date().toISOString();
    await L.blobPut('config.json', c);
    return L.send(res, 200, { config: c });
  } catch (e) { return L.send(res, e.status || 500, { error: e.message }); }
};
