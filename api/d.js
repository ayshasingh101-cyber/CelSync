// Public deck page: /d/<id or short link>. Sends the page with the deck already inside, so it opens at once.
const L = require('./_lib.js');
const fs = require('fs'), path = require('path');
let PAGE = null;
module.exports = async (req, res) => {
  if (!PAGE) PAGE = fs.readFileSync(path.join(process.cwd(), 'deck.html'), 'utf8');
  let html = PAGE;
  try {
    const id = L.deckIdFor(L.query(req).id);
    const d = id && L.vaultRead(`decks/${id}.enc`);
    if (d) {
      const { companyId, research, ...deck } = d;
      const js = JSON.stringify({ id, data: deck }).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
      html = html.replace('<script src="/shared/deck-render.js"></script>', () => `<script>window.__DECK=${js}</script><script src="/shared/deck-render.js"></script>`);
      const t = `Celetel × ${String(deck.company || '').replace(/[<>&"]/g, '')}`;
      html = html.replace('<title>Celetel</title>', () => `<title>${t}</title><meta property="og:title" content="${t}"><meta property="og:description" content="A short proposal prepared for ${String(deck.company || 'you').replace(/[<>&"]/g, '')} by Celetel">`);
    }
  } catch (e) { /* the page still loads and shows its own message */ }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.end(html);
};
