// STM A2 testlar — ulugbek_english1 · t.me/actual_english0
{
const app = document.getElementById('app'), KEY = 'a2_test_v1', PASS = .6;
const COL = ['#ee8478', '#efcf78', '#7fcbe8', '#92d6a0', '#e3a6dc', '#efb27a'];
const URL_ = window.NOTIFY_URL || '';
let D, justLit = null;

/* ---------- xotira ---------- */
let S = {id: '', name: '', lv: '', t: {}, weak: {}, run: null, held: {}, out: [], day: '', intro: 0, calm: 0, login: '', pin: '', ts: 0};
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
// Daraja: A2 kalitlari eski körinişda (u1, t1), A1 kalitlari "a1-" bilan (a1-u1, a1-t1). Eski natijalar buzilmaydi.
const N2 = ['u1', 'u2', 'u3', 'u4', 'u5', 't1', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 't2'];
const N1 = [...Array.from({length: 12}, (_, i) => 'a1-u' + (i + 1)), 'a1-t1'];
const ALL = [...N1, ...N2], lvOf = k => (k.startsWith('a1-') ? 'a1' : 'a2'), raw = k => k.replace('a1-', '');
const nodes = lv => ((lv || S.lv) === 'a1' ? N1 : N2);
const unit = (n, lv) => D[lv || S.lv || 'a2'].units.find(u => u.id === +n);
const label = k => { const x = raw(k); return x[0] === 'u' ? x.slice(1) + '-unit' : lvOf(k) === 'a1' ? 'yakuniy test' : x.slice(1) + '-aralaş test'; };
const full = k => lvOf(k).toUpperCase() + ' · ' + label(k);
const sub = k => { const x = raw(k); return x[0] === 'u' ? unit(x.slice(1), lvOf(k)).gt : lvOf(k) === 'a1' ? '1–12-unitlar' : x === 't1' ? '1–5-unitlar' : '6–11-unitlar'; };
const hook = k => { const x = raw(k), d = D[lvOf(k)]; return d.hook[x] || unit(x.slice(1), lvOf(k)).hook; };
const best = k => (S.t[k] ? S.t[k].b / S.t[k].n : 0);
const lit = k => best(k) >= PASS;
const nLit = lv => nodes(lv).filter(lit).length;
const nDone = lv => nodes(lv).filter(k => S.t[k]).length;
const nextK = () => nodes().find(k => !lit(k));
const topic = t => { const lv = lvOf(t), [u, i] = raw(t).split('.'), x = unit(u, lv); return i === 'v' ? {u, title: 'Luğat', ex: '', gt: x.gt} : {u, title: x.rule[i][0], ex: x.rule[i][1], gt: x.gt}; };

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
function visit() { const d = new Date().toDateString(); if (inn() && S.day !== d) { const first = !S.day; S.day = d; mark(); tell(first ? 'join' : 'visit', {done: nDone('a1') + nDone('a2'), lit: nLit('a1') + nLit('a2'), a1: nDone('a1'), a2: nDone('a2')}); } }
/* ---------- bulut: natija telefon yoki brauzer almaşganda ham saqlanadi ---------- */
const loginOf = n => n.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
async function hash(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('a2:' + t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
let dirty = false;
const mark = () => { S.ts = Date.now(); dirty = true; save(); };
function push(last) {
  if (!URL_ || !S.pin || !dirty) return;
  dirty = false;
  const b = JSON.stringify({type: 'save', login: S.login, pin: S.pin, ts: S.ts, name: S.name, d: JSON.stringify({id: S.id, lv: S.lv, t: S.t, weak: S.weak, run: S.run, held: S.held, day: S.day})});
  if (last && navigator.sendBeacon && navigator.sendBeacon(URL_, b)) return;
  fetch(URL_, {method: 'POST', body: b}).then(x => x.json()).then(x => { if (!x.ok && x.retry) dirty = true; }).catch(() => { dirty = true; });
}
function merge(c) { // eng yaxşi natija heç qaçon yöqolmaydi
  let d; try { d = JSON.parse(c.d); } catch (e) { return; }
  for (const k of ALL) { const a = S.t[k], b = d.t && d.t[k]; if (b) S.t[k] = a ? {...(b.c > a.c ? b : a), b: Math.max(a.b, b.b)} : b; }
  if (c.ts > (S.ts || 0)) { S.weak = d.weak || {}; S.run = d.run || null; S.held = d.held || {}; S.day = d.day || S.day; S.lv = d.lv || S.lv; S.ts = c.ts; }
  if (d.id) S.id = d.id;
  save();
}
async function pull() {
  if (!URL_ || !S.pin) return;
  try { const c = await post({type: 'load', login: S.login, pin: S.pin}); if (c.ok && c.d && c.ts > (S.ts || 0)) { merge(c); if (!location.hash.slice(1)) home(); } else if (c.ok && S.ts > (c.ts || 0)) { dirty = true; push(); } } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.hidden) push(true); });
const share = t => 'https://t.me/share/url?url=' + encodeURIComponent('https://t.me/actual_english0') + '&text=' + encodeURIComponent(t);

/* ---------- arça (3D sahna: scene.js) ---------- */
let T3 = null;
const state = () => nodes().map(k => +lit(k));
const stopTree = () => { if (T3) { T3.stop(); T3 = null; } };
function treeHtml() {
  const nx = nextK();
  return `<div class="tree" id="tr" role="group" aria-label="Arça: har bir şar bitta test">${nodes().map((k, i) => { const [x, y, z] = Tree.B[i], on = lit(k), n = raw(k);
    return `<button class="ball${on ? ' on' : ''}${k === nx ? ' next' : ''}" data-go="${k}" style="left:${x * 100}%;top:${y * 100}%;--k:${z}" aria-label="${label(k)}${on ? ', yongan' : ''}">${n[0] === 'u' ? n.slice(1) : lvOf(k) === 'a1' ? 'T' : 'T' + n[1]}</button>`; }).join('')}</div>`;
}
function growTree(from) { stopTree(); T3 = Tree.mount($('#tr'), state(), {from, still: calm()}); }
const ad = `<a class="ad" href="https://t.me/actual_english0" target="_blank" rel="noopener"><img src="img/logo.webp" alt="" width="76" height="76"><span><b>Ulugbek | Actual English</b><i>Har kuni test, yangi söz va köp uçraydigan xatolar tahlili</i><em>Telegram kanalga qöşiliş</em></span></a>`;

/* ---------- kiriş: qoronği arça ---------- */
async function intro() {
  const tk = intro.tk = {}, ok = () => intro.tk === tk && $('.intro');
  app.innerHTML = `<div class="intro"><div class="tree" id="tr"></div><div class="cap"><p class="ln" id="ln">Bu arça hali qoronği.</p><button class="go" id="sk">Boşlaş</button></div></div>`;
  scene('intro'); stopTree(); T3 = Tree.mount($('#tr'), Array(13).fill(0), {still: calm()});
  $('#sk').onclick = () => { intro.tk = null; S.intro = 1; save(); home(); scrollTo(0, 0); };
  const line = t => { const p = $('#ln').cloneNode(); p.textContent = t; $('#ln').replaceWith(p); };
  for (let i = 0; i < 100 && ok() && !$('#tr.ok'); i++) await new Promise(r => setTimeout(r, 100));   // avval arça körinsin (köpi bilan 10 s)
  await wait(2600); if (!ok()) return;
  line('13 ta test. 13 ta çiroq.');
  const v = Array(13).fill(0);
  for (let i = 0; i < 13; i++) { if (!ok()) return; v[i] = 1; T3.set(v); await wait(190); }
  await wait(2200); if (!ok()) return;
  T3.set(Array(13).fill(0)); await wait(900); if (!ok()) return;
  line('Ularni faqat siz yoqa olasiz.');
}

/* ---------- fon: boş sahifa va natijada jonli, testda tinç ---------- */
function scene(m) { document.body.dataset.scene = m; Tree.snow(m !== 'test' && !calm()); if (m !== 'home' && m !== 'intro') stopTree(); }

/* ---------- boş sahifa ---------- */
const HELP = 'https://t.me/ulugbek_english1';
const LV = {a1: ['A1', 'Boşlanğiç', 'to be, have got, Present, Past va Future Simple, can', '12 ta unit'], a2: ['A2', 'Keyingi bosqiç', 'qiyosiy daraja, Present Perfect, modal fe’llar, passive, conditionals', '11 ta unit']};
function levels() {
  scene('level');
  app.innerHTML = `<div class="nar"><h1 style="margin:14px 0 8px">Qaysi darajada işlaysiz?</h1><p>Har darajaning öz arçasi bor. Istalgan payt almaştirişingiz mumkin, ikkala natija ham saqlanadi.</p>
  <div class="lvs">${['a1', 'a2'].map(k => { const [a, b, c, d] = LV[k], n = nLit(k); return `<button data-lv="${k}"><strong>${a}</strong><span><b>${b}</b><i>${c}</i><em>${n ? `${n} / 13 çiroq yongan` : `${d}, 13 ta test`}</em></span></button>`; }).join('')}</div></div>`;
  $$('[data-lv]').forEach(b => b.onclick = () => { S.lv = b.dataset.lv; mark(); push(); history.replaceState(null, '', location.pathname + location.search); home(); scrollTo(0, 0); });
}
function home() {
  if (inn() && !S.lv) { if (N2.some(k => S.t[k]) || (S.run && lvOf(S.run.k) === 'a2')) S.lv = 'a2'; else return levels(); }
  const n = nLit(), nx = nextK(), run = S.run && lvOf(S.run.k) === S.lv ? S.run : null, wk = weakList();
  app.innerHTML = `<div class="home"><div class="side">${inn() ? `<div class="seg" role="group" aria-label="Daraja">${['a1', 'a2'].map(k => `<button aria-pressed="${k === S.lv}" data-lv="${k}">${k.toUpperCase()}</button>`).join('')}</div>` : ''}<h1>${!nx ? 'Arça töliq yondi!' : n ? `Yana ${13 - n} ta çiroq qoldi` : '13 ta çiroqni kim birinçi yoqadi?'}</h1>
  <p>${inn() ? `Salom, ${esc(S.name)}! ` : ''}Har bir çiroq – 30 talik test. Kamida 18 ta töğri javob uni yoqadi.</p>
  ${inn() ? `<div class="box"><b>${n} / 13 çiroq yondi</b><div class="bar"><i style="width:${n / 13 * 100}%"></i></div>
    ${run ? `<button class="go wide" data-go="${run.k}">Davom etiş: ${label(run.k)}, ${Math.min(run.i + 1, run.q.length)}-savol</button>` : nx ? `<button class="go wide" data-go="${nx}">${n ? 'Keyingi test' : 'Boşlaş'}: ${label(nx)}</button>` : '<p style="margin:0">Hamma testni yengdingiz. Tabriklaymiz!</p>'}
    ${wk.length ? `<button class="wide" data-go="zaif" style="margin-top:10px">Qayta öqiş kerak: ${wk.length} ta mavzu</button>` : ''}</div>`
  : `<form class="box" id="nf"><label for="nm"><b>Ism va familiyangiz</b></label><input id="nm" name="name" maxlength="40" required autocomplete="name" value="${esc(S.name)}" style="margin:8px 0 12px">${URL_ ? `<label for="pn"><b>4 xonali kod</b></label><input id="pn" name="kod" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off" style="margin:8px 0 6px"><p class="mut sm">Birinçi marta bölsa, özingiz öylab toping va eslab qoling. Boşqa telefondan ham şu ism va kod bilan kirasiz. <a href="${HELP}" target="_blank" rel="noopener">Kodni unutdingizmi?</a></p>` : ''}<p id="er" role="alert" style="color:var(--bad)" hidden></p><button class="go wide">Kiriş</button><p class="mut sm" style="margin:12px 0 0">${URL_ ? 'Kirganingiz, ballingiz va xatolaringiz ustozga yuboriladi.' : 'Natijalaringiz şu telefonda saqlanadi. Doim bitta telefondan işlang.'}</p></form>`}
  ${ad}</div>${treeHtml()}</div>
  <p class="foot"><button class="link" id="cl">${S.calm ? 'Animatsiyani yoqiş' : 'Animatsiyani öçiriş'}</button><br><a href="${HELP}" target="_blank" rel="noopener">Ustozga yoziş: @ulugbek_english1</a></p>`;
  { const f = state(); if (justLit) { const j = nodes().indexOf(justLit); if (j >= 0) f[j] = 0; } growTree(justLit ? f : null); justLit = null; }
  scene('home');
  $('#cl').onclick = () => { S.calm = S.calm ? 0 : 1; save(); document.body.classList.toggle('calm', !!S.calm); Tree.snow(false); home(); };
  $$('.seg [data-lv]').forEach(b => b.onclick = () => { if (S.lv !== b.dataset.lv) { S.lv = b.dataset.lv; mark(); push(); home(); } });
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
function index() {
  for (const lv of ['a1', 'a2']) { const p = lv === 'a1' ? 'a1-' : '', d = D[lv];
    for (const u of d.units) { u.g.forEach((q, i) => BANK[`${p}g${u.id}.${i}`] = q); u.v.forEach((q, i) => BANK[`${p}v${u.id}.${i}`] = q); }
    for (const k in d.tests) d.tests[k].forEach((q, i) => BANK[`${p}${k}.${i}`] = q); }
}
function ids(k) {
  const lv = lvOf(k), p = lv === 'a1' ? 'a1-' : '', x = raw(k), d = D[lv];
  const vs = (u, n) => mix(u.v.map((_, i) => `${p}v${u.id}.${i}`)).slice(0, n);
  if (x[0] === 'u') { const u = unit(x.slice(1), lv); return mix([...u.g.map((_, i) => `${p}g${u.id}.${i}`), ...vs(u, 15)]); }
  const g = d.tests[x].map((_, i) => `${p}${x}.${i}`);
  if (lv === 'a1') { const a = d.units.map(u => vs(u, 2)); return mix([...g, ...a.map(y => y[0]), ...mix(a.map(y => y[1])).slice(0, 3)]); }
  return mix([...g, ...d.units.filter(u => x === 't1' ? u.id < 6 : u.id > 5).flatMap(u => vs(u, x === 't1' ? 3 : u.id < 9 ? 3 : 2))]);
}
function start(k) {
  scene('test');
  const run = S.run && S.run.k === k ? S.run : S.held[k] || null, o = S.t[k], exam = raw(k)[0] === 't';
  app.innerHTML = `<div class="nar"><button class="back" data-go="">← Arça</button><div class="start"><h1>${esc(hook(k))}</h1>
  <div class="box"><p><b>${full(k)}.</b> ${esc(sub(k))}${raw(k)[0] === 'u' ? ' va unit luğati' : ''}</p><p style="margin:0">30 ta savol: 15 ta grammatika, 15 ta luğat. ${exam ? 'Töğri javoblar oxirida körinadi.' : 'Har javobdan keyin izoh çiqadi.'}</p>${o ? `<p style="margin:12px 0 0" class="mut">Eng yaxşi natijangiz: ${o.b}/${o.n}</p>` : ''}</div>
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
  return `<svg class="gar" viewBox="0 0 600 36" role="img" aria-label="${R.i + 1}-savol, jami ${n}"><path d="M${R.q.map((_, i) => gx(i, n) + ' ' + (gy(i) - 6)).join(' L')}" fill="none" stroke="#46568c" stroke-width="2"/>${R.q.map((q, i) => { const d = R.a[i] !== undefined, ok = d && !R.exam && R.a[i] === BANK[q].a; return `<circle cx="${gx(i, n)}" cy="${gy(i)}" r="8" class="${i === R.i ? 'now' : d ? 'm' : ''}" ${ok ? `style="fill:${COL[i % 6]}"` : R.exam && d ? 'style="fill:#a9b3d3"' : ''}/>`; }).join('')}${R.q.map((q, i) => `<ellipse cx="${gx(i, n) - 2.4}" cy="${gy(i) - 3}" rx="2.6" ry="1.7"/>`).join('')}</svg>`;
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
  const R = S.run, n = R.q.length, q = BANK[R.q[R.i]]; R.exam = raw(R.k)[0] === 't' && !R.retry;
  if (R.i >= n) return finish();
  if (R.i === 15 && !R.rest) return rest();
  let t0 = Date.now(); scene('test');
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
  R.q.forEach((id, i) => { const q = BANK[id]; if (R.a[i] === q.a) return; if (q.t.endsWith('.v')) w.push({u: raw(q.t).split('.')[0], w: q.n}); else g[q.t] = (g[q.t] || 0) + 1; });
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
  if (!R.retry) tell('result', {level: lvOf(k).toUpperCase(), test: label(k), topicName: sub(k), r: R.r, n, attempt: S.t[k].c, first: S.t[k].f, best: S.t[k].b, min: Math.max(1, Math.round(R.ms / 60000)), done: nDone(lvOf(k)), lit: nLit(lvOf(k)),
    grammar: g.map(([t, c]) => { const x = topic(t); return {u: +x.u, t: x.title, c}; }), words: w.map(x => ({u: +x.u, w: x.w}))});
  result(R, g, w, justLit === k);
}
function report(R, g, w) {
  return [`${S.name} · ${full(R.k)}: ${R.r}/${R.q.length}`, g.length ? 'Grammatika: ' + g.map(([t, c]) => `${topic(t).u}-unit, ${topic(t).title} (${c} ta xato)`).join('; ') : 'Grammatikada xato yöq', w.length ? 'Sözlar: ' + w.map(x => x.w).join('; ') : 'Luğatda xato yöq'].join('\n');
}
function result(R, g, w, neu) {
  scene('result');
  const n = R.q.length, p = R.r / n, st = p >= .9 ? 3 : p >= .75 ? 2 : p >= PASS ? 1 : 0, bad = R.q.map((id, i) => [id, BANK[id], R.a[i]]).filter(x => x[1].a !== x[2]);
  const h = R.retry ? (bad.length ? 'Yana ozgina qoldi' : 'Hamma xato tuzatildi!') : st === 3 ? 'A’lo natija!' : st ? (neu ? 'Çiroq yondi!' : 'Yaxşi natija!') : 'Bu safar yonmadi';
  app.innerHTML = `<div class="nar"><div class="box scr"><div class="stars" role="img" aria-label="${st} ta yulduz">${[1, 2, 3].map(i => `<img src="img/star${i <= st ? 1 : 0}.webp" alt="" width="72" height="72" class="${i <= st ? 'y' : ''}" style="animation-delay:${i * .22}s">`).join('')}</div>
  <h2>${h}</h2><strong><span id="num">${calm() ? R.r : 0}</span>/${n}</strong>
  <p class="mut">${!st && !R.retry ? `Çiroq uçun 18 ta kerak. Pastdagi mavzularni öqib, qayta urinib köring.` : bad.length ? 'Pastda aynan nimani qayta öqiş kerakligi yozilgan.' : 'Bitta ham xato yöq.'}</p>
  ${R.retry ? '' : URL_ ? '<p class="sm" id="sent" role="status">Ustozga yuborilmoqda…</p>' : `<a class="btn" target="_blank" rel="noopener" href="${esc(share(report(R, g, w)))}">Natijani ustozga yuboriş</a>`}</div>
  ${g.length ? `<h2>Şu mavzularni qayta öqing</h2>${topics(g)}` : ''}
  ${w.length ? `<h2 style="margin-top:26px">Şu sözlarni takrorlang</h2><ul class="words">${w.map(x => `<li>${esc(x.w)}</li>`).join('')}</ul>` : ''}
  <div class="row" style="margin-top:24px">${bad.length ? '<button class="go" id="fx">Xatolarimni qayta işlaş</button>' : ''}<button data-go="">Arçaga qaytiş</button></div>
  ${bad.length ? `<details><summary>Hamma xatolarim (${bad.length})</summary>${bad.map(([, q, m]) => `<div class="note"><span lang="en">${gap(q.q)}</span><br><b style="color:var(--ok)">${esc(q.a)}</b> <span class="mut">· siz: ${esc(m)}</span><br><span class="sm">${esc(q.n)}</span></div>`).join('')}</details>` : ''}${ad}</div>`;
  scrollTo(0, 0); flush();
  if (bad.length) $('#fx').onclick = () => { S.run = {k: R.k, q: mix(bad.map(x => x[0])), i: 0, r: 0, a: [], s: 0, ms: 0, retry: 1, rest: 1}; save(); play(); };
  if (!calm()) { const e = $('#num'), t = performance.now(); const f = x => { const y = Math.min(1, (x - t) / 900); e.textContent = Math.round(R.r * (1 - (1 - y) ** 3)); if (y < 1 && e.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); if (st) confetti(st * 12); }
}
const topics = g => g.map(([t, c]) => { const x = topic(t); return `<div class="top"><h3>${esc(x.title)}</h3><span class="mut">${x.u}-unit, ${esc(x.gt)} · </span><span class="cntr">${c} ta xato</span><p class="ex">${x.ex}</p></div>`; }).join('');
function confetti(n) { for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${Math.random() * 100}%;background:${COL[i % 6]}`; document.body.append(c); c.animate([{transform: 'none', opacity: .9}, {transform: `translate(${Math.random() * 120 - 60}px,${innerHeight * (.6 + Math.random() * .5)}px) rotate(${Math.random() * 540}deg)`, opacity: 0}], {duration: 2200 + Math.random() * 1400, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.3,.6,1)', fill: 'both'}).onfinish = () => c.remove(); } }
const weakList = () => Object.entries(S.weak).filter(x => lvOf(x[0]) === S.lv).sort((a, b) => parseFloat(raw(a[0])) - parseFloat(raw(b[0])));
function weakPage() { scene('test'); const g = weakList(); app.innerHTML = `<div class="nar"><button class="back" data-go="">← Arça</button><h1>Qayta öqiş kerak</h1><p style="margin-top:12px">${g.length ? 'Testda şu mavzularda xato qildingiz. Mavzuni öqib, unit testini qayta işlang: xatosiz ötsangiz, mavzu röyxatdan öçadi.' : 'Hozirça zaif mavzu yöq.'}</p>${topics(g)}</div>`; }

/* ---------- yönaliş ---------- */
function route() {
  const h = location.hash.slice(1); scrollTo(0, 0); intro.tk = null; document.querySelectorAll('.conf,.fly').forEach(x => x.remove());
  if (!S.intro && !inn()) return calm() ? home() : intro();
  if (inn() && ALL.includes(h)) { S.lv = lvOf(h); return start(h); }
  if (inn() && h === 'daraja') return levels();
  if (inn() && S.lv && h === 'zaif') return weakPage();
  home();
}
app.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; if (!inn()) { const f = $('#nm'); if (f) f.focus(); return; } go(b.dataset.go); });
app.addEventListener('keydown', e => { const b = e.target.closest('.bulb'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.dispatchEvent(new MouseEvent('click', {bubbles: true})); } });
addEventListener('hashchange', route);
document.body.classList.toggle('calm', !!S.calm);
fetch('data.json').then(r => r.json()).then(d => { D = d; index(); route(); pull().then(visit); flush(); }).catch(() => { app.innerHTML = '<p>Testlar yuklanmadi. Internetni tekşirib, sahifani yangilang.</p>'; });
}
