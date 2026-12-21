/* CelSync deck renderer, shared by the public deck page (deck.html) and the Autopilot PDF tool.
   Same design as the in-app deck (Celetel x Fifth Avenue master). Generated from index.html. */
(function(g){
const P={
search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
plus:'<path d="M5 12h14M12 5v14"/>',
star:'<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
mobile:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
export:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
arrow:'<path d="M7 17 17 7M7 7h10v10"/>',
more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
check:'<path d="M20 6 9 17l-5-5"/>',
x:'<path d="M18 6 6 18M6 6l12 12"/>',
reply:'<path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
pie:'<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
bars:'<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
trend:'<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
msg:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',
sort:'<path d="m3 16 4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16"/>',
file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
move:'<path d="M5 12h14M13 6l6 6-6 6"/>',
note:'<path d="M4 4h16v12H8l-4 4z"/>'
};
const ic=(n,cls='')=>`<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getP=(o,p)=>p.split('.').reduce((x,k)=>x==null?x:x[k],o);
const LOGO_SRC=g.CELDECK_LOGO||'/vendor/celetel-logo.png';
let S={settings:{name:'Aysha Singh',email:'aysha@celetel.com'}};
const short=a=>a?(a.short||a.name):'';
const senderStr=()=>`${S.settings.name}, Sales, Celetel · ${S.settings.email}`;
const TINTS=['#F7E7EC','#E6F0FA','#E8F3E2','#EEE8F7'],DOTS=['#7AA02A','#1E88D6','#C3DA0A','#7CC4F2','#7AA02A','#1E88D6'];
function phone(p,brand,mono){p=p||{};const app=p.app||'whatsapp',nm=esc(p.name||'');const M=(p.msgs||[]).slice(0,6);
 const bub=(m,i)=>`<div class="pb ${m.me?'out':''} ${app}">${m.card?`<div class="pc"><i style="background:linear-gradient(135deg,${brand},#0E1724)"></i><b>${esc(m.card.title||'')}</b><span>${esc(m.card.text||'')}</span></div>`:''}${m.text?`<span>${esc(m.text)}</span>`:''}${m.time?`<small>${esc(m.time)}</small>`:''}${(m.buttons||[]).length&&!m.me?`<div class="pbt">${m.buttons.slice(0,3).map(b=>`<em>${esc(b)}</em>`).join('')}</div>`:''}</div>`;
 let body;
 if(app==='instagram'){const m=M[0]||{};body=`<div class="ig"><b class="igl">Instagram</b><div class="igs">${[0,1,2,3,4].map(i=>`<i style="background:${i?`hsl(${(i*57)%360} 45% 55%)`:brand}"></i>`).join('')}</div><div class="igh"><span class="pav" style="background:${brand}">${esc(mono)}</span><div><b>${nm||'brand'}</b><small>Sponsored</small></div></div><div class="igi" style="background:linear-gradient(160deg,${brand} 0%,#2b1d1d 100%)"><span>${esc((m.card&&m.card.title)||'')}</span></div><div class="igc">${esc((m.buttons&&m.buttons[0])||'Send WhatsApp message')} ›</div><p><b>${nm}</b> ${esc(m.text||'')}</p></div>`}
 else body=`<div class="phh ${app}"><span class="back">‹</span><span class="pav" style="background:${brand}">${esc(mono)}</span><div><b>${nm}${app!=='sms'?' <i class="vt">✓</i>':''}</b><small>${app==='whatsapp'?'Official business account':app==='rcs'?'Verified business · RCS':'Text message'}</small></div></div><div class="pch ${app}"><span class="day">Today</span>${M.map(bub).join('')}</div>`;
 return `<div class="ph"><div class="phs"><span>9:41</span><i></i><span>●●● ▮</span></div>${body}</div>`}
function deckSlides(a){const d=a.deckData.data,co=esc(d.company||short(a)),brand=/^#[0-9a-f]{3,8}$/i.test(d.brandColor||'')?d.brandColor:'#6B1D2A',mono=esc((d.monogram||co.slice(0,2)).slice(0,3));
 const T=(p,tag='span',cls='')=>{const v=getP(d,p);return v==null?'':`<${tag} data-p="${p}"${cls?` class="${cls}"`:''}>${esc(v)}</${tag}>`};
 const H=(base,size)=>`<h2 ${size?`style="font-size:${size}px"`:''}>${T(base+'.headline')} <em data-p="${base}.accent">${esc(getP(d,base+'.accent')||'')}</em></h2>`;
 const logos=(sz=46)=>`<div class="lg"><img src="${LOGO_SRC}" alt="Celetel" style="height:${sz}px"><span class="x">×</span><span class="bc" style="background:${brand};width:${sz*1.35}px;height:${sz*1.35}px;font-size:${sz*.42}px">${mono}</span></div>`;
 const fn=p=>getP(d,p)?`<div class="fn">${T(p)}</div>`:'';
 const S2=[];
 const c=d.cover||{};
 S2.push(`<div class="pad cov">${logos()}<div class="eb" style="margin-top:34px">${esc(d.pitchType||'SALES PITCH')} · ${esc((d.company||'').toUpperCase())}</div><h1>${T('cover.headline')} <em data-p="cover.accent">${esc(c.accent||'')}</em></h1>${T('cover.subtitle','p','sub')}<div class="byl">${esc(d.sender||senderStr())} · ${esc((d.date||'').replace(/^\d+\s/,''))}</div></div><div class="covph"><div class="p1">${phone((c.phones||[])[0],brand,mono)}</div><div class="p2">${phone((c.phones||[])[1],brand,mono)}</div></div>`);
 const t=d.today||{};
 S2.push(`<div class="pad"><div class="eb">${T('today.eyebrow')}</div>${H('today',46)}<div class="tdy"><div>${T('today.text','p')}<div class="chips">${(t.chips||[]).slice(0,6).map((x,i)=>`<span><i style="background:${DOTS[i]}"></i>${T('today.chips.'+i)}</span>`).join('')}</div><p class="ln"><b data-p="today.industriesLabel">${esc(t.industriesLabel||'Industries:')}</b> ${T('today.industries')}</p><p class="ln"><b data-p="today.recentLabel">${esc(t.recentLabel||'Recent work:')}</b> ${T('today.recent')}</p></div><div class="dark miss"><div class="eb lime">THE MISSING PIECE</div><h3>${T('today.missing.title')}</h3>${T('today.missing.text','p')}<p class="kick">${T('today.missing.kicker')}</p></div></div></div><span class="bc corner" style="background:${brand}">${mono}</span>${fn('today.source')}`);
 const pr=d.problem||{};
 S2.push(`<div class="pad"><div class="eb">THE PROBLEM</div>${H('problem')}<div class="flow">${(pr.flow||[]).slice(0,5).map((f,i)=>`${i?'<span class="ar">→</span>':''}<div class="fl ${f.leak?'leak':''}"><small data-p="problem.flow.${i}.tag">${esc(f.tag||(f.leak?'LEAK':co.toUpperCase()))}</small>${T(`problem.flow.${i}.text`,'b')}</div>`).join('')}</div><p class="pi">${T('problem.intro')}</p><div class="pts">${(pr.points||[]).slice(0,3).map((x,i)=>`<div style="border-left-color:${DOTS[i+1]}">${T('problem.points.'+i)}</div>`).join('')}</div></div>${fn('problem.source')}`);
 const ft=d.fit||{},cols=ft.cols||['YOUR SERVICE','WHAT CELETEL ADDS','WHAT THE CLIENT SEES'];
 S2.push(`<div class="pad"><div class="eb">WHERE CELETEL FITS</div>${H('fit')}<div class="fit"><div class="fh"><span data-p="fit.cols.0">${esc(cols[0])}</span><span class="sky" data-p="fit.cols.1">${esc(cols[1])}</span><span class="lime" data-p="fit.cols.2">${esc(cols[2])}</span></div>${(ft.rows||[]).slice(0,6).map((r,i)=>`<div class="fr ${r.isNew?'new':''}" style="--c:${DOTS[i]}"><span class="nm"><i>${String(i+1).padStart(2,'0')}</i>${T(`fit.rows.${i}.name`,'b')}${r.isNew?'<em class="nw">NEW</em>':''}</span>${T(`fit.rows.${i}.adds`)}<span class="sees">${T(`fit.rows.${i}.sees`,'b')}</span></div>`).join('')}</div></div>`);
 (d.demos||[]).slice(0,4).forEach((m,k)=>{const b=`demos.${k}`;S2.push(`<div class="pad demo"><div class="pill">DEMO ${k+1} · ${co.toUpperCase()} · <span data-p="${b}.topic">${esc(m.topic||'')}</span></div>${H(b,44)}<div class="stp">${(m.steps||[]).slice(0,2).map((s,i)=>`<div><i>${i+1}</i><p>${T(`${b}.steps.${i}.lead`,'b')} ${T(`${b}.steps.${i}.text`)}</p></div>`).join('')}</div><div class="rep"><b data-p="${b}.reportLabel">${esc(m.reportLabel||'You can report:')}</b> ${T(b+'.report')}</div></div><div class="dph" style="background:${TINTS[k%4]}">${(m.phones||[]).slice(0,2).map((p,i)=>`${i?'<span class="ga">➜</span>':''}<div class="dp"><i class="n">${i+1}</i>${phone(p,brand,mono)}</div>`).join('')}</div>`)});
 const o=d.options||{};
 S2.push(`<div class="pad"><div class="eb">${T('options.eyebrow')}</div>${H('options')}<div class="opts">${(o.cards||[]).slice(0,3).map((x,i)=>`<div class="op ${x.recommended?'rec':''}"><small>${T(`options.cards.${i}.tag`)}${x.recommended&&!/RECOMMENDED/i.test(x.tag||'')?' · RECOMMENDED':''}</small>${T(`options.cards.${i}.title`,'h3')}${T(`options.cards.${i}.text`,'p')}<span class="term">${T(`options.cards.${i}.term`)}</span></div>`).join('')}</div><p class="either">${T('options.either')}</p></div>${fn('options.footnote')}`);
 const ICO={rupee:'<b>₹</b>',chart:ic('bars'),lock:ic('target'),star:ic('star'),clock:ic('clock'),users:ic('users')};
 S2.push(`<div class="pad"><div class="eb">THE ROI</div>${H('roi')}<div class="roi">${(d.roi&&d.roi.items||[]).slice(0,4).map((x,i)=>`<div><span class="ri" style="background:${DOTS[i]}">${ICO[x.icon]||ICO.star}</span><div>${T(`roi.items.${i}.title`,'h3')}${T(`roi.items.${i}.text`,'p')}</div></div>`).join('')}</div></div>`);
 S2.push(`<div class="pad"><div class="eb">ROLLOUT</div>${H('rollout')}<div class="tl">${(d.rollout&&d.rollout.steps||[]).slice(0,4).map((x,i)=>`<div><i style="background:${DOTS[i]}">${i+1}</i><small>${T(`rollout.steps.${i}.when`)}</small>${T(`rollout.steps.${i}.title`,'h3')}${T(`rollout.steps.${i}.text`,'p')}</div>`).join('')}</div></div>${fn('rollout.footnote')}`);
 const cl=d.closing||{};
 S2.push(`<div class="pad clo"><h2 style="font-size:46px">${T('closing.statement')} <em data-p="closing.accent">${esc(cl.accent||'')}</em></h2><div class="cc">${(cl.cards||[]).slice(0,3).map((x,i)=>`<div class="${i===2?'tog':''}" style="border-top-color:${DOTS[i]}"><small>${T(`closing.cards.${i}.tag`)}</small><p data-p="closing.cards.${i}.text" data-html="1">${(x.text||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/&lt;(\/?)b>/g,'<$1b>')}</p></div>`).join('')}</div></div>`);
 S2.push(`<div class="pad"><div class="eb">NEXT STEPS</div>${H('next')}<div class="nx">${(d.next&&d.next.steps||[]).slice(0,3).map((x,i)=>`<div style="border-left-color:${DOTS[i]}"><span>${String(i+1).padStart(2,'0')}</span>${T(`next.steps.${i}.title`,'h3')}${T(`next.steps.${i}.text`,'p')}</div>`).join('')}</div><div class="lgc">${logos(36)}</div><div class="byl" style="position:absolute;bottom:-22px"><b>${esc(S.settings.name||'Aysha Singh')}</b> · Sales, Celetel · ${esc(S.settings.email||'aysha@celetel.com')} · celetel.com</div></div>`);
 return S2.map(h=>`<div class="dk">${h}</div>`)}
const DECK_CSS=`.dk{width:1280px;height:720px;position:relative;overflow:hidden;background:#F4F7FA;color:#0E1724;font-family:'Playfair Display',Georgia,serif;box-sizing:border-box;text-align:left;line-height:1.3}
.dk *{box-sizing:border-box}.dk:before{content:'';position:absolute;left:0;right:0;top:0;height:9px;background:linear-gradient(90deg,#7AA02A 0 25%,#1E88D6 25% 50%,#C3DA0A 50% 75%,#7CC4F2 75% 100%)}
.dk .pad{position:absolute;left:86px;right:86px;top:74px;bottom:58px}.dk .eb{font-size:13px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#4F7419}.dk .eb.lime{color:#C3DA0A}
.dk h1{font-size:68px;line-height:1.02;font-weight:700;letter-spacing:-.02em;margin:18px 0 0;max-width:640px}.dk h2{font-size:52px;line-height:1.05;font-weight:700;letter-spacing:-.015em;margin:12px 0 0}
.dk em{color:#1E88D6;font-style:italic;font-weight:600}.dk p{font-size:16px;line-height:1.55;color:#3E4C59;margin:0}.dk h3{font-size:19px;margin:0 0 6px;font-weight:700;color:#0E1724}
.dk .fn{position:absolute;left:86px;bottom:24px;font-size:11.5px;color:#7A8592}
.dk .lg{display:flex;align-items:center;gap:14px}.dk .lg .x{font-size:28px;color:#8A96A3;font-family:Arial}.dk .bc{border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:600;letter-spacing:.04em}
.dk .bc.corner{position:absolute;right:56px;top:34px;width:46px;height:46px;font-size:15px}
.dk .cov .sub{font-size:22px;margin-top:22px;max-width:600px}.dk .byl{position:absolute;bottom:0;font-size:15px;color:#6B7785}
.dk .covph{position:absolute;right:70px;top:70px;width:470px;height:600px}.dk .covph .p1{position:absolute;left:0;top:40px;transform:rotate(-6deg)}.dk .covph .p2{position:absolute;right:0;top:0}
.dk .tdy{display:grid;grid-template-columns:1fr 380px;gap:40px;margin-top:20px}.dk .chips{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:20px 0}.dk .chips span{background:#fff;border:1px solid #E3E9EF;border-radius:6px;padding:11px 14px;font-size:14px;display:flex;align-items:center;gap:9px;font-weight:600}.dk .chips i{width:8px;height:8px;border-radius:50%;flex:none}
.dk .ln{font-size:14.5px;margin-top:10px}.dk .ln b{color:#0E1724}
.dk .dark{background:#0E1724;color:#fff;border-radius:6px;position:relative;overflow:hidden}.dk .miss{padding:28px 28px 34px}.dk .miss:after{content:'';position:absolute;left:0;right:0;bottom:0;height:6px;background:linear-gradient(90deg,#7AA02A,#1E88D6,#7CC4F2)}
.dk .miss h3{color:#fff;font-size:28px;line-height:1.15;margin:14px 0}.dk .miss p{color:#C4CED8;font-size:14.5px}.dk .miss .kick{font-style:italic;color:#fff;margin-top:14px}
.dk .flow{display:flex;align-items:center;gap:10px;margin-top:34px}.dk .flow .ar{color:#1E88D6;font-size:24px}.dk .fl{flex:1;min-height:118px;border-radius:6px;padding:16px;background:#E8F2D8}.dk .fl small{display:block;font-size:10.5px;letter-spacing:.18em;color:#4F7419;font-weight:700;margin-bottom:8px}.dk .fl b{font-size:16.5px;line-height:1.25}
.dk .fl.leak{background:#0E1724;color:#fff}.dk .fl.leak small{color:#C3DA0A}
.dk .pi{font-weight:700;color:#0E1724;margin:40px 0 14px}.dk .pts{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.dk .pts div{background:#fff;border:1px solid #E3E9EF;border-left:4px solid;border-radius:4px;padding:16px 18px;font-size:14.5px;color:#3E4C59;line-height:1.45}
.dk .fit{margin-top:28px;border-radius:12px;overflow:hidden;box-shadow:0 16px 40px rgba(14,23,36,.10);background:#fff}.dk .fh,.dk .fr{display:grid;grid-template-columns:1.05fr 1.25fr 1.35fr;align-items:center;gap:20px}
.dk .fh{background:#0E1724;color:#fff;padding:16px 22px;font-size:12px;letter-spacing:.2em;font-weight:700}.dk .fh .sky{color:#7CC4F2}.dk .fh .lime{color:#C3DA0A}
.dk .fr{padding:0 22px;height:64px;border-left:5px solid var(--c);border-bottom:1px solid #EDF1F5;font-size:15px;color:#3E4C59}.dk .fr .nm{display:flex;align-items:center;gap:12px}.dk .fr .nm i{width:30px;height:30px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700;flex:none}
.dk .fr b{color:#0E1724;font-size:16px}.dk .fr .sees:before{content:'•';color:#7AA02A;margin-right:8px}.dk .fr.new{background:linear-gradient(90deg,#0E1724,#14304C);color:#C4CED8;border-left-color:#C3DA0A}.dk .fr.new b{color:#fff}.dk .nw{background:#C3DA0A;color:#0E1724;font-style:normal;font-size:10px;font-weight:700;letter-spacing:.12em;padding:3px 7px;border-radius:3px}
.dk .demo{right:auto;width:470px}.dk .pill{display:inline-block;background:#6E9A2A;color:#fff;border-radius:99px;padding:7px 14px;font-size:11px;letter-spacing:.16em;font-weight:700;text-transform:uppercase}
.dk .stp{margin-top:24px;display:flex;flex-direction:column;gap:18px}.dk .stp>div{display:flex;gap:14px}.dk .stp i{width:26px;height:26px;border-radius:50%;background:#1E88D6;color:#fff;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700;flex:none;margin-top:2px}.dk .stp p{font-size:15.5px}.dk .stp b{color:#0E1724}
.dk .rep{margin-top:24px;background:#fff;border-left:4px solid #C3DA0A;border-radius:4px;padding:14px 18px;font-size:15px;color:#3E4C59;box-shadow:0 6px 16px rgba(14,23,36,.05)}.dk .rep b{color:#4F7419}
.dk .dph{position:absolute;right:56px;top:46px;bottom:46px;width:640px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:16px}.dk .dp{position:relative}.dk .dp .n{position:absolute;left:-8px;top:-8px;z-index:2;width:28px;height:28px;border-radius:50%;background:#1E88D6;color:#fff;font-style:normal;display:grid;place-items:center;font-size:13px;font-weight:700}.dk .ga{color:#7AA02A;font-size:30px}
.dk .opts{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:34px}.dk .op{background:#fff;border:1px solid #E3E9EF;border-radius:8px;padding:24px 24px 22px;display:flex;flex-direction:column}.dk .op small{font-size:11px;letter-spacing:.2em;color:#4F7419;font-weight:700;margin-bottom:12px}.dk .op h3{font-size:22px}.dk .op p{font-size:14.5px;flex:1}
.dk .op .term{margin-top:16px;background:#EEF4E2;border-radius:4px;padding:10px 12px;font-size:13.5px;color:#4F7419;font-weight:600}.dk .op.rec{background:#0E1724;border-color:#0E1724}.dk .op.rec small{color:#C3DA0A}.dk .op.rec h3{color:#fff}.dk .op.rec p{color:#C4CED8}.dk .op.rec .term{background:#C3DA0A;color:#0E1724}
.dk .either{margin-top:26px;font-size:15px}.dk .either b{color:#0E1724}
.dk .roi{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:34px}.dk .roi>div{background:#fff;border:1px solid #E3E9EF;border-radius:8px;padding:24px;display:flex;gap:18px}.dk .ri{width:46px;height:46px;border-radius:50%;flex:none;display:grid;place-items:center;color:#fff;font-size:22px}.dk .ri svg{width:22px;height:22px;stroke:#fff;fill:none;stroke-width:2}
.dk .tl{display:grid;grid-template-columns:repeat(4,1fr);gap:26px;margin-top:56px;position:relative}.dk .tl:before{content:'';position:absolute;left:16px;right:16px;top:16px;height:2px;background:linear-gradient(90deg,#7AA02A,#1E88D6,#C3DA0A,#7CC4F2)}.dk .tl i{position:relative;width:34px;height:34px;border-radius:50%;color:#fff;font-style:normal;display:grid;place-items:center;font-weight:700;margin-bottom:22px}.dk .tl small{display:block;font-size:11.5px;letter-spacing:.2em;color:#4F7419;font-weight:700;margin-bottom:8px}.dk .tl p{font-size:14.5px}
.dk .clo{display:flex;flex-direction:column;justify-content:center}.dk .cc{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:40px}.dk .cc div{background:#fff;border:1px solid #E3E9EF;border-top:4px solid;border-radius:6px;padding:20px}.dk .cc small{display:block;font-size:11px;letter-spacing:.2em;color:#4F7419;font-weight:700;margin-bottom:10px}.dk .cc p{font-size:15px}.dk .cc b{color:#0E1724}
.dk .cc .tog{background:linear-gradient(135deg,#1E88D6,#2F7F5E);border:0}.dk .cc .tog small{color:#DDF1A0}.dk .cc .tog p,.dk .cc .tog b{color:#fff}
.dk .nx{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:40px}.dk .nx div{background:#fff;border:1px solid #E3E9EF;border-left:5px solid;border-radius:6px;padding:20px 22px}.dk .nx span{font-size:32px;color:#4F7419;font-weight:600;display:block;margin-bottom:10px}.dk .nx p{font-size:14.5px}
.dk .lgc{position:absolute;left:0;top:300px;display:flex;background:#fff;border:1px solid #E3E9EF;border-radius:8px;padding:14px 20px}
.ph{width:230px;height:470px;border-radius:36px;border:8px solid #15171A;background:#fff;overflow:hidden;font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif;box-shadow:0 22px 50px rgba(14,23,36,.25);display:flex;flex-direction:column;line-height:1.3;text-align:left}
.ph .phs{display:flex;justify-content:space-between;align-items:center;padding:8px 16px 4px;font-size:10px;font-weight:600;color:#111}.ph .phs i{width:62px;height:16px;background:#111;border-radius:99px}
.ph .phh{display:flex;align-items:center;gap:7px;padding:6px 10px 8px;border-bottom:1px solid #eee;background:#fff}.ph .phh .back{color:#1E88D6;font-size:20px;line-height:1}.ph .pav{width:26px;height:26px;border-radius:50%;color:#fff;font-size:9.5px;font-weight:700;display:grid;place-items:center;flex:none}
.ph .phh b{font-size:11.5px;display:block;color:#111}.ph .phh small{font-size:8.5px;color:#888}.ph .vt{display:inline-grid;place-items:center;width:11px;height:11px;border-radius:50%;background:#25D366;color:#fff;font-size:7px;font-style:normal;vertical-align:1px}
.ph .pch{flex:1;padding:8px;display:flex;flex-direction:column;gap:6px;overflow:hidden;background:#EFE7DE}.ph .pch.rcs,.ph .pch.sms{background:#fff}.ph .day{align-self:center;background:#fff;border-radius:6px;padding:2px 8px;font-size:8.5px;color:#555;box-shadow:0 1px 1px rgba(0,0,0,.08)}.ph .pch.rcs .day,.ph .pch.sms .day{background:#F1F3F4}
.ph .pb{max-width:84%;background:#fff;border-radius:9px;padding:6px 8px;font-size:10px;color:#111;box-shadow:0 1px 1px rgba(0,0,0,.08);position:relative;align-self:flex-start}.ph .pb small{display:block;text-align:right;font-size:7.5px;color:#888;margin-top:2px}
.ph .pb.out{align-self:flex-end;background:#D9FDD3}.ph .pb.rcs,.ph .pb.sms{background:#F1F3F4;box-shadow:none}.ph .pb.out.rcs,.ph .pb.out.sms{background:#1E88D6;color:#fff}.ph .pb.out.rcs small,.ph .pb.out.sms small{color:#D6EBFA}
.ph .pc{margin:-2px -4px 6px;border-radius:7px;overflow:hidden;background:#fff}.ph .pc i{display:block;height:58px}.ph .pc b{display:block;font-size:10.5px;padding:5px 6px 0}.ph .pc span{display:block;font-size:9px;color:#555;padding:1px 6px 6px}
.ph .pbt{margin:6px -8px -6px;border-top:1px solid #eee}.ph .pbt em{display:block;font-style:normal;text-align:center;color:#1E88D6;font-size:9.5px;padding:5px;border-bottom:1px solid #eee}.ph .pbt em:last-child{border-bottom:0}
.ph .ig{flex:1;display:flex;flex-direction:column;font-size:9.5px}.ph .igl{font-family:Georgia,serif;font-size:15px;padding:2px 10px 6px}.ph .igs{display:flex;gap:6px;padding:0 10px 8px}.ph .igs i{width:30px;height:30px;border-radius:50%;border:2px solid #E1306C}
.ph .igh{display:flex;align-items:center;gap:6px;padding:4px 10px}.ph .igh b{display:block;font-size:10px}.ph .igh small{font-size:8.5px;color:#666}.ph .igi{flex:1;display:flex;align-items:flex-end;padding:12px;color:#fff;font-family:'Playfair Display',Georgia,serif;font-size:17px;font-weight:700;min-height:150px}
.ph .igc{background:#1E88D6;color:#fff;font-weight:600;padding:7px 10px;font-size:10px}.ph .ig p{padding:6px 10px 10px;font-size:9.5px;color:#222;line-height:1.35}`;
g.CelDeck={css:DECK_CSS,slides:(data,opt={})=>{if(opt.name)S.settings.name=opt.name;if(opt.email)S.settings.email=opt.email;return deckSlides({name:data.company||'',deckData:{data}})}};
})(typeof window!=='undefined'?window:globalThis);
