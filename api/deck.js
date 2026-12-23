// Public: one pitch deck by its private link id, for the /d/<id> page. Only the deck itself is returned.
const L = require('./_lib.js');
module.exports = async (req, res) => {
  if (req.method !== 'GET') return L.send(res, 405, { error: 'Use GET.' });
  const id = L.deckIdFor(L.query(req).id);
  if (!id) return L.send(res, 404, { error: 'This deck link is not valid.' });
  try {
    const d = L.vaultRead(`decks/${id}.enc`);
    if (!d) return L.send(res, 404, { error: 'This deck link is not valid or has been removed.' });
    const { companyId, research, ...deck } = d;
    return L.send(res, 200, { id, data: deck }, { 'X-Robots-Tag': 'noindex' });
  } catch (e) { return L.send(res, e.status || 500, { error: 'The deck could not be opened right now.' }); }
};
