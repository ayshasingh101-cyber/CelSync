// Private: Autopilot results for the CelSync app (access code required).
// GET /api/data                 -> { state, config, engagement }
// GET /api/data?doc=research&id=COMPANY_ID  -> research document
// GET /api/data?doc=deck&id=DECK_ID         -> deck
const L = require('./_lib.js');
module.exports = async (req, res) => {
  if (req.method !== 'GET') return L.send(res, 405, { error: 'Use GET.' });
  if (!L.requireAuth(req, res)) return;
  const q = L.query(req);
  try {
    if (q.doc) {
      if (!L.safeId(q.id) || !['research', 'deck'].includes(q.doc)) return L.send(res, 400, { error: 'Bad document id.' });
      const d = L.vaultRead(`${q.doc === 'deck' ? 'decks' : 'research'}/${q.id}.enc`);
      return d ? L.send(res, 200, { data: d }) : L.send(res, 404, { error: 'Not found.' });
    }
    const state = L.vaultRead('state.enc') || { companies: [], mail: [], activity: [], tasks: [], runs: [] };
    const [config, engagement] = await Promise.all([L.getConfig(), q.engagement === '0' ? {} : L.engagement(q.since).catch(e => ({ _error: e.message }))]);
    return L.send(res, 200, { state, config, engagement, deployedAt: process.env.VERCEL_GIT_COMMIT_SHA || '' });
  } catch (e) { return L.send(res, e.status || 500, { error: e.message }); }
};
