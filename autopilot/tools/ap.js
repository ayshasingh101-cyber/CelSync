#!/usr/bin/env node
// CelSync Autopilot toolkit. Used by the scheduled Autopilot runs (see autopilot/PLAYBOOK.md).
// All prospect data is stored encrypted in /vault with CELSYNC_DATA_KEY (AES-256-GCM).
//
//   node autopilot/tools/ap.js open                      decrypt state into .ap/state.json
//   node autopilot/tools/ap.js summary                   short overview of companies and today's numbers
//   node autopilot/tools/ap.js known <domain|email|name> exits 0 + prints match if already known or on the stop list
//   node autopilot/tools/ap.js add <company.json>        add a company, prints its id
//   node autopilot/tools/ap.js research <id> <file.json> validate + store research, update company
//   node autopilot/tools/ap.js deck <id> <file.json>     validate + store deck, prints the public deck link
//   node autopilot/tools/ap.js pdf <id> <out.pdf>        render the company's deck to PDF (same design)
//   node autopilot/tools/ap.js sent <id> <mail.json>     record an email sent from Gmail {messageId,threadId,kind,subject,to}
//   node autopilot/tools/ap.js due                       follow-ups due now (JSON)
//   node autopilot/tools/ap.js contacts                  every contact email + domain Autopilot has written to (JSON)
//   node autopilot/tools/ap.js stage <id> <stage> [note] replied | meeting | lost | bounced | stopped | contacted
//   node autopilot/tools/ap.js task <id> <title>         add a task for Aysha in CelSync
//   node autopilot/tools/ap.js log <id> <text>           add a timeline note
//   node autopilot/tools/ap.js contact <id> <json>       replace the main contact {name,role,email}
//   node autopilot/tools/ap.js queue-done <queueId> [id] mark a CelSync queue item as handled
//   node autopilot/tools/ap.js config <config.json>      save the settings fetched from /api/autopilot for this run
//   node autopilot/tools/ap.js run-start <slot> [reqId]  begin a run log (reqId: a 'Find leads now' request)
//   node autopilot/tools/ap.js hold <id> <mail.json>     keep an intro to send later from aysha@celetel.com
//   node autopilot/tools/ap.js held-list                 intros waiting to be sent
//   node autopilot/tools/ap.js pending                   prints the 'Find leads now' request still to do, or NONE
//   node autopilot/tools/ap.js drafted <id> <mail.json>  record an intro saved as a Gmail draft (opt-in countries)
//   node autopilot/tools/ap.js run-end <summary.json>    finish the run log
//   node autopilot/tools/ap.js close "<commit message>"  encrypt, commit and push (always run this last)
//   node autopilot/tools/ap.js encrypt|decrypt <in> <out>
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process'), http = require('http');
const ROOT = path.resolve(__dirname, '..', '..'), VAULT = path.join(ROOT, 'vault'), WORK = path.join(ROOT, '.ap');
const STATE = path.join(WORK, 'state.json'), CONF = path.join(WORK, 'config.json');
const SITE = 'https://celsync.vercel.app';
const die = m => { console.error('ERROR: ' + m); process.exit(1); };
const key = () => { const k = process.env.CELSYNC_DATA_KEY; if (!k) die('CELSYNC_DATA_KEY is not set'); const b = Buffer.from(k, 'base64'); if (b.length !== 32) die('CELSYNC_DATA_KEY must be 32 bytes, base64'); return b; };
function enc(obj) { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key(), iv); const data = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]); return JSON.stringify({ v: 1, iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') }); }
function dec(txt) { const o = JSON.parse(txt), d = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(o.iv, 'base64')); d.setAuthTag(Buffer.from(o.tag, 'base64')); return JSON.parse(Buffer.concat([d.update(Buffer.from(o.data, 'base64')), d.final()]).toString('utf8')); }
const readJSON = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { die(`cannot read JSON ${f}: ${e.message}`); } };
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // India date
const nowISO = () => new Date().toISOString();
const rid = (p, n = 8) => p + crypto.randomBytes(16).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, n);
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); let k = 0; while (k < n) { x.setUTCDate(x.getUTCDate() + 1); const w = x.getUTCDay(); if (w !== 0 && w !== 6) k++; } return x.toISOString().slice(0, 10); };
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const domOf = s => { s = String(s || '').toLowerCase().trim(); if (s.includes('@')) s = s.split('@')[1]; return s.replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0]; };
const PERSONAL = /^(gmail|googlemail|yahoo|ymail|outlook|hotmail|live|icloud|me|rediffmail|proton|protonmail|aol|zoho)\./;

function load() { if (!fs.existsSync(STATE)) die('run `open` first'); return JSON.parse(fs.readFileSync(STATE, 'utf8')); }

// Short, readable deck links: /d/<company>-<4 chars>. The slug -> deck id index is encrypted in vault/links.enc.
const LINKS = path.join(VAULT, 'links.enc');
function linksRead() { try { return fs.existsSync(LINKS) ? dec(fs.readFileSync(LINKS, 'utf8')) : {}; } catch (e) { return {}; } }
function linkFor(c) {
  const idx = linksRead();
  let slug = Object.keys(idx).find(k => idx[k] === c.deckId);
  if (!slug) {
    const base = String(c.name || 'deck').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 22) || 'deck';
    do { slug = base + '-' + crypto.randomBytes(4).toString('hex').slice(0, 4); } while (idx[slug]);
    idx[slug] = c.deckId; fs.writeFileSync(LINKS, enc(idx));
  }
  return `${SITE}/d/${slug}`;
}
function save(s) { s.updatedAt = nowISO(); fs.writeFileSync(STATE, JSON.stringify(s, null, 1)); }
function conf() { const d = { followups: { fu1: 3, fu2: 7, last: 14 }, stop: [], overrides: {}, daily: 20 }; return fs.existsSync(CONF) ? Object.assign(d, JSON.parse(fs.readFileSync(CONF, 'utf8'))) : d; }
const co = (s, id) => s.companies.find(c => c.id === id) || die('no company ' + id);
function act(s, acc, text, i = 'spark') { s.activity.unshift({ id: rid('a', 10), acc, text, i, date: today(), at: nowISO(), auto: true }); s.activity = s.activity.slice(0, 3000); }
const run = s => s.runs[0] && !s.runs[0].endedAt ? s.runs[0] : null;
const bump = (s, k, n = 1) => { const r = run(s); if (r) r[k] = (r[k] || 0) + n; };

const RESEARCH_KEYS = ['company', 'summary', 'about', 'found', 'setup', 'benefits', 'easy', 'beforeAfter', 'rollout', 'needs', 'questions', 'sources', 'crmFields'];
function checkResearch(d) {
  const miss = RESEARCH_KEYS.filter(k => d[k] == null); if (miss.length) die('research is missing: ' + miss.join(', '));
  if (!d.setup.areas || d.setup.areas.length < 4) die('research.setup.areas needs at least 4 areas');
  if (!d.summary.who || !d.summary.found || !d.summary.will) die('research.summary needs who, found, will');
}
function checkDeck(d) {
  const need = ['company', 'cover', 'today', 'problem', 'fit', 'demos', 'options', 'roi', 'rollout', 'closing', 'next'];
  const miss = need.filter(k => d[k] == null); if (miss.length) die('deck is missing: ' + miss.join(', '));
  const len = (a, n, m, w) => { if (!Array.isArray(a) || a.length < n || a.length > m) die(`deck ${w} needs ${n}${m > n ? '-' + m : ''} items`); };
  len(d.cover.phones, 1, 2, 'cover.phones'); len(d.today.chips, 3, 6, 'today.chips'); len(d.problem.flow, 3, 5, 'problem.flow'); len(d.problem.points, 2, 3, 'problem.points');
  len(d.fit.rows, 4, 6, 'fit.rows'); len(d.demos, 2, 4, 'demos'); d.demos.forEach((m, i) => { len(m.steps, 2, 2, `demos[${i}].steps`); len(m.phones, 2, 2, `demos[${i}].phones`); });
  len(d.options.cards, 3, 3, 'options.cards'); len(d.roi.items, 4, 4, 'roi.items'); len(d.rollout.steps, 4, 4, 'rollout.steps'); len(d.closing.cards, 3, 3, 'closing.cards'); len(d.next.steps, 3, 3, 'next.steps');
}

function serve(deckObj) {
  return new Promise(res => {
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.ttf': 'font/ttf', '.css': 'text/css', '.json': 'application/json' };
    const srv = http.createServer((q, r) => {
      const u = new URL(q.url, 'http://x');
      if (u.pathname === '/api/deck') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ data: deckObj })); }
      let p = path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/deck.html' : u.pathname));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

const [cmd, a1, a2, ...rest] = process.argv.slice(2);
(async () => {
  switch (cmd) {
    case 'open': {
      fs.mkdirSync(WORK, { recursive: true });
      const f = path.join(VAULT, 'state.enc');
      const s = fs.existsSync(f) ? dec(fs.readFileSync(f, 'utf8')) : { version: 1, companies: [], mail: [], activity: [], tasks: [], runs: [], queueDone: [] };
      save(s); console.log(`opened: ${s.companies.length} companies, ${s.mail.length} emails, ${s.runs.length} runs`); break;
    }
    case 'summary': {
      const s = load(), t = today(), r = run(s);
      const by = k => s.companies.filter(c => c.stage === k).length;
      const sentToday = s.mail.filter(m => m.date === t && m.kind === 'intro').length;
      console.log(JSON.stringify({ today: t, companies: s.companies.length, contacted: by('contacted'), replied: by('replied'), meeting: by('meeting'), bounced: by('bounced'), lost: by('lost'), introsSentToday: sentToday, followupsDue: dueList(s).length, run: r }, null, 1)); break;
    }
    case 'known': {
      const s = load(), c = conf(), q = String(a1 || '').toLowerCase().trim(), d = domOf(q), n = norm(q);
      const stop = (c.stop || []).find(x => x === q || x === d || (d && x.endsWith('@' + d)));
      if (stop) { console.log('STOP LIST: ' + stop); process.exit(0); }
      const hit = s.companies.find(x => (d && !PERSONAL.test(d) && x.domain === d) || (q.includes('@') && [x.contact && x.contact.email, ...(x.alt || []).map(y => y.email)].includes(q)) || (n && (norm(x.name) === n || norm(x.legal) === n)));
      if (hit) { console.log(`KNOWN: ${hit.id} ${hit.name} (${hit.stage})`); process.exit(0); }
      console.log('NEW'); process.exit(3);
    }
    case 'add': {
      const s = load(), x = readJSON(a1);
      if (!x.name) die('company needs a name');
      const d = domOf(x.domain || x.website || (x.contact && x.contact.email) || '');
      const dup = s.companies.find(c => (d && !PERSONAL.test(d) && c.domain === d) || norm(c.name) === norm(x.name));
      if (dup) { console.log(dup.id); console.error(`already known: ${dup.name}`); break; }
      const c = { id: rid('ap', 10), name: x.name, legal: x.legal || '', domain: PERSONAL.test(d) ? '' : d, website: x.website || '', industry: x.industry || 'Other', city: x.city || '', country: x.country || 'India', request: x.request || '', source: x.source || 'list', queueId: x.queueId || '', contact: Object.assign({ name: '', role: '', email: '' }, x.contact || {}), alt: x.alt || [], why: x.why || '', notes: x.notes || '', stage: 'researched', step: 0, fit: x.fit || 60, products: [], addedAt: today(), updatedAt: nowISO(), followups: 0 };
      s.companies.unshift(c); act(s, c.id, `Found by Autopilot (${{ meta: 'Meta Ad Library', hunter: 'Hunter', list: 'your list' }[c.source] || c.source})`, 'search'); bump(s, 'found'); save(s); console.log(c.id); break;
    }
    case 'research': {
      const s = load(), c = co(s, a1), d = readJSON(a2); checkResearch(d);
      d.date = d.date || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
      d.sender = d.sender || 'Aysha Singh, Sales, Celetel · aysha@celetel.com';
      fs.writeFileSync(path.join(VAULT, 'research', c.id + '.enc'), enc(d));
      const f = d.crmFields || {};
      Object.assign(c, { legal: d.legal || c.legal, website: d.website || c.website, domain: c.domain || domOf(d.domain || d.website), industry: f.partner ? 'Agency partner' : (d.industry || c.industry), city: d.city || c.city, fit: Math.max(0, Math.min(100, +f.fit || c.fit)), products: (f.products || []).slice(0, 4), deal: f.deal || c.deal || '', why: f.why || c.why, idea: f.idea || '', brief: [d.summary.who, d.summary.found].join(' ').replace(/^Who [^:]*:\s*/, ''), researchAt: nowISO(), step: Math.max(c.step, 1), updatedAt: nowISO() });
      if (f.contact && f.contact.name && !c.contact.name) c.contact.name = f.contact.name, c.contact.role = f.contact.role || c.contact.role;
      act(s, c.id, 'Research document ready', 'file'); bump(s, 'researched'); save(s); console.log('research saved for ' + c.name); break;
    }
    case 'deck': {
      const s = load(), c = co(s, a1), d = readJSON(a2); checkDeck(d);
      c.deckId = c.deckId || rid('', 14);
      d.company = d.company || c.name; d.sender = d.sender || 'Aysha Singh, Sales, Celetel · aysha@celetel.com';
      d.date = d.date || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
      d.companyId = c.id;
      fs.writeFileSync(path.join(VAULT, 'decks', c.deckId + '.enc'), enc(d));
      c.deckUrl = linkFor(c); c.deckAt = nowISO(); c.step = Math.max(c.step, 2); c.updatedAt = nowISO();
      { const imgs = []; const walk = o => { if (o && typeof o === 'object') { for (const k of Object.keys(o)) { if ((k === 'image' || k === 'logo') && typeof o[k] === 'string' && /^https:\/\//.test(o[k])) imgs.push(o[k]); else walk(o[k]); } } }; walk(d.cover); walk(d.demos);
        if (!imgs.length) console.error('Note: this deck has no real pictures on its phones; add "logo" and "image" URLs from the company website (see the playbook).'); else console.error(`Deck has ${imgs.length} real pictures.`); }
      act(s, c.id, 'Pitch deck ready', 'file'); bump(s, 'decks'); save(s); console.log(c.deckUrl); break;
    }
    case 'pdf': {
      const s = load(), c = co(s, a1); if (!c.deckId) die('no deck yet for ' + c.name);
      const d = dec(fs.readFileSync(path.join(VAULT, 'decks', c.deckId + '.enc'), 'utf8'));
      const { chromium } = require('playwright'); const srv = await serve(d);
      const b = await chromium.launch(); try {
        const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
        await p.goto(`http://127.0.0.1:${srv.address().port}/deck.html?id=${c.deckId}&print=1`);
        await p.waitForSelector('body[data-ready="1"]', { timeout: 30000 }); await p.waitForTimeout(400);
        await p.pdf({ path: a2, width: '1280px', height: '720px', printBackground: true, pageRanges: '' });
      } finally { await b.close(); srv.close(); }
      console.log(`${a2} (${Math.round(fs.statSync(a2).size / 1024)} KB)`); break;
    }
    case 'sent': { { const s0 = load(), c0 = s0.companies.find(x => x.id === a1); if (c0 && c0.held) { delete c0.held; save(s0); } }
      const s = load(), c = co(s, a1), m = readJSON(a2), cf = conf(), t = today();
      if (!m.messageId || !m.kind) die('mail needs messageId and kind (intro|fu1|fu2|last|reply)');
      if (s.mail.some(x => x.gid === m.messageId)) { console.log('already recorded'); break; }
      s.mail.unshift({ id: 'g' + m.messageId, gid: m.messageId, threadId: m.threadId || '', acc: c.id, date: t, to: m.to || c.contact.email, subject: m.subject || '', kind: m.kind, src: 'gmail', auto: true, tpl: { intro: 'intro', fu1: 'fu1', fu2: 'fu2', last: 'breakup' }[m.kind] || '' });
      c.threadId = c.threadId || m.threadId || ''; c.lastMail = t; c.firstMail = c.firstMail || t; c.updatedAt = nowISO();
      const steps = { intro: 3, fu1: 4, fu2: 5, last: 5 }, fu = cf.followups || {};
      if (m.kind === 'intro') { c.stage = c.stage === 'researched' ? 'contacted' : c.stage; c.followups = 0; c.nextFollowUp = addDays(t, fu.fu1 || 3); bump(s, 'sent'); act(s, c.id, `Intro email sent with the deck · “${m.subject}”`, 'send'); }
      else if (m.kind === 'reply') { act(s, c.id, `Reply sent · “${m.subject}”`, 'send'); }
      else { c.followups = { fu1: 1, fu2: 2, last: 3 }[m.kind]; c.nextFollowUp = m.kind === 'fu1' ? addDays(t, (fu.fu2 || 7) - (fu.fu1 || 3)) : m.kind === 'fu2' ? addDays(t, (fu.last || 14) - (fu.fu2 || 7)) : ''; bump(s, 'followups'); act(s, c.id, `Follow-up ${c.followups} sent · “${m.subject}”`, 'send'); if (m.kind === 'last') { c.stage = 'lost'; c.lostReason = 'No reply after the full sequence'; } }
      if (steps[m.kind]) c.step = Math.max(c.step, steps[m.kind]);
      save(s); console.log('recorded'); break;
    }
    case 'due': { console.log(JSON.stringify(dueList(load()), null, 1)); break; }
    case 'contacts': {
      const s = load(); console.log(JSON.stringify(s.companies.filter(c => c.contact.email || c.domain).map(c => ({ id: c.id, name: c.name, stage: c.stage, email: c.contact.email, domain: c.domain, threadId: c.threadId, lastMail: c.lastMail })), null, 1)); break;
    }
    case 'stage': {
      const s = load(), c = co(s, a1), st = a2, note = rest.join(' ');
      const ok = ['contacted', 'replied', 'meeting', 'lost', 'bounced', 'stopped', 'researched']; if (!ok.includes(st)) die('stage must be one of ' + ok.join(', '));
      const was = c.stage; c.stage = st; c.updatedAt = nowISO(); c.nextFollowUp = ['replied', 'meeting', 'lost', 'bounced', 'stopped'].includes(st) ? '' : c.nextFollowUp;
      if (st === 'replied') { c.repliedAt = nowISO(); c.step = Math.max(c.step, 6); bump(s, 'replies'); }
      if (st === 'bounced') { c.bouncedAt = nowISO(); bump(s, 'bounces'); }
      act(s, c.id, { replied: 'Replied', meeting: 'Meeting booked', lost: 'Marked lost', bounced: 'Email bounced', stopped: 'Autopilot stopped for this company', contacted: 'Back to contacted', researched: 'Back to researched' }[st] + (note ? ` · ${note}` : ''), st === 'replied' ? 'reply' : 'flag');
      save(s); console.log(`${c.name}: ${was} → ${st}`); break;
    }
    case 'task': { const s = load(), c = co(s, a1); s.tasks.unshift({ id: rid('t', 10), acc: c.id, title: [a2, ...rest].join(' '), date: today(), time: '', type: 'task', done: false, auto: true }); save(s); console.log('task added'); break; }
    case 'log': { const s = load(), c = co(s, a1); act(s, c.id, [a2, ...rest].join(' '), 'edit'); save(s); console.log('logged'); break; }
    case 'contact': { const s = load(), c = co(s, a1), x = readJSON(a2); if (c.contact.email) c.alt = [c.contact, ...(c.alt || [])].slice(0, 5); c.contact = Object.assign({ name: '', role: '', email: '' }, x); c.updatedAt = nowISO(); act(s, c.id, `Contact set to ${x.name || x.email}`, 'users'); save(s); console.log('contact updated'); break; }
    case 'queue-done': { const s = load(); if (!s.queueDone.includes(a1)) s.queueDone.push(a1); if (a2) { const c = co(s, a2); c.queueId = a1; } save(s); console.log('queue item done'); break; }
    case 'hold': { const s = load(), c = co(s, a1), m = readJSON(a2); c.held = Object.assign({}, m, { at: nowISO() }); c.updatedAt = nowISO(); act(s, c.id, `Intro ready, waiting to be sent from aysha@celetel.com · “${m.subject || ''}”`, 'mail'); save(s); console.log('intro held'); break; }
    case 'held-list': { const s = load(); const L = s.companies.filter(c => c.held && !c.firstMail).map(c => ({ id: c.id, name: c.name, to: c.contact.email, deckUrl: c.deckUrl, mail: c.held })); console.log(JSON.stringify(L, null, 1)); break; }
    case 'links': { const s = load(); let n = 0; s.companies.filter(c => c.deckId).forEach(c => { const u = linkFor(c); if (c.deckUrl !== u) { c.deckUrl = u; n++; } }); save(s); console.log(`${n} deck links shortened`); break; }
    case 'pending': { const s = load(), c = conf(), r = c.runNow; if (!r || (s.requestsDone || []).includes(r.id)) { console.log('NONE'); process.exit(3); } console.log(JSON.stringify(Object.assign({}, r, { countries: r.countries.map(k => (c.countries || []).find(x => x.code === k) || { code: k }) }), null, 1)); break; }
    case 'drafted': {
      const s = load(), c = co(s, a1), m = readJSON(a2);
      c.draft = { id: m.draftId || '', subject: m.subject || '', to: m.to || c.contact.email, at: nowISO() }; c.updatedAt = nowISO();
      act(s, c.id, `Intro saved as a Gmail draft for you to send · “${m.subject || ''}”`, 'mail');
      s.tasks.unshift({ id: rid('t', 10), acc: c.id, title: `Review and send the intro draft to ${c.contact.name || c.contact.email}`, date: today(), time: '', type: 'task', done: false, auto: true });
      save(s); console.log('draft recorded'); break;
    }
    case 'config': { fs.mkdirSync(WORK, { recursive: true }); const c = readJSON(a1); fs.writeFileSync(CONF, JSON.stringify(c.config || c, null, 1)); console.log('config saved'); break; }
    case 'run-start': { const s = load(); s.requestsDone = s.requestsDone || []; if (a2 && !s.requestsDone.includes(a2)) s.requestsDone.push(a2); s.runs.unshift({ id: rid('r', 8), slot: a1 || 'run', request: a2 || '', startedAt: nowISO(), date: today(), found: 0, researched: 0, decks: 0, sent: 0, followups: 0, replies: 0, bounces: 0 }); s.runs = s.runs.slice(0, 200); save(s); console.log('run started'); break; }
    case 'run-end': { const s = load(), r = run(s) || die('no open run'); const x = a1 && fs.existsSync(a1) ? readJSON(a1) : {}; Object.assign(r, { endedAt: nowISO(), notes: x.notes || '', errors: x.errors || [] }); save(s); console.log(JSON.stringify(r)); break; }
    case 'close': {
      const s = load(); fs.writeFileSync(path.join(VAULT, 'state.enc'), enc(s));
      const g = (...a) => cp.execFileSync('git', ['-C', ROOT, ...a], { stdio: 'pipe' }).toString();
      g('add', 'vault');
      if (!g('status', '--porcelain', 'vault').trim()) { console.log('nothing to commit'); break; }
      g('-c', 'user.name=CelSync Autopilot', '-c', 'user.email=aysha@celetel.com', 'commit', '-q', '-m', a1 || `Autopilot run ${today()}`);
      for (let i = 0; i < 3; i++) { try { g('-c', 'push.negotiate=true', 'push', '-q', 'origin', 'HEAD:main'); console.log('pushed'); return; } catch (e) { if (i === 2) die('push failed: ' + e.message); g('pull', '-q', '--rebase', 'origin', 'main'); } }
      break;
    }
    case 'encrypt': { fs.writeFileSync(a2, enc(readJSON(a1))); console.log('encrypted'); break; }
    case 'decrypt': { fs.writeFileSync(a2, JSON.stringify(dec(fs.readFileSync(a1, 'utf8')), null, 1)); console.log('decrypted'); break; }
    default: console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n'));
  }
})().catch(e => die(e.stack || e.message));

function dueList(s) {
  const c = conf(), t = today(), ov = c.overrides || {}, stop = c.stop || [];
  return s.companies.filter(x => x.stage === 'contacted' && x.followups < 3 && x.nextFollowUp && x.nextFollowUp <= t && x.threadId
    && !(ov[x.id] && ov[x.id].stage && ov[x.id].stage !== 'contacted')
    && !stop.some(v => v === x.domain || v === (x.contact.email || '').toLowerCase()))
    .map(x => ({ id: x.id, name: x.name, kind: ['fu1', 'fu2', 'last'][x.followups], to: x.contact.email, contact: x.contact.name, threadId: x.threadId, deckUrl: x.deckUrl, idea: x.idea, lastMail: x.lastMail }));
}
