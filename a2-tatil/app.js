// STM A2 testlar — ulugbek_english1 · t.me/actual_english0
{
const app = document.getElementById('app'), KEY = 'a2_test_v1', PASS = .6;
const COL = ['#ee8478', '#efcf78', '#7fcbe8', '#92d6a0', '#e3a6dc', '#efb27a'];
const URL_ = window.NOTIFY_URL || '';
let D, justLit = null;

/* ---------- xotira ---------- */
let S = {id: '', name: '', t: {}, weak: {}, run: null, held: {}, out: [], day: '', intro: 0, calm: 0, login: '', pin: '', ts: 0};
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
if (!S.id) { S.id = uid(); save(); }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {}
const inn = () => !!S.name && (!URL_ || !!S.pin);          // kirganmi?

/* ---------- yordamçilar ---------- */
const post = b => fetch(URL_, {method: 'POST', body: JSON.stringify(b)}).then(x => x.json());
const esc = x => String(x).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const mix = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const $ = q => app.querySelector(q), $$ = q => [...app.querySelectorAll(q)];
const calm = () => S.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm() ? 0 : ms));
const go = h => { location.hash === '#' + h ? route() : location.hash = h; };
const gap = t => esc(t).replace('___', '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>');
const NODES = ['u1', 'u2', 'u3', 'u4', 'u5', 't1', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 't2'];
const unit = n => D.units.find(u => u.id === +n);
const label = k => (k[0] === 'u' ? k.slice(1) + '-unit' : k.slice(1) + '-aralaş test');
const sub = k => (k[0] === 'u' ? unit(k.slice(1)).gt : k === 't1' ? '1–5-unitlar' : '6–11-unitlar');
const best = k => (S.t[k] ? S.t[k].b / S.t[k].n : 0);
const lit = k => best(k) >= PASS;
const nLit = () => NODES.filter(lit).length;
const nextK = () => NODES.find(k => !lit(k));
const topic = t => { const [u, i] = t.split('.'); return i === 'v' ? {u, title: 'Luğat', ex: ''} : {u, title: unit(u).rule[i][0], ex: unit(u).rule[i][1]}; };

/* ---------- ustozga xabar ----------
   Internet uzilsa, xabar navbatda turadi va keyin yuboriladi. id bir xil bölgani uçun ikki marta yozilmaydi. */
function tell(type, data) {
  if (!URL_) return;
  S.out.push({e: uid(), type, sid: S.id, name: S.name, at: Date.now(), ...data});
  S.out = S.out.slice(-40); save(); flush();
}
let busy = false;
async function flush() {
  if (!URL_ || busy || !S.out.length) return;
  busy = true;
  try {
    while (S.out.length) {
      const m = S.out[0];
      const r = await fetch(URL_, {method: 'POST', body: JSON.stringify(m), keepalive: true}).then(x => x.json());
      if (!r.ok && r.retry) break;
      S.out = S.out.filter(x => x.e !== m.e); save();
    }
  } catch (e) {}
  busy = false;
  const s = document.getElementById('sent');
  if (s) s.textContent = S.out.length ? 'Internet sust. Natija saqlandi va özi yuboriladi.' : 'Natija ustozga yuborildi ✓';
}
addEventListener('online', flush); setInterval(() => { flush(); push(); }, 20000);
function visit() { const d = new Date().toDateString(); if (inn() && S.day !== d) { const first = !S.day; S.day = d; mark(); tell(first ? 'join' : 'visit', {done: Object.keys(S.t).length, lit: nLit()}); } }
/* ---------- bulut: natija telefon yoki brauzer almaşganda ham saqlanadi ---------- */
const loginOf = n => n.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
async function hash(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('a2:' + t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
let dirty = false;
const mark = () => { S.ts = Date.now(); dirty = true; save(); };
function push(last) {
  if (!URL_ || !S.pin || !dirty) return;
  dirty = false;
  const b = JSON.stringify({type: 'save', login: S.login, pin: S.pin, ts: S.ts, name: S.name, d: JSON.stringify({id: S.id, t: S.t, weak: S.weak, run: S.run, held: S.held, day: S.day})});
  if (last && navigator.sendBeacon && navigator.sendBeacon(URL_, b)) return;
  fetch(URL_, {method: 'POST', body: b}).then(x => x.json()).then(x => { if (!x.ok && x.retry) dirty = true; }).catch(() => { dirty = true; });
}
function merge(c) { // eng yaxşi natija heç qaçon yöqolmaydi
  let d; try { d = JSON.parse(c.d); } catch (e) { return; }
  for (const k of NODES) { const a = S.t[k], b = d.t && d.t[k]; if (b) S.t[k] = a ? {...(b.c > a.c ? b : a), b: Math.max(a.b, b.b)} : b; }
  if (c.ts > (S.ts || 0)) { S.weak = d.weak || {}; S.run = d.run || null; S.held = d.held || {}; S.day = d.day || S.day; S.ts = c.ts; }
  if (d.id) S.id = d.id;
  save();
}
async function pull() {
  if (!URL_ || !S.pin) return;
  try { const c = await post({type: 'load', login: S.login, pin: S.pin}); if (c.ok && c.d && c.ts > (S.ts || 0)) { merge(c); if (!location.hash.slice(1)) home(); } else if (c.ok && S.ts > (c.ts || 0)) { dirty = true; push(); } } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.hidden) push(true); });
const share = t => 'https://t.me/share/url?url=' + encodeURIComponent('https://t.me/actual_english0') + '&text=' + encodeURIComponent(t);

/* ---------- arça ---------- */
const P = [[300, 150], [228, 222], [338, 262], [196, 322], [290, 352], [384, 378], [160, 436], [258, 462], [356, 488], [446, 512], [128, 560], [250, 588], [380, 606]];
const BODY = `<ellipse cx="300" cy="722" rx="215" ry="20" fill="#c5cfea"/><path d="M272 650h56v72h-56z" fill="#6f4c36"/>
 <path d="M300 372 510 640Q405 690 300 662 195 690 90 640Z" fill="#1f5b52"/><path d="M300 240 468 482Q384 522 300 498 216 522 132 482Z" fill="#286e60"/><path d="M300 82 412 318Q356 350 300 332 244 350 188 318Z" fill="#33826f"/>
 <path d="M90 640Q195 690 300 662 405 690 510 640L497 623Q405 668 300 642 195 668 103 623Z" fill="#d5ddf2"/>`;
const WIRE = P.map((p, i) => i ? `Q${(P[i - 1][0] + p[0]) / 2} ${(P[i - 1][1] + p[1]) / 2 + 26} ${p[0]} ${p[1]}` : `M${p[0]} ${p[1]}`).join(' ');
const STAR = 'M300 34l13 29 32 4-24 21 7 32-28-16-28 16 7-32-24-21 32-4z';
function tree() {
  const nx = nextK(), all = !nx;
  return `<svg class="tree" viewBox="50 10 500 740" role="group" aria-label="Arça: har bir çiroq bitta test">${BODY}
  ${all ? '<circle cx="300" cy="78" r="66" fill="#eac77a" opacity=".22"/>' : ''}<path d="${STAR}" fill="${all ? '#eac77a' : '#56638d'}"/>
  <path d="${WIRE}" fill="none" stroke="#16213f" stroke-width="4"/>
  ${NODES.map((k, i) => { const [x, y] = P[i], on = lit(k), c = COL[i % 6];
    return `<g class="bulb${k === justLit ? ' new' : ''}" tabindex="0" role="button" data-go="${k}" aria-label="${label(k)}${on ? ', yongan' : ''}"><circle cx="${x}" cy="${y}" r="42" fill="transparent"/>
    ${on ? `<circle class="halo" cx="${x}" cy="${y}" r="48" fill="${c}" opacity=".2"/>` : ''}${k === nx ? `<circle class="ring" cx="${x}" cy="${y}" r="35" fill="none" stroke="#eac77a" stroke-width="4"/>` : ''}
    <circle class="c" cx="${x}" cy="${y}" r="27" fill="${on ? c : '#2b3b6b'}" stroke="${on ? '#fff7e2' : '#7484b8'}" stroke-width="3"/><text x="${x}" y="${y + 7}" fill="${on ? '#1c1608' : '#ece6d8'}">${k[0] === 'u' ? k.slice(1) : 'T' + k[1]}</text></g>`; }).join('')}</svg>`;
}

/* ---------- kiriş: qoronği arça ---------- */
async function intro() {
  const tk = intro.tk = {}, ok = () => intro.tk === tk && $('.intro');
  app.innerHTML = `<div class="intro"><svg viewBox="50 10 500 740" aria-hidden="true">${BODY}<path id="is" d="${STAR}" fill="#56638d"/>${P.map((p, i) => `<circle class="b" style="--c:${COL[i % 6]}" cx="${p[0]}" cy="${p[1]}" r="20"/>`).join('')}</svg>
  <div style="min-height:96px" aria-live="polite"><p class="ln" id="ln">Bu arça hali qoronği.</p></div><button class="go" id="sk">Boşlaş</button></div>`;
  $('#sk').onclick = () => { intro.tk = null; S.intro = 1; save(); home(); $('#nm') && $('#nm').focus(); };
  const line = t => { const p = $('#ln').cloneNode(); p.textContent = t; $('#ln').replaceWith(p); };
  await wait(1900); if (!ok()) return;
  line('13 ta test. 13 ta çiroq.');
  for (const b of $$('.b')) { if (!ok()) return; b.classList.add('on'); await wait(150); }
  await wait(1100); if (!ok()) return;
  $$('.b').forEach(b => b.classList.remove('on')); await wait(700); if (!ok()) return;
  line('Ularni faqat siz yoqa olasiz.');
}

/* ---------- boş sahifa ---------- */
function home() {
  const n = nLit(), nx = nextK(), run = S.run, wk = weakList();
  app.innerHTML = `<div class="home"><div class="side"><h1>${!nx ? 'Arça töliq yondi!' : n ? `Yana ${13 - n} ta çiroq qoldi` : '13 ta çiroqni kim birinçi yoqadi?'}</h1>
  <p>${inn() ? `Salom, ${esc(S.name)}! ` : ''}Har bir çiroq – 30 talik test. Kamida 18 ta töğri javob uni yoqadi.</p>
  ${inn() ? `<div class="box"><b>${n} / 13 çiroq yondi</b><div class="bar"><i style="width:${n / 13 * 100}%"></i></div>
    ${run ? `<button class="go wide" data-go="${run.k}">Davom etiş: ${label(run.k)}, ${Math.min(run.i + 1, run.q.length)}-savol</button>` : nx ? `<button class="go wide" data-go="${nx}">${n ? 'Keyingi test' : 'Boşlaş'}: ${label(nx)}</button>` : '<p style="margin:0">Hamma testni yengdingiz. Tabriklaymiz!</p>'}
    ${wk.length ? `<button class="wide" data-go="zaif" style="margin-top:10px">Qayta öqiş kerak: ${wk.length} ta mavzu</button>` : ''}</div>`
  : `<form class="box" id="nf"><label for="nm"><b>Ism va familiyangiz</b></label><input id="nm" name="name" maxlength="40" required autocomplete="name" value="${esc(S.name)}" style="margin:8px 0 12px">${URL_ ? `<label for="pn"><b>4 xonali kod</b></label><input id="pn" name="kod" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off" style="margin:8px 0 6px"><p class="mut sm">Birinçi marta bölsa, özingiz öylab toping va eslab qoling. Boşqa telefondan ham şu ism va kod bilan kirasiz.</p>` : ''}<p id="er" role="alert" style="color:var(--bad)" hidden></p><button class="go wide">Kiriş</button><p class="mut sm" style="margin:12px 0 0">${URL_ ? 'Kirganingiz, ballingiz va xatolaringiz ustozga yuboriladi.' : 'Natijalaringiz şu telefonda saqlanadi. Doim bitta telefondan işlang.'}</p></form>`}
  </div>${tree()}</div>
  <p class="foot"><button class="link" id="cl">${S.calm ? 'Animatsiyani yoqiş' : 'Animatsiyani öçiriş'}</button><br>ulugbek_english1 · <a href="https://t.me/actual_english0" target="_blank" rel="noopener">t.me/actual_english0</a></p>`;
  justLit = null;
  $('#cl').onclick = () => { S.calm = S.calm ? 0 : 1; save(); document.body.classList.toggle('calm', !!S.calm); home(); };
  const f = $('#nf');
  if (f) f.onsubmit = async e => {
    e.preventDefault();
    const v = $('#nm').value.replace(/\s+/g, ' ').trim(), er = t => { $('#er').textContent = t; $('#er').hidden = false; };
    if (loginOf(v).length < 3) return er('Ism va familiyangizni töliq yozing.');
    if (URL_) {
      const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Tekşirilmoqda…';
      const back = t => { b.disabled = false; b.textContent = 'Kiriş'; er(t); };
      try {
        const login = loginOf(v), pin = await hash(login + ':' + $('#pn').value), c = await post({type: 'load', login, pin});
        if (c.e === 'pin') return back('Bu ism röyxatda bor, lekin kod mos kelmadi. Kodni tekşiring.');
        if (c.e === 'limit') return back('Kod köp marta xato kiritildi. Bir soatdan keyin urinib köring.');
        if (!c.ok) return back('Hozir ulanib bölmadi. Birozdan keyin qayta urining.');
        S.login = login; S.pin = pin; S.name = v; if (c.d) merge(c); else mark();
      } catch (x) { return back('Internet yöq. Ulanib, qayta urinib köring.'); }
    }
    S.name = v; save(); visit(); push(); home(); scrollTo(0, 0);
  };
}

/* ---------- test ---------- */
const BANK = {};                                   // savol id → savol
function index() { for (const u of D.units) { u.g.forEach((q, i) => BANK[`g${u.id}.${i}`] = q); u.v.forEach((q, i) => BANK[`v${u.id}.${i}`] = q); } for (const k in D.tests) D.tests[k].forEach((q, i) => BANK[`${k}.${i}`] = q); }
function ids(k) {
  const vs = (u, n) => mix(u.v.map((_, i) => `v${u.id}.${i}`)).slice(0, n);
  if (k[0] === 'u') { const u = unit(k.slice(1)); return mix([...u.g.map((_, i) => `g${u.id}.${i}`), ...vs(u, 15)]); }
  return mix([...D.tests[k].map((_, i) => `${k}.${i}`), ...D.units.filter(u => k === 't1' ? u.id < 6 : u.id > 5).flatMap(u => vs(u, k === 't1' ? 3 : u.id < 9 ? 3 : 2))]);
}
function start(k) {
  const run = S.run && S.run.k === k ? S.run : S.held[k] || null, o = S.t[k], exam = k[0] === 't';
  app.innerHTML = `<div class="nar"><button class="back" data-go="">← Arça</button><div class="start"><h1>${esc(D.hook[k])}</h1>
  <div class="box"><p><b>${label(k)}.</b> ${esc(sub(k))}${k[0] === 'u' ? ' va unit luğati' : ''}</p><p style="margin:0">30 ta savol: 15 ta grammatika, 15 ta luğat. ${exam ? 'Töğri javoblar oxirida körinadi.' : 'Har javobdan keyin izoh çiqadi.'}</p>${o ? `<p style="margin:12px 0 0" class="mut">Eng yaxşi natijangiz: ${o.b}/${o.n}</p>` : ''}</div>
  <button class="go wide" id="st">${run ? `Davom etiş, ${run.i + 1}-savoldan` : 'Testni boşlaş'}</button>${run ? '<button class="wide" id="re">Boşidan boşlaş</button>' : ''}</div></div>`;
  const begin = async fresh => {
    if (S.run && S.run.k !== k && !S.run.retry && S.run.i) S.held[S.run.k] = S.run;   // yarim qolgan boşqa test saqlanadi
    if (!fresh) S.run = run;
    delete S.held[k];
    if (fresh) { S.run = {k, q: ids(k), i: 0, r: 0, a: [], s: 0, ms: 0}; mark(); }
    if (!calm()) { const c = document.createElement('div'); c.className = 'cnt'; app.append(c); for (const x of ['3', '2', '1']) { c.innerHTML = `<b>${x}</b>`; await wait(620); if (!c.isConnected) return; } }
    play();
  };
  $('#st').onclick = e => { e.target.disabled = true; begin(!run); }; if (run) $('#re').onclick = () => begin(true);
}
const gx = (i, n) => 12 + i * (576 / (n - 1 || 1)), gy = i => 17 + 9 * Math.sin(i * .72);
function garland(R) {
  const n = R.q.length;
  return `<svg class="gar" viewBox="0 0 600 36" role="img" aria-label="${R.i + 1}-savol, jami ${n}"><path d="M${R.q.map((_, i) => gx(i, n) + ' ' + (gy(i) - 6)).join(' L')}" fill="none" stroke="#3a4b80" stroke-width="2"/>${R.q.map((q, i) => { const d = R.a[i] !== undefined, ok = d && !R.exam && R.a[i] === BANK[q].a; return `<circle cx="${gx(i, n)}" cy="${gy(i)}" r="7.5" class="${i === R.i ? 'now' : d ? 'm' : ''}" ${ok ? `style="fill:${COL[i % 6]}"` : R.exam && d ? 'style="fill:#a9b3d3"' : ''}/>`; }).join('')}</svg>`;
}
function fly(btn, i) { // töğri javobdan girlandaga uçqun
  const c = $$('.gar circle')[i], col = COL[i % 6]; if (!c) return;
  if (calm()) { c.style.fill = col; return; }
  const a = btn.getBoundingClientRect(), b = c.getBoundingClientRect(), f = document.createElement('i');
  f.className = 'fly'; f.style.cssText = `background:${col};left:${a.right - 40}px;top:${a.top + a.height / 2 - 7}px`; document.body.append(f);
  const dx = b.left + b.width / 2 - (a.right - 33), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  f.animate([{transform: 'none'}, {transform: `translate(${dx * .4 + 30}px,${dy * .65}px) scale(1.25)`, offset: .5}, {transform: `translate(${dx}px,${dy}px) scale(.8)`}], {duration: 560, easing: 'ease-in-out'}).onfinish = () => { f.remove(); c.style.fill = col; };
}
function play() {
  const R = S.run, n = R.q.length, q = BANK[R.q[R.i]]; R.exam = R.k[0] === 't' && !R.retry;
  if (R.i >= n) return finish();
  if (R.i === 15 && !R.rest) return rest();
  let t0 = Date.now();
  app.innerHTML = `<div class="nar"><button class="back" data-go="">← Saqlab çiqiş</button>${garland(R)}<div class="meta"><span class="mut">${R.i + 1} / ${n}</span><span class="streak" id="sk"></span></div>
  <div class="qq"><p class="q" lang="en">${gap(q.q)}</p><div class="op" lang="en">${mix([q.a, ...q.d]).map(o => `<button>${esc(o)}</button>`).join('')}</div><div id="fb" aria-live="polite"></div></div></div>`;
  const sk = $('#sk'); if (!R.exam && R.s > 2) sk.textContent = `${R.s} ta ketma-ket`;
  scrollTo(0, 0);
  $$('.op button').forEach(b => b.onclick = () => {
    const mine = b.textContent, ok = mine === q.a, i = R.i;
    R.a[i] = mine; if (ok) R.r++; R.s = ok ? R.s + 1 : 0; R.ms += Math.min(Date.now() - t0, 120000); R.i++; mark();
    $$('.op button').forEach(x => x.disabled = true);
    const next = () => R.i < n ? play() : finish();
    if (R.exam) { b.style.borderColor = 'var(--gold)'; return setTimeout(next, calm() ? 0 : 220); }
    $$('.op button').forEach(x => x.className = x.textContent === q.a ? 'r' : x === b ? 'w' : 'off');
    if (ok) { fly(b, i); if (R.s > 2) { sk.textContent = `${R.s} ta ketma-ket`; sk.classList.add('pop'); } }
    $('#fb').innerHTML = `<div class="note"><b style="color:var(--${ok ? 'ok' : 'bad'})">${ok ? 'Töğri' : 'Notöğri'}</b><br>${esc(q.n)}</div><button class="go wide" id="nx">${R.i < n ? 'Keyingi savol' : 'Natijani köriş'}</button>`;
    $('#nx').onclick = next; $('#nx').focus({preventScroll: true}); $('#nx').scrollIntoView({block: 'nearest', behavior: calm() ? 'auto' : 'smooth'});
  });
}
function rest() {
  S.run.rest = 1; mark(); push();
  app.innerHTML = `<div class="nar start"><h1>Yarmi ortda!</h1><div class="box"><p style="margin:0">Közingizga dam bering: 10 soniya derazadan uzoqqa qarang, bir neça marta köz yumib oçing.</p></div><button class="go wide" id="nx">Davom etamiz</button></div>`;
  $('#nx').onclick = play;
}

/* ---------- natija ---------- */
function group(R) { // xatolar: grammatika mavzulari va sözlar
  const g = {}, w = [];
  R.q.forEach((id, i) => { const q = BANK[id]; if (R.a[i] === q.a) return; if (q.t.endsWith('.v')) w.push({u: q.t.split('.')[0], w: q.n}); else g[q.t] = (g[q.t] || 0) + 1; });
  return {g: Object.entries(g).sort((a, b) => b[1] - a[1]), w};
}
function finish() {
  const R = S.run, n = R.q.length, k = R.k, o = S.t[k], was = lit(k), {g, w} = group(R);
  if (R.retry) { S.run = null; }
  else { S.t[k] = o ? {f: o.f, b: Math.max(o.b, R.r), l: R.r, n, c: o.c + 1} : {f: R.r, b: R.r, l: R.r, n, c: 1}; S.run = null; }
  // zaif mavzular: xato bölsa qöşiladi, şu mavzudagi hamma savol töğri bölsa öçadi
  const seen = new Set(R.q.map(id => BANK[id].t));
  for (const t of seen) { if (t.endsWith('.v')) continue; const e = g.find(x => x[0] === t); if (e) S.weak[t] = e[1]; else delete S.weak[t]; }
  if (!was && lit(k)) justLit = k;
  mark(); push();
  if (!R.retry) tell('result', {test: label(k), topicName: sub(k), r: R.r, n, attempt: S.t[k].c, first: S.t[k].f, best: S.t[k].b, min: Math.max(1, Math.round(R.ms / 60000)), done: Object.keys(S.t).length, lit: nLit(),
    grammar: g.map(([t, c]) => { const x = topic(t); return {u: +x.u, t: x.title, c}; }), words: w.map(x => ({u: +x.u, w: x.w}))});
  result(R, g, w, justLit === k);
}
function report(R, g, w) {
  return [`${S.name} · ${label(R.k)}: ${R.r}/${R.q.length}`, g.length ? 'Grammatika: ' + g.map(([t, c]) => `${topic(t).u}-unit, ${topic(t).title} (${c} ta xato)`).join('; ') : 'Grammatikada xato yöq', w.length ? 'Sözlar: ' + w.map(x => x.w).join('; ') : 'Luğatda xato yöq'].join('\n');
}
function result(R, g, w, neu) {
  const n = R.q.length, p = R.r / n, st = p >= .9 ? 3 : p >= .75 ? 2 : p >= PASS ? 1 : 0, bad = R.q.map((id, i) => [id, BANK[id], R.a[i]]).filter(x => x[1].a !== x[2]);
  const h = R.retry ? (bad.length ? 'Yana ozgina qoldi' : 'Hamma xato tuzatildi!') : st === 3 ? 'A’lo natija!' : st ? (neu ? 'Çiroq yondi!' : 'Yaxşi natija!') : 'Bu safar yonmadi';
  app.innerHTML = `<div class="nar"><div class="box scr"><div class="stars" role="img" aria-label="${st} ta yulduz">${[1, 2, 3].map(i => `<svg viewBox="240 30 120 94" class="${i <= st ? 'y' : ''}" style="animation-delay:${i * .22}s"><path d="${STAR}"/></svg>`).join('')}</div>
  <h2>${h}</h2><strong><span id="num">${calm() ? R.r : 0}</span>/${n}</strong>
  <p class="mut">${!st && !R.retry ? `Çiroq uçun 18 ta kerak. Pastdagi mavzularni öqib, qayta urinib köring.` : bad.length ? 'Pastda aynan nimani qayta öqiş kerakligi yozilgan.' : 'Bitta ham xato yöq.'}</p>
  ${R.retry ? '' : URL_ ? '<p class="sm" id="sent" role="status">Ustozga yuborilmoqda…</p>' : `<a class="btn" target="_blank" rel="noopener" href="${esc(share(report(R, g, w)))}">Natijani ustozga yuboriş</a>`}</div>
  ${g.length ? `<h2>Şu mavzularni qayta öqing</h2>${topics(g)}` : ''}
  ${w.length ? `<h2 style="margin-top:26px">Şu sözlarni takrorlang</h2><ul class="words">${w.map(x => `<li>${esc(x.w)}</li>`).join('')}</ul>` : ''}
  <div class="row" style="margin-top:24px">${bad.length ? '<button class="go" id="fx">Xatolarimni qayta işlaş</button>' : ''}<button data-go="">Arçaga qaytiş</button></div>
  ${bad.length ? `<details><summary>Hamma xatolarim (${bad.length})</summary>${bad.map(([, q, m]) => `<div class="note"><span lang="en">${gap(q.q)}</span><br><b style="color:var(--ok)">${esc(q.a)}</b> <span class="mut">· siz: ${esc(m)}</span><br><span class="sm">${esc(q.n)}</span></div>`).join('')}</details>` : ''}</div>`;
  scrollTo(0, 0); flush();
  if (bad.length) $('#fx').onclick = () => { S.run = {k: R.k, q: mix(bad.map(x => x[0])), i: 0, r: 0, a: [], s: 0, ms: 0, retry: 1, rest: 1}; save(); play(); };
  if (!calm()) { const e = $('#num'), t = performance.now(); const f = x => { const y = Math.min(1, (x - t) / 900); e.textContent = Math.round(R.r * (1 - (1 - y) ** 3)); if (y < 1 && e.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); if (st) confetti(st * 12); }
}
const topics = g => g.map(([t, c]) => { const x = topic(t); return `<div class="top"><h3>${esc(x.title)}</h3><span class="mut">${x.u}-unit, ${esc(unit(x.u).gt)} · </span><span class="cntr">${c} ta xato</span><p class="ex">${x.ex}</p></div>`; }).join('');
function confetti(n) { for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${Math.random() * 100}%;background:${COL[i % 6]}`; document.body.append(c); c.animate([{transform: 'none', opacity: .9}, {transform: `translate(${Math.random() * 120 - 60}px,${innerHeight * (.6 + Math.random() * .5)}px) rotate(${Math.random() * 540}deg)`, opacity: 0}], {duration: 2200 + Math.random() * 1400, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.3,.6,1)', fill: 'both'}).onfinish = () => c.remove(); } }
const weakList = () => Object.entries(S.weak).sort((a, b) => parseFloat(a[0]) - parseFloat(b[0]));
function weakPage() { const g = weakList(); app.innerHTML = `<div class="nar"><button class="back" data-go="">← Arça</button><h1>Qayta öqiş kerak</h1><p style="margin-top:12px">${g.length ? 'Testda şu mavzularda xato qildingiz. Mavzuni öqib, unit testini qayta işlang: xatosiz ötsangiz, mavzu röyxatdan öçadi.' : 'Hozirça zaif mavzu yöq.'}</p>${topics(g)}</div>`; }

/* ---------- yönaliş ---------- */
function route() {
  const h = location.hash.slice(1); scrollTo(0, 0); intro.tk = null; document.querySelectorAll('.conf,.fly').forEach(x => x.remove());
  if (!S.intro && !inn()) return calm() ? home() : intro();
  if (inn() && NODES.includes(h)) return start(h);
  if (inn() && h === 'zaif') return weakPage();
  home();
}
app.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; if (!inn()) { const f = $('#nm'); if (f) f.focus(); return; } go(b.dataset.go); });
app.addEventListener('keydown', e => { const b = e.target.closest('.bulb'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.dispatchEvent(new MouseEvent('click', {bubbles: true})); } });
addEventListener('hashchange', route);
document.body.classList.toggle('calm', !!S.calm);
document.querySelector('.snow').innerHTML = Array.from({length: 14}, (_, i) => { const s = 2 + i % 3; return `<i style="left:${i * 7.2}%;width:${s}px;height:${s}px;animation-duration:${20 + i * 7 % 16}s;animation-delay:-${i * 5 % 30}s"></i>`; }).join('');
fetch('data.json').then(r => r.json()).then(d => { D = d; index(); route(); pull().then(visit); flush(); }).catch(() => { app.innerHTML = '<p>Testlar yuklanmadi. Internetni tekşirib, sahifani yangilang.</p>'; });
}
