/** @OnlyCurrentDoc */
// So‘z qutisi — bulutga saqlash (Google Apps Script + Google Sheets).
// ulugbek_english1 · t.me/actual_english0
// O‘rnatish: Google Sheets'da yangi jadval → Kengaytmalar → Apps Script → shu kodni joylang →
// Joylashtirish (Deploy) → Yangi joylashtirish → Turi: Veb-ilova, "Kim kira oladi": Hamma → manzilni nusxalang.
// Har bir o‘quvchi "Profillar" varag‘ida bitta qator: login, saqlangan vaqt, ism, nechta so‘z boshlagan/mustahkam.

const CH = 45000;  // bitta katakka sig‘adigan bo‘lak (Sheets chegarasi 50 000 belgi)
const D0 = 8;      // ma'lumot bo‘laklari 8-ustundan boshlanadi
const T = s => '~' + s;                       // matn formula yoki son bo‘lib ketmasligi uchun
const U = v => String(v).replace(/^~/, '');

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Profillar');
  if (!sh) {
    sh = ss.insertSheet('Profillar');
    sh.appendRow(['Login', 'Kalit', 'Vaqt', 'Ism', 'Boshlangan so‘zlar', 'Mustahkam so‘zlar', 'Oxirgi saqlash', 'Ma’lumot']);
    sh.setFrozenRows(1);
  }
  return sh;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet(e) { return out_(handle_((e && e.parameter) || {})); }
function doPost(e) { let p = {}; try { p = JSON.parse(e.postData.contents); } catch (x) {} return out_(handle_(p)); }

function handle_(p) {
  const u = String(p.u || '').trim().toLowerCase(), k = String(p.k || ''), a = String(p.a || '');
  if (!/^[a-z0-9_.-]{3,30}$/.test(u)) return { ok: false, e: 'login' };
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_(), last = sh.getLastRow();
    let row = 0;
    if (last > 1) {
      const f = sh.getRange(2, 1, last - 1, 1).createTextFinder(T(u)).matchEntireCell(true).findNext();
      if (f) row = f.getRow();
    }
    if (a === 'check') return { ok: true, free: !row };
    if (!/^[0-9a-f]{64}$/.test(k)) return { ok: false, e: 'key' };
    if (row && U(sh.getRange(row, 2).getValue()) !== k) return { ok: false, e: 'pin' };
    if (a === 'get') {
      if (!row) return { ok: false, e: 'none' };
      const v = sh.getRange(row, 1, 1, Math.max(sh.getLastColumn(), D0)).getValues()[0];
      return { ok: true, t: Number(v[2]) || 0, name: U(v[3]), d: v.slice(D0 - 1).filter(String).map(U).join('') };
    }
    if (a === 'put') {
      const t = Number(p.t) || Date.now(), d = String(p.d || '');
      if (d.length > 2e6) return { ok: false, e: 'big' };
      if (row) { const old = Number(sh.getRange(row, 3).getValue()) || 0; if (t < old) return { ok: true, t: old, stale: true }; }
      else row = Math.max(sh.getLastRow(), 1) + 1;
      const parts = [];
      for (let i = 0; i < d.length; i += CH) parts.push(T(d.slice(i, i + CH)));
      const w = Math.max(sh.getLastColumn(), D0 - 1 + parts.length);
      const vals = [T(u), T(k), t, T(String(p.name || '').slice(0, 60)), Number(p.n) || 0, Number(p.m) || 0, new Date()].concat(parts);
      while (vals.length < w) vals.push('');
      sh.getRange(row, 1, 1, w).setValues([vals]);
      return { ok: true, t };
    }
    return { ok: false, e: 'action' };
  } finally {
    lock.releaseLock();
  }
}
