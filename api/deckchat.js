// Public: the "Questions or feedback?" chat on a shared deck.
// Every message is saved for Aysha (CelSync shows it). If ANTHROPIC_API_KEY is set, the Celetel assistant answers
// using the deck's content; otherwise the visitor gets a friendly acknowledgement.
const L = require('./_lib.js');
const MODEL = process.env.CELSYNC_CHAT_MODEL || 'claude-haiku-5-5';
const EMAIL = /[A-Z0-9._%+'-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, PHONE = /(\+?\d[\d\s-]{8,14}\d)/;

async function answer(deck, history) {
  const key = process.env.ANTHROPIC_API_KEY; if (!key) return null;
  const sender = deck.sender || 'Aysha Singh, Sales, Celetel · aysha@celetel.com';
  const ctx = JSON.stringify({ company: deck.company, cover: deck.cover, today: deck.today, problem: deck.problem, fit: deck.fit, demos: (deck.demos || []).map(d => ({ topic: d.topic, headline: d.headline, accent: d.accent, steps: d.steps, report: d.report })), options: deck.options, roi: deck.roi, rollout: deck.rollout, next: deck.next }).slice(0, 14000);
  const system = `You are the Celetel assistant on a pitch deck that Celetel prepared for ${deck.company}. The person chatting is most likely someone at ${deck.company} reading the deck.
Celetel is an Indian communications technology company: WhatsApp Business API, RCS, DLT-registered SMS, voice/IVR, email, the CelChat AI chatbot, a shared inbox/CRM dashboard and payment links in chat.
Rules: answer in 1-4 short sentences, warm and plain. Use only the deck content below and the facts above. Never invent prices, discounts, timelines, client names or guarantees: for pricing, contracts or anything you don't know, say ${sender.split(',')[0]} will follow up personally, and ask for their email or phone if they haven't shared it. If they give feedback, thank them and confirm it has been passed on. If they want a call, ask for a good time and their contact. Stay on Celetel and this proposal; politely decline anything else. Plain text only.
<deck>${ctx}</deck>`;
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: MODEL, max_tokens: 400, system, messages: history.map(m => ({ role: m.from === 'them' ? 'user' : 'assistant', content: m.text })) }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return null;
  return (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim() || null;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Use POST.' });
  if (L.limited(req, 'chat', 15)) return L.send(res, 429, { error: 'Please wait a moment before sending another message.' });
  const b = await L.body(req);
  const id = String(b.id || ''), sid = String(b.sid || ''), text = String(b.text || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, 800);
  if (!L.safeId(id) || !L.safeId(sid)) return L.send(res, 404, { error: 'This deck link is not valid.' });
  if (!text) return L.send(res, 400, { error: 'Type a message first.' });
  try {
    const deck = L.vaultRead(`decks/${id}.enc`);
    if (!deck) return L.send(res, 404, { error: 'This deck link is not valid.' });
    const p = `chat/${id}/${sid}.json`, now = new Date().toISOString();
    const c = (await L.blobJSON(p, null)) || { deck: id, sid, first: now, messages: [], company: deck.company || '' };
    if (c.messages.filter(m => m.from === 'them').length >= 25) return L.send(res, 429, { error: 'Thanks for all your messages. Aysha will get back to you directly.' });
    c.messages.push({ from: 'them', text, at: now });
    const e = text.match(EMAIL), ph = text.match(PHONE); if (e || ph) c.contact = [c.contact, e && e[0], ph && ph[0]].filter(Boolean).join(' · ').slice(0, 200);
    const who = (deck.sender || 'Aysha Singh').split(',')[0];
    let reply = null; try { reply = await answer(deck, c.messages.slice(-12)); } catch (x) { reply = null; }
    if (!reply) reply = c.contact ? `Thank you, that's been passed to ${who}, who will get back to you shortly.` : `Thank you, I've passed this to ${who} at Celetel. If you'd like a reply, share your email or phone number here.`;
    c.messages.push({ from: 'celetel', text: reply, at: new Date().toISOString(), ai: !!process.env.ANTHROPIC_API_KEY }); c.last = new Date().toISOString();
    await L.blobPut(p, c);
    return L.send(res, 200, { reply });
  } catch (e) { return L.send(res, 500, { error: 'Your message could not be sent right now. Please try again.' }); }
};
