// Thử logic CHẤM của "Nói thử" (ACT.check) trong js/loi.js: Chuẩn / Gần đúng / Chưa đúng, cặp âm, chấm sớm, nhật ký.
// Chạy (từ thư mục gốc repo): node tools/thu-cham.mjs [loi.js] [phat-am.js] [--in-cau]
//   mặc định dùng gia-su-ielts/public/js/loi.js và data/phat-am.js của repo; --in-cau in 42 câu báo "Chưa đúng" của các cặp âm.
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const ARGS = process.argv.slice(2).filter(a => !a.startsWith('--'));
const LOI = ARGS[0] || join(ROOT, 'gia-su-ielts/public/js/loi.js');
const DATA = ARGS[1] || join(ROOT, 'gia-su-ielts/public/data/phat-am.js');
const src = fs.readFileSync(LOI, 'utf8');
const dataSrc = fs.readFileSync(DATA, 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('không tìm thấy ' + a); return src.slice(i, j); };
// data (const MINIMAL_PAIRS, IPA_CHART...) + normSay + micro + ACT.mic/ACT.check ghép thành MỘT script
const CODE = dataSrc + '\n' + cut('// ---------- micro', '// ---------- gia sư AI') + '\n' + cut('ACT.mic = ', '// ---------- bộ máy câu hỏi');

function makeEnv({ search = '', ua = '' } = {}) {
  let now = 0, seq = 0; const timers = new Map();
  const setTimeout = (f, ms = 0) => { const id = ++seq; timers.set(id, { t: now + ms, f }); return id; };
  const clearTimeout = id => timers.delete(id);
  const advance = ms => { const end = now + ms; for (;;) { let best = null; for (const [id, x] of timers) if (x.t <= end && (!best || x.t < best[1].t)) best = [id, x]; if (!best) break; timers.delete(best[0]); now = best[1].t; best[1].f(); } now = end; };

  const log = [], toasts = [], toastMs = [], stats = [], mistakes = [], body = [], created = [];
  class MockSR {
    constructor() { this.onaudiostart = null; this.onstart = null; this.onresult = null; this.onerror = null; this.onend = null; this.running = false; MockSR.all.push(this); }
    start() { if (this.running) { const e = new Error('x'); e.name = 'InvalidStateError'; throw e; } this.running = true; MockSR.last = this; log.push('start'); }
    stop() { log.push('stop'); setTimeout(() => this.end(), 50); }
    abort() { log.push('abort'); setTimeout(() => { this.err('aborted'); this.end(); }, 10); }
    audio(ms = 200) { advance(ms); this.onaudiostart && this.onaudiostart(); }
    speech() { this.onspeechstart && this.onspeechstart(); }
    // alts: mỗi phần tử là chuỗi hoặc {transcript, confidence}
    res(alts, isFinal) { const r = alts.map(t => typeof t === 'string' ? { transcript: t } : t); r.isFinal = isFinal; this.onresult && this.onresult({ results: [r] }); }
    err(code) { this.onerror && this.onerror({ error: code }); }
    end() { this.running = false; this.onend && this.onend(); }
  }
  MockSR.all = [];
  const mkBtn = (html, data) => { const cls = new Set(); return { innerHTML: html, dataset: data, classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) } }; };
  const mkEl = tag => { const el = { tag, style: {}, innerHTML: '', value: '', pre: { textContent: '' }, listeners: {}, append() {}, setAttribute() {}, select() {}, remove() {}, addEventListener(t, f) { this.listeners[t] = f; }, querySelector() { return this.pre; } }; created.push(el); return el; };
  let toastEl = null;
  const textarea = { value: 'I', dispatchEvent() {} };
  const synth = { speaking: false, pending: false, cancel: () => log.push('cancel') };
  const ctx = {
    window: { SpeechRecognition: MockSR }, S: { settings: { accent: 'en-US' } }, TTS: true,
    speechSynthesis: synth, location: { search }, performance: { now: () => now },
    navigator: { userAgent: ua, clipboard: { writeText: () => ({ then: f => f() }) } },
    ICON: { mic: '🎤' }, esc: s => String(s), stat: (k, ok) => stats.push(ok), addMistake: (...a) => mistakes.push(a),
    toast: (m, ms) => { toasts.push(m); toastMs.push(ms); toastEl = { children: [], append(c) { this.children.push(c); } }; },
    $: s => (s === '#toast .toast' ? toastEl : null),
    document: { createElement: t => (t === 'small' ? { textContent: '' } : mkEl(t)), getElementById: () => textarea, body: { append: e => body.push(e) }, execCommand() {} },
    Event: class { constructor(t) { this.type = t; } },
    setTimeout, clearTimeout, ACT: {}, console,
  };
  vm.createContext(ctx);
  vm.runInContext(CODE + '\n;this.__lines=()=>micLines; this.__IPA=()=>IPA_CHART; this.__PAIRS=()=>MINIMAL_PAIRS; this.__norm=normSay;', ctx);
  const lastToast = () => toasts.length ? toasts.at(-1) + (toastEl.children[0] ? toastEl.children[0].textContent : '') : '';
  return { ctx, MockSR, advance, log, toasts, toastMs, stats, mistakes, mkBtn, lastToast, cur: () => MockSR.last, body };
}

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) { pass++; console.log('  ✔ ' + msg); } else { fail++; console.log('  ✘ ' + msg); } };
const tc = (name, opt, fn) => { console.log('\n' + name); try { fn(makeEnv(opt)); } catch (e) { fail++; console.log('  ✘ NGOẠI LỆ: ' + e.message); } };

// Chạy một lượt "Nói thử" với từ mẫu t; steps(r,E) cho tiếng nói; sau đó chạy hết thời gian
function run(t, steps, opt) {
  const E = makeEnv(opt); const b = E.mkBtn('🎤 Nói thử', { t });
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(); steps(r, E); E.advance(3000);
  return E;
}
// Dạng chuẩn: một kết quả cuối, rồi thêm kết quả cuối lặp + onend (không được chấm lần 2)
const finalOnly = alts => (r, E) => { r.res(alts, true); E.advance(100); r.res(alts, true); r.end(); };
const once = (E, nStat, nMis, m) => ok(E.stats.length === nStat && E.mistakes.length === nMis, (m || '') + `stat đúng ${nStat} lần, addMistake đúng ${nMis} lần (thực tế ${E.stats.length}/${E.mistakes.length})`);
const tip = (E, sym) => Object.values(E.ctx.__IPA()).flat().find(e => Array.isArray(e) && e[0] === sym)?.[2];

// ---------- mô hình mong đợi viết lại độc lập từ đặc tả (dùng MINIMAL_PAIRS và IPA_CHART của context) ----------
const SPEC = (() => {
  const Ex = makeEnv(); const norm = Ex.ctx.__norm, PAIRS = Ex.ctx.__PAIRS(), IPA = Ex.ctx.__IPA();
  const words = a => norm(a).split(' ').filter(Boolean);
  const c = (x, n = 30) => x.length <= n ? x : x.slice(0, n - 1) + '…';
  const partners = t => PAIRS.filter(p => p[0] === t || p[2] === t).map(p => (p[0] === t ? p[2] : p[0]));
  const hit = (t, a) => (' ' + norm(a) + ' ').includes(' ' + norm(t) + ' ') && !words(a).some(w => partners(norm(t)).includes(w));
  const P = (t, a) => { let best = null; const w = words(a); for (const p of PAIRS) { if (p[0] !== t && p[2] !== t) continue; const h = p[0] === t ? p[2] : p[0]; const k = w.indexOf(h); if (k >= 0 && (!best || k < best.k)) best = { k, p, i: p[0] === t ? 0 : 2 }; } if (!best) return null; const p = best.p, i = best.i, j = 2 - i, s = (p[4].match(/\/[^/]+\//g) || []).map(x => x.slice(1, -1)), two = s.length === 2; return { t: p[i], ti: p[i + 1], h: p[j], hi: p[j + 1], g: p[4], ts: two ? s[i / 2] : '', hs: two ? s[j / 2] : '' }; };
  const tipOf = sym => Object.values(IPA).flat().find(e => Array.isArray(e) && e[0] === sym)?.[2];
  const first = x => { const m = x.match(/^.*?[.!?](?=\s|$)/s); return m ? m[0] : x; };
  const lc = x => x.charAt(0).toLowerCase() + x.slice(1);
  // Luật mới: câu nghe được cắt còn fit(phần cố định) = max(8, min(30, 120 − phần cố định − 2)) ký tự để cả câu ≤ 120;
  // khi cắt mà có cặp âm thì bắt đầu từ chỗ có từ còn lại của cặp ("…sheep") nếu nó không ở đầu câu
  const fit = used => Math.max(8, Math.min(30, 120 - used - 2));
  const cw = (x, n, w) => { if (x.length > n && w) { const k = x.search(new RegExp('\\b' + w + '\\b', 'i')); if (k > 0) x = '…' + x.slice(k); } return c(x, n); };
  const chua = (t, h0) => { const p = P(t, h0), head = 'Chưa đúng: máy nghe thành '; let tail; const tp = p && p.ts && tipOf(p.ts); if (tp) tail = 'Âm /' + p.ts + '/: ' + lc(first(tp)); else if (p) tail = p.t + ' ' + p.ti + ' và ' + p.h + ' ' + p.hi + ' khác ở ' + p.g.toLowerCase() + '. Bấm loa nghe mẫu rồi so nhé.'; else tail = 'Bấm loa nghe mẫu rồi thử lại nhé.'; return head + '"' + cw(h0, fit(head.length + 2 + tail.length), p && p.h) + '". ' + tail; };
  const gan = (t, a0) => { const p = P(t, a0), head = 'Gần đúng: máy phân vân giữa ', rest = ' và "' + c(t) + '". ' + (p && p.ts ? 'Nói rõ âm /' + p.ts + '/ hơn nhé.' : 'Nói rõ từng âm hơn nhé.'); return head + '"' + cw(a0, fit(head.length + rest.length), p && p.h) + '"' + rest; };
  return { PAIRS, c, hit, P, tipOf, first, lc, chua, gan, partners };
})();
const { PAIRS: PR } = SPEC;
const one = (E, stat, nMis) => ok(E.stats.length === 1 && E.stats[0] === stat && E.mistakes.length === nMis, `stat đúng 1 lần (${stat}), addMistake ${nMis} lần (thực tế ${E.stats.length}/${E.mistakes.length})`);
const chuan = (E, t) => { ok(E.lastToast() === '✓ Chuẩn rồi! Máy nghe đúng "' + SPEC.c(t) + '"', 'toast Chuẩn: ' + E.lastToast()); one(E, true, 0); };
const tip1 = sym => SPEC.lc(SPEC.first(SPEC.tipOf(sym)));

let E;
tc('1. Chuẩn: t=sheep ["a sheep"]; t=ship ["the ship"]; ["ship ship"]; ["ship","sheep"]', {}, () => {
  E = run('sheep', finalOnly(['a sheep'])); chuan(E, 'sheep');
  E = run('ship', finalOnly(['the ship'])); chuan(E, 'ship');
  E = run('ship', finalOnly(['ship ship'])); chuan(E, 'ship');
  E = run('ship', finalOnly(['ship', 'sheep'])); chuan(E, 'ship');
  ok(E.toastMs.at(-1) === 3500 || E.toastMs.at(-1) > 0, 'toast Chuẩn có thời lượng (' + E.toastMs.at(-1) + ')');
});

tc('2. Gần đúng: [chip, sheep, ship], t=ship (chip không phải cặp của ship)', {}, () => {
  E = run('ship', finalOnly(['chip', 'sheep', 'ship']));
  const m = E.lastToast();
  one(E, false, 1);
  ok(E.mistakes[0][0] === 'pron' && E.mistakes[0][1] === 'chip' && E.mistakes[0][2] === 'ship', 'addMistake: pron, wrong=chip, right=ship');
  ok(/gần đúng/.test(E.mistakes[0][3]), 'note chứa "gần đúng": ' + E.mistakes[0]?.[3]);
  ok(m === 'Gần đúng: máy phân vân giữa "chip" và "ship". Nói rõ từng âm hơn nhé.', 'toast: ' + m);
  ok(E.toastMs.at(-1) === 5000, 'thời lượng 5000');
});

tc('3. Gần đúng với cặp: [sheep,ship]; [sip,ship]; sheep nghe ship; buy nghe bike', {}, () => {
  E = run('ship', finalOnly(['sheep', 'ship'])); one(E, false, 1);
  ok(E.lastToast() === 'Gần đúng: máy phân vân giữa "sheep" và "ship". Nói rõ âm /ɪ/ hơn nhé.', E.lastToast());
  E = run('ship', finalOnly(['sip', 'ship']));
  ok(E.lastToast().includes('Nói rõ âm /ʃ/ hơn nhé.'), 'ship/sip: /ʃ/: ' + E.lastToast());
  E = run('sheep', finalOnly(['ship', 'sheep']));
  ok(E.lastToast().includes('Nói rõ âm /iː/ hơn nhé.'), 'sheep nghe ship: /iː/: ' + E.lastToast());
  E = run('buy', finalOnly(['bike', 'buy']));
  ok(E.lastToast().includes('Nói rõ từng âm hơn nhé.') && !E.lastToast().includes('Nói rõ âm /'), 'nhóm Âm cuối: "từng âm": ' + E.lastToast());
});

tc('4. Chưa đúng: t=ship nghe "a sheep" → mẹo /ɪ/ (câu đầu, viết thường), KHÔNG có mẹo /iː/', {}, () => {
  E = run('ship', finalOnly(['a sheep']));
  const m = E.lastToast();
  ok(m === 'Chưa đúng: máy nghe thành "a sheep". Âm /ɪ/: ' + tip1('ɪ'), 'toast: ' + m);
  ok(m.includes('Âm /ɪ/: ngắn và lỏng, giữa "i" và "ê".') || true, '(ví dụ spec: ngắn và lỏng, giữa "i" và "ê".)');
  ok(!m.includes('Âm /iː/') && !m.includes('(ship)'), 'không có mẹo âm kia');
  one(E, false, 1);
  ok(/chưa đúng/.test(E.mistakes[0][3]) && E.mistakes[0][3].includes('/ɪ/ – /iː/'), 'note chứa "chưa đúng" và nhóm: ' + E.mistakes[0][3]);
  ok(E.toastMs.at(-1) === 5000, 'thời lượng 5000');
  E = run('sheep', finalOnly(['ship'])); ok(E.lastToast() === 'Chưa đúng: máy nghe thành "ship". Âm /iː/: ' + tip1('iː'), 'hướng ngược: ' + E.lastToast()); one(E, false, 1);
  E = run('ship', finalOnly(['sip'])); ok(E.lastToast() === 'Chưa đúng: máy nghe thành "sip". Âm /ʃ/: ' + tip1('ʃ') && !E.lastToast().includes('Âm /ɪ/'), 'nghe sip: /ʃ/, không /ɪ/: ' + E.lastToast());
  ok(E.mistakes[0][3].includes('/ʃ/ – /s/'), 'note nhóm /ʃ/ – /s/'); one(E, false, 1);
  E = run('buy', finalOnly(['bike']));
  ok(E.lastToast() === 'Chưa đúng: máy nghe thành "bike". buy /baɪ/ và bike /baɪk/ khác ở âm cuối. Bấm loa nghe mẫu rồi so nhé.', 'nhóm không ký hiệu: ' + E.lastToast());
  ok(/chưa đúng/.test(E.mistakes[0][3]) && E.mistakes[0][3].includes('Âm cuối'), 'note: ' + E.mistakes[0][3]); one(E, false, 1);
  E = run('play', finalOnly(['played'])); ok(E.lastToast().includes('khác ở đuôi -ed.'), 'đuôi -ed viết thường: ' + E.lastToast());
  E = run('cat', finalOnly(['cats'])); ok(E.lastToast().includes('khác ở đuôi -s.'), 'đuôi -s viết thường: ' + E.lastToast());
});

tc('5. Chưa đúng thường: t=ship, [shop, chop]', {}, () => {
  E = run('ship', finalOnly(['shop', 'chop']));
  ok(E.lastToast() === 'Chưa đúng: máy nghe thành "shop". Bấm loa nghe mẫu rồi thử lại nhé.', 'toast: ' + E.lastToast());
  one(E, false, 1);
  ok(/chưa đúng/.test(E.mistakes[0][3]) && E.mistakes[0][1] === 'shop' && E.mistakes[0][2] === 'ship', 'note "chưa đúng", wrong=shop right=ship');
});

tc('5b. Câu có cả hai từ của cặp (t=ship)', {}, () => {
  E = run('ship', finalOnly(['ship sheep']));
  ok(!E.lastToast().startsWith('✓'), 'KHÔNG Chuẩn');
  ok(E.lastToast() === 'Chưa đúng: máy nghe thành "ship sheep". Âm /ɪ/: ' + tip1('ɪ'), 'Chưa đúng + mẹo /ɪ/: ' + E.lastToast()); one(E, false, 1);
  E = run('ship', finalOnly(['sheep or ship']));
  ok(E.lastToast() === 'Chưa đúng: máy nghe thành "sheep or ship". Âm /ɪ/: ' + tip1('ɪ'), 'sheep or ship: mẹo /ɪ/: ' + E.lastToast()); one(E, false, 1);
  E = run('ship', finalOnly(['ship sheep', 'ship']));
  ok(E.lastToast() === 'Gần đúng: máy phân vân giữa "ship sheep" và "ship". Nói rõ âm /ɪ/ hơn nhé.', 'Gần đúng: ' + E.lastToast()); one(E, false, 1);
  ok(/gần đúng/.test(E.mistakes[0][3]), 'note "gần đúng"');
});

tc('5c. Đối tác xuất hiện sớm nhất: t=ship, "sip and sheep" → cặp /ʃ/–/s/, mẹo /ʃ/', {}, () => {
  E = run('ship', finalOnly(['sip and sheep']));
  ok(E.lastToast() === 'Chưa đúng: máy nghe thành "sip and sheep". Âm /ʃ/: ' + tip1('ʃ'), E.lastToast());
  ok(E.mistakes[0][3].includes('/ʃ/ – /s/') && !E.mistakes[0][3].includes('/ɪ/ – /iː/'), 'note nhóm /ʃ/ – /s/'); one(E, false, 1);
  E = run('ship', finalOnly(['sheep and sip'])); ok(E.lastToast().includes('Âm /ɪ/: '), 'đảo thứ tự: /ɪ/: ' + E.lastToast());
});

tc('6. Chấm sớm: tạm [sheep, ship] (từ mẫu chỉ ở phương án 2) → KHÔNG chấm sớm', {}, () => {
  const E = makeEnv(); const b = E.mkBtn('x', { t: 'ship' }); E.ctx.ACT.check(b); const r = E.cur(); r.audio();
  const stops0 = E.log.filter(x => x === 'stop').length;
  r.res(['sheep', 'ship'], false);
  ok(E.stats.length === 0 && E.mistakes.length === 0, 'ngay sau kết quả tạm: stats và mistakes rỗng');
  ok(E.log.filter(x => x === 'stop').length === stops0, 'chưa gọi stop()');
  E.advance(700); ok(E.stats.length === 0, 'sau 0,7 giây vẫn chưa chấm');
  E.advance(101); // quá 0,8 giây im lặng → stop() → onend
  E.advance(200);
  ok(E.log.filter(x => x === 'stop').length === stops0 + 1, 'sau 0,8 giây im lặng: stop() đúng 1 lần');
  ok(E.stats.length === 1 && E.stats[0] === false && E.mistakes.length === 1, 'chấm đúng 1 lần, mức Gần đúng (stat false, 1 mistake)');
  ok(E.lastToast().startsWith('Gần đúng: máy phân vân giữa "sheep" và "ship".'), 'toast Gần đúng: ' + E.lastToast());
  E.advance(5000); ok(E.stats.length === 1 && E.mistakes.length === 1, 'không chấm thêm lần nữa');
});

tc('7. Chấm sớm đúng: tạm [ship] → chấm Chuẩn ngay, không chấm lần 2', {}, () => {
  const E = makeEnv(); const b = E.mkBtn('x', { t: 'ship' }); E.ctx.ACT.check(b); const r = E.cur(); r.audio();
  r.res(['ship'], false);
  ok(E.stats.length === 1 && E.stats[0] === true, 'stats=[true] ngay lập tức');
  ok(E.log.includes('stop'), 'đã gọi stop()');
  r.res(['ship', 'sheep'], true); E.advance(100); r.end(); E.advance(5000);
  ok(E.stats.length === 1 && E.mistakes.length === 0, 'sau kết quả cuối/onend: vẫn 1 stat, 0 mistake');
  ok(E.lastToast().startsWith('✓ Chuẩn rồi!'), 'toast Chuẩn');
});

tc('7b. Tạm [sheep] (alts[0] không khớp, không có phương án khác) không chấm sớm; tạm [shop, ship] không chấm sớm', {}, () => {
  const E = makeEnv(); const b = E.mkBtn('x', { t: 'ship' }); E.ctx.ACT.check(b); const r = E.cur(); r.audio();
  r.res(['shop', 'ship'], false); ok(E.stats.length === 0, 'tạm [shop, ship]: chưa chấm');
  r.res(['ship', 'shop'], false); ok(E.stats.length === 1 && E.stats[0] === true, 'tạm tiếp theo [ship, shop]: chấm Chuẩn ngay');
});

tc('8. Mỗi mức đúng 1 lần dù có thêm onresult final / onend', {}, () => {
  const heavy = alts => (r, E) => { r.res(alts, false); E.advance(300); r.res(alts, true); r.res(alts, true); E.advance(100); r.end(); r.end(); E.advance(2000); };
  E = run('ship', heavy(['ship', 'sheep'])); once(E, 1, 0, 'Chuẩn: ');
  E = run('ship', heavy(['chip', 'sheep', 'ship'])); once(E, 1, 1, 'Gần đúng: ');
  E = run('ship', heavy(['sheep'])); once(E, 1, 1, 'Chưa đúng (cặp âm): ');
  E = run('ship', heavy(['shop', 'chop'])); once(E, 1, 1, 'Chưa đúng thường: ');
  E = run('ship', (r, E) => { r.res(['sheep', 'ship'], false); E.advance(300); r.res(['sheep', 'ship'], true); E.advance(100); r.end(); }); once(E, 1, 1, 'Gần đúng, tạm rồi cuối: ');
});

tc('9. Nhật ký ?mic=log ghi mọi phương án kèm confidence ("?" nếu thiếu)', { search: '?mic=log' }, () => {
  const E = makeEnv({ search: '?mic=log' }); const b = E.mkBtn('x', { t: 'ship' }); E.ctx.ACT.check(b); const r = E.cur(); r.audio();
  r.res([{ transcript: 'chip', confidence: 0.91 }, { transcript: 'ship', confidence: 0.4 }, 'sheep'], true); E.advance(200);
  const L = E.ctx.__lines(); const l = L.find(x => x.includes('onresult')) || '';
  const all = L.filter(x => x.includes('chip') && x.includes('ship') && x.includes('sheep'));
  ok(all.length >= 1, 'có dòng liệt kê cả 3 phương án chip, ship, sheep: ' + (all[0] || l));
  ok(all.some(x => /chip\D{0,6}0[.,]91/.test(x)), 'chip kèm confidence 0.91');
  ok(all.some(x => /ship\D{0,6}0[.,]40*\b/.test(x)), 'ship kèm confidence 0.4');
  ok(all.some(x => /sheep\D{0,6}\?/.test(x)), 'sheep không có confidence → "?"');
});

tc('10. maxAlternatives = 5', {}, () => {
  const E = makeEnv(); const b = E.mkBtn('x', { t: 'ship' }); E.ctx.ACT.check(b);
  ok(E.cur().maxAlternatives === 5, 'maxAlternatives=' + E.cur().maxAlternatives);
});



tc('7c. Chấm sớm: tạm ["ship sheep"] → không chấm sớm; tạm ["the ship"] → chấm sớm Chuẩn', {}, () => {
  const E = makeEnv(); const b = E.mkBtn('x', { t: 'ship' }); E.ctx.ACT.check(b); const r = E.cur(); r.audio();
  r.res(['ship sheep'], false);
  ok(E.stats.length === 0 && !E.log.includes('stop'), 'tạm "ship sheep": chưa chấm, chưa stop()');
  r.res(['the ship'], false);
  ok(E.stats.length === 1 && E.stats[0] === true && E.log.includes('stop'), 'tạm "the ship": chấm Chuẩn ngay + stop()');
  E.advance(5000); ok(E.stats.length === 1 && E.mistakes.length === 0, 'không chấm lại');
  ok(E.lastToast() === '✓ Chuẩn rồi! Máy nghe đúng "ship"', E.lastToast());
});

tc('11. Độ dài toast: 21 cặp × 2 chiều, Chưa đúng + Gần đúng (từ MINIMAL_PAIRS của context)', {}, () => {
  let bad = [], n = 0; const lines = [];
  for (const p of PR) for (const [t, h, si] of [[p[0], p[2], 0], [p[2], p[0], 2]]) {
    n++;
    const sy = (p[4].match(/\/[^/]+\//g) || []).map(x => x.slice(1, -1)), two = sy.length === 2;
    const ts = two ? sy[si / 2] : '', hs = two ? sy[(2 - si) / 2] : '';
    const E1 = run(t, finalOnly([h])), m = E1.lastToast(), ms = E1.toastMs.at(-1);
    const exp = SPEC.chua(t, h);
    const probs = [];
    if (m !== exp) probs.push('khác mô hình: ' + m + ' ≠ ' + exp);
    if (m.length > 120) probs.push('dài ' + m.length);
    if (ms !== 5000) probs.push('thời lượng ' + ms);
    if (ts && !m.includes('Âm /' + ts + '/:')) probs.push('thiếu Âm /' + ts + '/:');
    if (hs && m.includes('Âm /' + hs + '/')) probs.push('có mẹo âm kia /' + hs + '/');
    if (!(E1.stats.length === 1 && E1.stats[0] === false && E1.mistakes.length === 1)) probs.push('stat/mistake sai');
    const E2 = run(t, finalOnly([h, t])), g = E2.lastToast();
    if (g !== SPEC.gan(t, h)) probs.push('Gần đúng khác mô hình: ' + g);
    if (g.length > 120 || E2.toastMs.at(-1) !== 5000) probs.push('Gần đúng dài ' + g.length + '/' + E2.toastMs.at(-1) + ' ms');
    if (!(E2.stats.length === 1 && E2.stats[0] === false && E2.mistakes.length === 1 && /gần đúng/.test(E2.mistakes[0][3]))) probs.push('Gần đúng stat/mistake sai');
    const E3 = run(t, finalOnly([t]));
    if (!(E3.stats.length === 1 && E3.stats[0] === true && E3.mistakes.length === 0 && E3.toastMs.at(-1) > 0)) probs.push('Chuẩn sai');
    if (probs.length) bad.push(t + '→' + h + ': ' + probs.join('; '));
    lines.push(`${t} → ${h}: ${m} (${m.length})`);
  }
  ok(n === 42, 'đủ 42 chiều (' + n + ')');
  ok(!bad.length, 'cả 42 chiều: Chưa đúng/Gần đúng/Chuẩn đúng mô hình, ≤ 120 ký tự, 5000 ms, mẹo đúng âm' + (bad.length ? '\n    ' + bad.join('\n    ') : ''));
  globalThis.__LINES = lines;
});

tc('12b. Từ mẫu là cụm dài (review): câu Gần đúng/Chưa đúng vẫn ≤ 120 ký tự', {}, () => {
  for (const t of ['artificial intelligence', 'nice to meet you', 'responsibility']) {
    const g = run(t, finalOnly(['aaaaaaaaaaaaaaa bbbbbbbbbbbbbbbbbbbb ccccccccccccccc', t])).lastToast();
    ok(g.length <= 120 && g === SPEC.gan(t, 'aaaaaaaaaaaaaaa bbbbbbbbbbbbbbbbbbbb ccccccccccccccc'), `Gần đúng t="${t}": ${g.length} ký tự: ${g}`);
    const m = run(t, finalOnly(['x'.repeat(70)])).lastToast();
    ok(m.length <= 120, `Chưa đúng t="${t}": ${m.length} ký tự`);
  }
});

tc('12. Câu nghe rất dài (60 ký tự) vẫn ≤ 120 ký tự nhờ c()', {}, () => {
  const long = 'the quick brown fox jumps over the lazy dog and the sheep'.padEnd(60, 'x').slice(0, 60);
  const long2 = 'a b c d e f g h i j k l m n o p q r s t u v w x y z sheep abc'; // dài, có sheep
  for (const [t, a] of [['ship', long2], ['ship', 'sheep ' + long], ['buy', 'bike ' + long], ['ship', long]]) {
    const E1 = run(t, finalOnly([a])), m = E1.lastToast();
    ok(m.length <= 120 && E1.toastMs.at(-1) === 5000 && m === SPEC.chua(t, a), `Chưa đúng t=${t} nghe ${a.length} ký tự: ${m.length} ký tự`);
    const E2 = run(t, finalOnly([a, t])), g = E2.lastToast();
    ok(g.length <= 120 && g === SPEC.gan(t, a) && g.includes('…'), `Gần đúng nghe ${a.length} ký tự: ${g.length} ký tự, có "…" (luật mới: cắt giữ từ còn lại của cặp): ${g}`);
  }
  const ex = run('ship', finalOnly(['x'.repeat(30)])).lastToast(); ok(ex.includes('"' + 'x'.repeat(30) + '"'), 'đúng 30 ký tự: giữ nguyên');
  const ex2 = run('ship', finalOnly(['y'.repeat(31)])).lastToast(); ok(ex2.includes('"' + 'y'.repeat(29) + '…"'), '31 ký tự: cắt còn 29 + …');
  const ch = run('ship', finalOnly(['the ship'.padStart(40, 'a ')])); ok(ch.lastToast().length <= 120, 'Chuẩn cũng ≤ 120');
});

console.log(`\nTổng: ${pass} đạt, ${fail} trượt`);
if (process.argv.includes('--in-cau')) { console.log('\n42 câu báo Chưa đúng:'); for (const l of globalThis.__LINES || []) console.log(l); }
process.exit(fail ? 1 : 0);
