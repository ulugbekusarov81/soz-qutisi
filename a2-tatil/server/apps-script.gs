/** @OnlyCurrentDoc */
// STM A2 testlar: natijani Google Sheets'ga yozadi va ustozga Telegram xabari yuboradi.
// ulugbek_english1 · t.me/actual_english0
//
// Token KODGA YOZILMAYDI. U "Project Settings → Script Properties" ichida BOT_TOKEN nomi bilan turadi.
// O‘rnatish tartibi: README.md

const TZ = 'Asia/Tashkent';
const KOD = 'USTOZ-A2';                 // ustoz botga shu so‘zni yozadi, bot uning chat ID sini shundan taniydi
const HEAD = ['Vaqt', 'O‘quvchi', 'Hodisa', 'Test', 'Ball', 'Savol', 'Foiz', 'Urinish', 'Daqiqa', 'Ishlagan testlari', 'Yongan chiroqlar', 'Grammatika xatolari', 'Lug‘at xatolari', 'O‘quvchi ID', 'Hodisa ID', 'Daraja'];

/* ---------- bir marta ishga tushiriladi ---------- */
function sozlash() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('BOT_TOKEN')) throw new Error('Avval Script Properties ichiga BOT_TOKEN ni kiriting.');
  const r = tg_('getUpdates', { limit: 100 });
  if (!r.ok) throw new Error('Telegram javobi: ' + r.description);
  const m = (r.result || []).map(function (u) { return u.message; })
    .filter(function (x) { return x && x.chat && x.chat.type === 'private' && String(x.text || '').toUpperCase().replace(/[^A-Z0-9]/g, '') === KOD.replace(/[^A-Z0-9]/g, ''); }).pop();
  if (m) p.setProperty('CHAT_ID', String(m.chat.id));
  if (!p.getProperty('CHAT_ID')) throw new Error('Telegramda @' + tg_('getMe', {}).result.username + ' botini ochib, ' + KOD + ' deb yozing va sozlash ni yana ishga tushiring. (Botda ko‘ringan xabarlar: ' + (r.result || []).length + ')');
  sheet_(); progressSheet_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'kunlikHisobot') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('kunlikHisobot').timeBased().atHour(21).everyDays(1).inTimezone(TZ).create();
  const s = send_('✅ Ulandi. A2 testlari natijalari endi shu yerga keladi.\nHar kuni soat 21:00–22:00 orasida umumiy hisobot ham yuboriladi.');
  if (!s) throw new Error('Xabar yuborilmadi. Tokenni tekshiring.');
}

/* ---------- saytdan keladigan xabarlar ---------- */
function doGet() { return out_({ ok: true, app: 'a2-testlar' }); }
function doPost(e) {
  let m;
  try { m = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, e: 'json' }); }
  return out_(handle_(m));
}
function handle_(m) {
  if (!m || typeof m !== 'object') return { ok: false, e: 'data' };
  if (m.type === 'load' || m.type === 'save') return progress_(m);
  const type = String(m.type || ''), id = String(m.e || ''), sid = String(m.sid || '');
  if (['join', 'visit', 'result'].indexOf(type) < 0 || !/^[a-z0-9]{8,30}$/.test(id) || !/^[a-z0-9]{8,30}$/.test(sid)) return { ok: false, e: 'data' };
  const name = clean_(m.name, 40);
  if (name.length < 3) return { ok: false, e: 'name' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, retry: true };
  try {
    const c = CacheService.getScriptCache();
    if (c.get('e' + id)) return { ok: true, dup: true };
    const k = 'n' + sid, cnt = Number(c.get(k)) || 0;          // bitta telefondan soatiga 40 tadan ko‘p emas
    if (cnt >= 40) return { ok: false, e: 'limit' };
    c.put(k, String(cnt + 1), 3600);
    const all = Number(c.get('all')) || 0;                      // hammasi bo‘lib soatiga 600 ta
    if (all >= 600) return { ok: false, e: 'limit' };
    c.put('all', String(all + 1), 3600);

    const n = num_(m.n, 1, 100), r = Math.min(num_(m.r, 0, 100), n), done = num_(m.done, 0, 26), lit = num_(m.lit, 0, 26);
    const g = list_(m.grammar).map(function (x) { return num_(x.u, 1, 12) + '-unit: ' + clean_(x.t, 60) + ' (' + num_(x.c, 1, 30) + ')'; });
    const w = list_(m.words).map(function (x) { return clean_(x.w, 60); });
    const now = new Date(), res = type === 'result', pct = Math.round(r / n * 100), test = clean_(m.test, 30), lv = m.level === 'A1' ? 'A1' : 'A2';
    sheet_().appendRow([now, name, { join: 'Birinchi kirish', visit: 'Kirdi', result: 'Test' }[type], res ? lv + ' · ' + test : '', res ? r : '', res ? n : '', res ? pct : '',
      res ? num_(m.attempt, 1, 999) : '', res ? num_(m.min, 1, 999) : '', done, lit, res ? g.join('; ') : '', res ? w.join('; ') : '', sid, id, res ? lv : ''].map(safe_));
    c.put('e' + id, '1', 21600);

    const at = Utilities.formatDate(now, TZ, 'HH:mm');
    if (type === 'join') send_('🆕 ' + name + ' platformaga birinchi marta kirdi (' + at + ')');
    else if (type === 'visit') send_('🟢 ' + name + ' kirdi (' + at + '). Ishlagan testlari: A1 – ' + num_(m.a1, 0, 13) + '/13, A2 – ' + num_(m.a2, 0, 13) + '/13');
    else send_([(pct >= 60 ? '✅ ' : '⚠️ ') + name + ' · ' + lv + ' daraja', test + ' (' + clean_(m.topicName, 60) + ')', 'Ball: ' + r + '/' + n + ' (' + pct + '%), ' + num_(m.attempt, 1, 999) + '-urinish, ' + num_(m.min, 1, 999) + ' daqiqa',
      lv + ' bo‘yicha ishlagan testlari: ' + done + '/13, yongan chiroqlar: ' + lit + '/13', '',
      g.length ? '📕 Qayta o‘qishi kerak:\n' + g.map(function (x) { return '• ' + x.replace(/ \((\d+)\)$/, ' – $1 ta xato'); }).join('\n') : '📗 Grammatikada xato yo‘q',
      '', w.length ? '🔤 Bilmagan so‘zlari (' + w.length + '):\n' + w.join('\n') : '🔤 Lug‘atda xato yo‘q'].join('\n'));
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/* ---------- o‘quvchi natijasi: boshqa telefondan kirsa ham davom etadi ---------- */
function progress_(m) {
  const login = clean_(m.login, 40).toLowerCase(), pin = String(m.pin || '');
  if (login.length < 3 || !/^[0-9a-f]{64}$/.test(pin)) return { ok: false, e: 'data' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, retry: true };
  try {
    const c = CacheService.getScriptCache(), fk = 'f' + Utilities.base64EncodeWebSafe(Utilities.newBlob(login).getBytes()), bad = Number(c.get(fk)) || 0;
    if (bad >= 10) return { ok: false, e: 'limit' };                       // kodni taxmin qilib topishning oldini oladi
    const sh = progressSheet_(), last = sh.getLastRow();
    let row = 0;
    if (last > 1) { const a = sh.getRange(2, 1, last - 1, 1).getValues(); for (let i = 0; i < a.length; i++) if (a[i][0] === '~' + login) { row = i + 2; break; } }
    const old = row ? sh.getRange(row, 1, 1, 5).getValues()[0] : null;
    if (old && old[1] !== '~' + pin) { c.put(fk, String(bad + 1), 3600); return { ok: false, e: 'pin' }; }
    if (m.type === 'load') return old ? { ok: true, ts: Number(old[2]) || 0, d: String(old[4]).slice(1) } : { ok: true };
    const d = String(m.d || ''), ts = num_(m.ts, 0, 9e15);
    if (d.length > 20000) return { ok: false, e: 'big' };
    if (old && ts < Number(old[2])) return { ok: true, stale: true };
    if (!row && last > 500) return { ok: false, e: 'full' };
    sh.getRange(row || last + 1, 1, 1, 5).setValues([['~' + login, '~' + pin, ts, '~' + clean_(m.name, 40), '~' + d]]);
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function progressSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Progress');
  if (!sh) { sh = ss.insertSheet('Progress'); sh.appendRow(['Login', 'Kod (shifrlangan)', 'Vaqt', 'Ism', 'Ma’lumot']); sh.setFrozenRows(1); }
  return sh;
}

/* ---------- har kuni kechqurun ---------- */
function kunlikHisobot() {
  const sh = sheet_(), last = sh.getLastRow();
  if (last < 2) return;
  const rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues(), day = function (d) { return Utilities.formatDate(new Date(d), TZ, 'yyyy-MM-dd'); }, today = day(new Date());
  const st = {}, top = { A1: {}, A2: {} };
  rows.forEach(function (x) {
    const s = st[x[13]] || (st[x[13]] = { seen: false, A1: { today: 0, best: 0, n: 0 }, A2: { today: 0, best: 0, n: 0 } }), lv = x[15] === 'A1' ? 'A1' : 'A2', p = s[lv], res = x[2] === 'Test';
    s.name = x[1];
    if (res) p.n = Math.max(p.n, Number(x[9]) || 0);
    if (day(x[0]) !== today) return;
    s.seen = true;
    if (!res) return;
    p.today++; p.best = Math.max(p.best, Number(x[6]) || 0);
    String(x[11]).split('; ').filter(String).forEach(function (t) { const q = /^(.*) \((\d+)\)$/.exec(t); if (q) top[lv][q[1]] = (top[lv][q[1]] || 0) + Number(q[2]); });
  });
  const L = Object.keys(st).map(function (k) { return st[k]; }), out = ['📊 Bugungi hisobot, ' + Utilities.formatDate(new Date(), TZ, 'dd.MM.yyyy')];
  ['A1', 'A2'].forEach(function (lv) {
    const A = L.filter(function (s) { return s[lv].today; }).sort(function (a, b) { return b[lv].today - a[lv].today || b[lv].best - a[lv].best; });
    out.push('', lv + ' ishlaganlar (' + A.length + '):', A.length ? A.map(function (s) { const p = s[lv]; return '• ' + s.name + ': ' + p.today + ' ta test, eng yaxshisi ' + p.best + '%, jami ' + p.n + '/13'; }).join('\n') : '• hech kim');
    const T = Object.keys(top[lv]).sort(function (a, b) { return top[lv][b] - top[lv][a]; }).slice(0, 5);
    if (T.length) out.push(lv + ' da eng ko‘p xato qilingan mavzular:', T.map(function (t) { return '• ' + t + ' – ' + top[lv][t] + ' ta'; }).join('\n'));
  });
  const B = L.filter(function (s) { return !s.A1.today && !s.A2.today; });
  out.push('', 'Bugun test ishlamaganlar (' + B.length + '):', B.length ? B.map(function (s) { return '• ' + s.name + (s.seen ? ' (kirdi, lekin tugatmadi)' : '') + ', jami A1 – ' + s.A1.n + ', A2 – ' + s.A2.n; }).join('\n') : '• yo‘q');
  send_(out.join('\n'));
}

/* ---------- yordamchilar ---------- */
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Natijalar');
  if (!sh) { sh = ss.insertSheet('Natijalar'); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  else if (sh.getLastColumn() < HEAD.length) sh.getRange(1, HEAD.length).setValue('Daraja');   // eski jadvalga daraja ustuni
  return sh;
}
function tg_(method, body) {
  const t = PropertiesService.getScriptProperties().getProperty('BOT_TOKEN');
  return JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + t + '/' + method, { method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true }).getContentText());
}
function send_(text) {
  const id = PropertiesService.getScriptProperties().getProperty('CHAT_ID');
  if (!id) return false;
  try { return tg_('sendMessage', { chat_id: id, text: String(text).slice(0, 4000), disable_web_page_preview: true }).ok; } catch (e) { console.error('Telegram xabari ketmadi'); return false; }
}
function list_(a) { return Array.isArray(a) ? a.slice(0, 30).filter(function (x) { return x && typeof x === 'object'; }) : []; }
function num_(v, a, b) { v = Math.round(Number(v)); return isFinite(v) ? Math.min(b, Math.max(a, v)) : a; }
function clean_(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f;]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }
function safe_(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }   // jadvalda formula bo‘lib ketmasligi uchun
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
