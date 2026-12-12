// Thử phần micro của js/loi.js bằng SpeechRecognition giả, đồng hồ giả.
// Chạy (từ thư mục gốc repo): node tools/thu-micro.mjs [loi.js] [phat-am.js]
//   mặc định dùng gia-su-ielts/public/js/loi.js và data/phat-am.js của repo (ACT.check cần MINIMAL_PAIRS, IPA_CHART).
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ARGS = process.argv.slice(2).filter(a => !a.startsWith('--'));
const src = fs.readFileSync(ARGS[0] || join(ROOT, 'gia-su-ielts/public/js/loi.js'), 'utf8');
const DATA = ARGS[1] || join(ROOT, 'gia-su-ielts/public/data/phat-am.js');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('không tìm thấy ' + a); return src.slice(i, j); };
const CODE = fs.readFileSync(DATA,'utf8') + '\n' + cut('// ---------- micro', '// ---------- gia sư AI') + '\n' + cut('ACT.mic = ', '// ---------- bộ máy câu hỏi');

// reuse=false chỉ bật được qua địa chỉ ?mic=log&reuse=0 (giống trên iPhone)
function makeEnv({ reuse = true, search = reuse ? '' : '?mic=log&reuse=0', noAudio = false, ua = '' } = {}) {
  let now = 0, seq = 0; const timers = new Map();
  const setTimeout = (f, ms = 0) => { const id = ++seq; timers.set(id, { t: now + ms, f }); return id; };
  const clearTimeout = id => timers.delete(id);
  const advance = ms => { const end = now + ms; for (;;) { let best = null; for (const [id, x] of timers) if (x.t <= end && (!best || x.t < best[1].t)) best = [id, x]; if (!best) break; timers.delete(best[0]); now = best[1].t; best[1].f(); } now = end; };

  const log = [], toasts = [], stats = [], mistakes = [], body = [], created = [], clip = [];
  let perfCalls = 0;
  // Giống trình duyệt: start() khi đối tượng chưa onend thì báo InvalidStateError
  class MockSR {
    constructor() { if (!noAudio) this.onaudiostart = null; this.onstart = null; this.onresult = null; this.onerror = null; this.onend = null; this.running = false; this.starts = 0; MockSR.all.push(this); }
    start() { MockSR.startN = (MockSR.startN || 0) + 1; if (MockSR.throwOnNth === MockSR.startN) { const e = new Error('x'); e.name = 'NotAllowedError'; throw e; } if (MockSR.throwOnStart || this.running) { const e = new Error('x'); e.name = 'InvalidStateError'; throw e; } this.running = true; this.starts++; MockSR.last = this; log.push('start'); }
    stop() { log.push('stop'); if (MockSR.noEndOnStop) return; setTimeout(() => { if (this.finalOnStop) this.res(this.finalOnStop, true); if (this.abortedOnStop) this.err('aborted'); this.end(); }, 50); }
    abort() { log.push('abort'); if (MockSR.noEndOnStop || !this.running) return; setTimeout(() => { this.err('aborted'); this.end(); }, 10); }
    audio(ms = 200) { advance(ms); this.onaudiostart && this.onaudiostart(); }   // ms = thời gian từ lúc start() tới onaudiostart (khi gọi ngay sau start())
    speech() { this.onspeechstart && this.onspeechstart(); }
    res(alts, isFinal) { const r = alts.map(t => ({ transcript: t })); r.isFinal = isFinal; this.onresult && this.onresult({ results: [r] }); }
    err(code) { this.onerror && this.onerror({ error: code }); }
    end() { this.running = false; this.onend && this.onend(); }      // onend thật
  }
  MockSR.all = [];

  const mkBtn = (html, data) => { const cls = new Set(); return { innerHTML: html, dataset: data, classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) } }; };
  const mkEl = tag => { const el = { tag, style: {}, innerHTML: '', value: '', pre: { textContent: '' }, listeners: {}, append() {}, setAttribute() {}, select() {}, remove() {}, addEventListener(t, f) { this.listeners[t] = f; }, querySelector() { return this.pre; } }; created.push(el); return el; };
  let toastEl = null;
  const textarea = { value: 'I', dispatched: 0, dispatchEvent() { this.dispatched++; } };
  const synth = { speaking: false, pending: false, cancel: () => log.push('cancel') };
  const ctx = {
    window: { SpeechRecognition: MockSR }, S: { settings: { accent: 'en-US' } }, TTS: true,
    speechSynthesis: synth, location: { search }, performance: { now: () => { perfCalls++; return now; } },
    navigator: { userAgent: ua, clipboard: { writeText: t => { clip.push(t); return { then: f => f() }; } } },
    ICON: { mic: '🎤' }, esc: s => String(s), stat: (k, ok) => stats.push(ok), addMistake: (...a) => mistakes.push(a),
    toast: m => { toasts.push(m); toastEl = { children: [], append(c) { this.children.push(c); } }; },
    $: s => (s === '#toast .toast' ? toastEl : null),
    document: { createElement: t => (t === 'small' ? { textContent: '' } : mkEl(t)), getElementById: () => textarea, body: { append: e => body.push(e) }, execCommand() {} },
    Event: class { constructor(t) { this.type = t; } },
    setTimeout, clearTimeout, ACT: {}, console,
  };
  vm.createContext(ctx);
  const code = CODE;
  vm.runInContext(code + '\n;this.__MIC=()=>MIC; this.__OPEN=()=>MIC_OPEN; this.__lines=()=>micLines; this.__REUSE=()=>MIC_REUSE; this.__HEAD=()=>MIC_HEAD; this.__REOPEN=()=>MIC_REOPEN;', ctx);
  const lastToast = () => toasts.length ? toasts.at(-1) + (toastEl.children[0] ? toastEl.children[0].textContent : '') : '';
  const cur = () => MockSR.last;
  return { ctx, MockSR, advance, log, toasts, stats, mistakes, mkBtn, textarea, lastToast, cur, synth, body, created, clip, perf: () => perfCalls };
}

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) { pass++; console.log('  ✔ ' + msg); } else { fail++; console.log('  ✘ ' + msg); } };

// ---------- tình huống cũ: chạy ở cả hai chế độ ----------
const OLD = [
  ['Bắt đầu: start() đồng bộ; trạng thái nút', E => {
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b); const r = E.cur();
    ok(r && r.running, 'start() chạy đồng bộ trong lượt bấm');
    ok(r.interimResults === true && r.maxAlternatives === 5, 'interimResults=true, maxAlternatives=5');
    ok(b.innerHTML === 'Đang mở micro…', 'vừa bấm: "Đang mở micro…"');
    r.audio();
    ok(b.innerHTML === '🎙 Mời bạn nói' && b.classList.contains('nghe'), 'onaudiostart: "🎙 Mời bạn nói" + nhấp nháy');
  }],
  ['1. Chỉ có kết quả tạm rồi kết thúc', E => {
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b); const r = E.cur(); r.audio();
    r.res(['shi'], false); E.advance(600); r.res(['shop'], false);
    E.advance(790); ok(!E.log.includes('stop'), 'chưa đủ 0,8 giây im lặng thì chưa stop()');
    E.advance(20); ok(E.log.includes('stop'), 'im lặng 0,8 giây: stop()');
    E.advance(100);
    ok(E.stats.length === 1 && E.stats[0] === false && E.mistakes.length === 1, 'onend dùng câu tạm (sai): stat(false) và addMistake đúng 1 lần');
    ok(b.innerHTML === '🎤 Nói thử' && !b.classList.contains('nghe') && E.ctx.__MIC() === null, 'nút trở lại, hết lượt');
  }],
  ['2. Có kết quả cuối: xử lý ngay, trả nút ngay', E => {
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b); const r = E.cur(); r.audio();
    r.res(['ship', 'sheep'], true);   // luật mới: Chuẩn chỉ khi phương án ĐẦU khớp (trước: ['sheep','ship'])
    ok(E.stats.length === 1 && E.stats[0] === true, 'khớp phương án đầu (kèm phương án thứ 2 sheep)');
    ok(b.innerHTML === '🎤 Nói thử' && !b.classList.contains('nghe'), 'nút trở lại ngay, chưa cần onend');
    ok(E.log.includes('stop'), 'stop() sau kết quả cuối');
    E.advance(100); ok(E.stats.length === 1, 'onend không xử lý lần 2');
  }],
  ['2b. Sai: sổ lỗi đúng 1 lần', E => {
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b); const r = E.cur();
    r.res(['sheep'], true); r.res(['sheep'], true); r.end(); E.advance(4000);
    ok(E.stats.length === 1 && E.stats[0] === false && E.mistakes.length === 1, 'stat(false) và addMistake đúng 1 lần');
  }],
  ['3. Kết quả cuối + onend', E => {
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b); const r = E.cur();
    r.res(['ship'], false); r.res(['ship'], true); r.end(); E.advance(4000);
    ok(E.stats.length === 1 && E.toasts.length === 1, 'chỉ xử lý 1 lần');
  }],
  ['4. no-speech', E => {
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b); const r = E.cur(); r.err('no-speech'); r.end();
    ok(E.stats.length === 0 && E.lastToast() === 'Máy chưa nghe thấy tiếng. Bạn nói to và gần micro hơn nhé. (mã: no-speech)', E.lastToast());
  }],
  ['4b. onend không chữ, không lỗi → như no-speech', E => {
    E.ctx.ACT.mic(E.mkBtn('🎤 Nói', { target: 'ss' })); E.cur().end();
    ok(E.lastToast().endsWith('(mã: no-speech)'), E.lastToast());
  }],
  ['4c. audio-capture và mã lạ (2 lượt liên tiếp)', E => {
    const b = E.mkBtn('🎤 Nói', { target: 'ss' });
    E.ctx.ACT.mic(b); E.cur().err('audio-capture'); E.cur().end();
    ok(E.lastToast() === 'Micro đang bị app khác dùng hoặc chưa sẵn sàng, thử lại sau 1 giây. (mã: audio-capture)', E.lastToast());
    E.ctx.ACT.mic(b); E.cur().err('bad-grammar'); E.cur().end();
    ok(E.lastToast() === 'Micro chưa nghe được. Bạn gõ câu trả lời nhé. (mã: bad-grammar)', E.lastToast());
  }],
  ['5. aborted do app (bấm lại để dừng), có câu tạm', E => {
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b); const r = E.cur(); r.abortedOnStop = true; r.res(['shi'], false);
    E.ctx.ACT.check(b);
    ok(E.log.filter(x => x === 'stop').length === 1 && E.MockSR.all.length === 1, 'bấm lại: stop(), không mở lượt mới');
    E.advance(100);
    ok(!E.toasts.some(t => t.includes('aborted')) && E.stats.length === 1 && E.mistakes.length === 1, 'không báo aborted, dùng câu tạm');
  }],
  ['5b. aborted do app, không chữ → no-speech', E => {
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b); E.cur().abortedOnStop = true; E.ctx.ACT.check(b); E.advance(100);
    ok(E.lastToast().endsWith('(mã: no-speech)'), E.lastToast());
  }],
  ['5c. aborted do máy → báo kèm mã', E => {
    E.ctx.ACT.check(E.mkBtn('🎤 Nói thử', { t: 'ship' })); E.cur().err('aborted'); E.cur().end();
    ok(E.lastToast().endsWith('(mã: aborted)'), E.lastToast());
  }],
  ['6. Quá 7 giây', E => {
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b);
    E.advance(6990); ok(!E.log.includes('stop'), 'trước 7 giây chưa dừng');
    E.advance(20); ok(E.log.includes('stop'), 'đến 7 giây: stop()');
    E.advance(100);
    ok(E.lastToast().endsWith('(mã: no-speech)') && E.ctx.__MIC() === null && b.innerHTML === '🎤 Nói thử', 'no-speech, nút trở lại');
  }],
  ['6b. Nói liên tục quá 7 giây → dùng câu tạm', E => {
    E.ctx.ACT.mic(E.mkBtn('🎤 Nói', { target: 'ss' })); const r = E.cur();
    for (let i = 1; i <= 12; i++) { r.res(['my name is'.slice(0, Math.min(10, 2 + i))], false); E.advance(600); }
    E.advance(200);
    ok(E.textarea.value === 'I my name is' && E.textarea.dispatched === 1, '"' + E.textarea.value + '", nhận 1 lần');
  }],
  ['6c. Không có onend thật sau stop() → tự kết thúc sau 3 giây', E => {
    E.MockSR.noEndOnStop = true;
    const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
    E.ctx.ACT.check(b); const r = E.cur(); r.res(['shi'], false);
    E.advance(800 + 2900); ok(E.stats.length === 0 && b.innerHTML !== '🎤 Nói thử', 'chưa tới 3 giây sau stop(): còn chờ');
    E.advance(200);
    ok(E.stats.length === 1 && E.log.includes('abort') && b.innerHTML === '🎤 Nói thử', 'tự kết thúc, dùng câu tạm, nút trở lại');
    ok(E.ctx.__OPEN() === r, 'vẫn ghi là đối tượng chưa onend thật');
    r.end(); ok(E.stats.length === 1 && E.ctx.__OPEN() === null, 'onend thật đến muộn: không xử lý lần 2, xóa cờ');
  }],
  ['7. Bấm nút micro khác khi đang nghe', E => {
    const b1 = E.mkBtn('🎤 Nói thử', { t: 'ship' }), b2 = E.mkBtn('🎤 Nói thử', { t: 'sheep' });
    E.ctx.ACT.check(b1); const r1 = E.cur(); r1.audio(); r1.res(['shi'], false);
    E.ctx.ACT.check(b2); const r2 = E.cur();
    ok(r2 !== r1 && r2.running && E.log.includes('abort'), 'lượt cũ bị abort, lượt mới dùng đối tượng mới và đã start()');
    ok(b1.innerHTML === '🎤 Nói thử' && b2.innerHTML === 'Đang mở micro…', 'nút cũ trở lại, nút mới đang mở');
    E.advance(100); ok(E.toasts.length === 0 && E.stats.length === 0, 'lượt cũ im lặng');
    r2.res(['sheep'], true); E.advance(100);
    ok(E.stats.length === 1 && E.stats[0] === true, 'lượt mới xử lý bình thường');
  }],
  ['start() lỗi', E => {
    E.MockSR.throwOnStart = true;
    const b = E.mkBtn('🎤 Nói', { target: 'ss' });
    E.ctx.ACT.mic(b);
    ok(b.innerHTML === '🎤 Nói' && E.ctx.__MIC() === null && E.ctx.__OPEN() === null && E.lastToast().endsWith('(mã: InvalidStateError)'), E.lastToast());
  }],
];
for (const reuse of [true, false]) for (const [name, fn] of OLD) { console.log(`\n• [MIC_REUSE=${reuse}] ${name}`); fn(makeEnv({ reuse })); }

// ---------- tình huống mới ----------
const tc = (name, opt, fn) => { console.log('\n• ' + name); fn(makeEnv(opt), opt.reuse); };

tc('A. Lượt 2 khi lượt 1 chưa có onend thật (dùng lại bật)', { reuse: true }, E => {
  E.MockSR.noEndOnStop = true;
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.res(['ship'], true);       // lượt 1 nhận được, Safari không gọi onend
  ok(E.stats.length === 1 && b.innerHTML === '🎤 Nói thử' && E.ctx.__MIC() === null, 'lượt 1 có kết quả: nút trở lại ngay');
  E.advance(500);
  E.ctx.ACT.check(b); const r2 = E.cur();                                // bấm lượt 2 ngay
  ok(r2 !== r1 && r2.running, 'lượt 2: không start() lại đối tượng chưa onend, dùng đối tượng mới, start() đồng bộ');
  ok(E.log.filter(x => x === 'abort').length >= 1, 'đối tượng cũ bị abort()');
  r2.err('no-speech'); r2.end();
  ok(E.lastToast() === 'Micro chưa sẵn sàng sau lượt trước, đợi 2 giây rồi bấm lại nhé. (mã: no-speech)', E.lastToast());
});

tc('A2. Lượt trước chưa onend + audio-capture; lượt trước đã onend thì báo bình thường', { reuse: false }, E => {
  E.MockSR.noEndOnStop = true;
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().res(['ship'], true);
  E.ctx.ACT.check(b); const r2 = E.cur(); r2.err('audio-capture'); r2.end();
  ok(E.lastToast().startsWith('Micro chưa sẵn sàng sau lượt trước') && E.lastToast().endsWith('(mã: audio-capture)'), E.lastToast());
  E.ctx.ACT.check(b); const r3 = E.cur(); r3.err('no-speech'); r3.end();   // r2 đã onend thật
  ok(E.lastToast().startsWith('Máy chưa nghe thấy tiếng'), 'lượt trước đã onend thật: báo no-speech bình thường');
});

tc('B. Dùng lại một đối tượng qua 3 lượt liên tiếp', { reuse: true }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  for (let i = 0; i < 3; i++) { E.ctx.ACT.check(b); const r = E.cur(); r.audio(); ok(b.classList.contains('nghe'), `lượt ${i + 1}: "Mời bạn nói"`); r.res(['ship'], true); E.advance(100); }
  ok(E.MockSR.all.length === 1 && E.MockSR.all[0].starts === 3, 'chỉ 1 đối tượng, start() 3 lần');
  ok(E.stats.length === 3 && E.stats.every(Boolean), 'mỗi lượt chấm đúng 1 lần');
});

tc('B2. Tắt dùng lại: mỗi lượt một đối tượng', { reuse: false }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  for (let i = 0; i < 3; i++) { E.ctx.ACT.check(b); E.cur().res(['ship'], true); E.advance(100); }
  ok(E.MockSR.all.length === 3 && E.stats.length === 3, '3 đối tượng, 3 lần chấm');
});

tc('B3. Máy không có onaudiostart: "Mời bạn nói" khi onstart, cả khi dùng lại đối tượng', { reuse: true, noAudio: true }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  for (let i = 0; i < 2; i++) {
    E.ctx.ACT.check(b); const r = E.cur();
    ok(b.innerHTML === 'Đang mở micro…', `lượt ${i + 1}: chưa onstart thì "Đang mở micro…"`);
    r.onstart(); ok(b.innerHTML === '🎙 Mời bạn nói', `lượt ${i + 1}: onstart → "Mời bạn nói"`);
    r.res(['ship'], true); E.advance(100);
  }
  ok(E.MockSR.all.length === 1, 'đã dùng lại cùng một đối tượng');
});

tc('C. cancel() giọng đọc chỉ khi đang đọc', { reuse: true }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().res(['ship'], true); E.advance(100);
  ok(!E.log.includes('cancel'), 'không đọc gì: không gọi cancel()');
  E.synth.speaking = true;
  E.ctx.ACT.check(b);
  ok(E.log.slice(-2).join(',') === 'cancel,start', 'đang đọc: cancel() ngay trước start() (' + E.log.slice(-2).join(',') + ')');
  E.cur().res(['ship'], true); E.advance(100); E.synth.speaking = false; E.synth.pending = true;
  const n = E.log.filter(x => x === 'cancel').length; E.ctx.ACT.check(b);
  ok(E.log.filter(x => x === 'cancel').length === n + 1, 'còn câu chờ đọc (pending): cũng cancel()');
});

tc('D. Không có ?mic=log: không khung, không dòng nhật ký, không gắn hàm chỉ để ghi nhật ký', { search: '' }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(); r.res(['ship'], true); E.advance(100);
  ok(E.body.length === 0 && E.created.length === 0, 'không tạo khung nhật ký');
  ok(E.ctx.__lines().length === 0, 'không ghi dòng nào');
  ok(r.onsoundstart === undefined && r.onspeechend === undefined, 'không gắn thêm hàm sự kiện chỉ để ghi nhật ký');
});

tc('E. Có ?mic=log: ghi sự kiện, giữ 40 dòng, Xóa, Chép', { search: '?x=1&mic=log' }, E => {
  ok(E.body.length === 1, 'có khung nhật ký');
  E.synth.speaking = true;
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); E.advance(120); r.onstart(); r.audio(); r.onsoundstart(); r.onspeechstart();
  E.advance(400); r.res(['ship'], true); r.onspeechend(); E.advance(100);
  const L = E.ctx.__lines();
  const want = ['bấm', 'đối tượng mới', 'cancel TTS', 'start()', 'onstart', 'onaudiostart', 'onsoundstart', 'onspeechstart', 'onresult "ship" isFinal=true', 'stop()', 'onspeechend', 'onend'];
  ok(want.every(w => L.some(l => l.endsWith('  ' + w))), 'đủ sự kiện: ' + want.join(', '));
  ok(L.some(l => /^#1 \+720ms  onresult/.test(l)), 'có thời gian tính từ lúc bấm (120 + 200 audio + 400): ' + L.find(l => l.includes('onresult')));
  E.synth.speaking = false;
  for (let i = 0; i < 6; i++) { E.ctx.ACT.check(b); E.cur().err('no-speech'); E.cur().end(); }
  ok(E.ctx.__lines().length === 40, 'giữ 40 dòng gần nhất');
  ok(E.ctx.__lines().some(l => l.includes('dùng lại đối tượng cũ')), 'ghi việc dùng lại đối tượng');
  const box = E.body[0];
  box.listeners.click({ target: { dataset: { mlog: 'chep' } } });
  ok(E.clip.length === 1 && E.clip[0].split('\n').length === 41 && E.clip[0].split('\n')[0] === E.ctx.__HEAD(), 'Chép: dòng đầu (chế độ) + toàn bộ 40 dòng');
  box.listeners.click({ target: { dataset: { mlog: 'xoa' } } });
  ok(E.ctx.__lines().length === 0 && box.pre.textContent === '', 'Xóa: xóa hết');
});

tc('E2. Nhật ký ghi rõ "lượt trước chưa onend"', { search: '?mic=log' }, E => {
  E.MockSR.noEndOnStop = true;
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().res(['ship'], true);
  E.ctx.ACT.check(b); E.cur().err('no-speech'); E.cur().end();
  const L = E.ctx.__lines();
  ok(L.some(l => l.startsWith('#2') && l.endsWith('lượt trước chưa onend')), 'có dòng "#2 … lượt trước chưa onend"');
  ok(L.some(l => l.includes('abort()')) && L.some(l => l.includes('báo micro chưa sẵn sàng')), 'ghi abort() và việc báo micro chưa sẵn sàng');
});

tc('F. Dùng lại đối tượng mà start() lỗi → thử ngay đối tượng mới', { reuse: true }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.res(['ship'], true); E.advance(100);
  r1.running = true;                                     // giả sử máy vẫn coi r1 đang chạy dù đã onend
  E.ctx.ACT.check(b); const r2 = E.cur();
  ok(r2 !== r1 && r2.running && b.innerHTML === 'Đang mở micro…' && E.toasts.length === 1, 'tự chuyển sang đối tượng mới, không báo lỗi');
});

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Mobile/15E148 Safari/604.1';
tc('G1. ?reuse=0 mà không có mic=log: vẫn dùng lại, không nhật ký', { search: '?reuse=0' }, E => {
  ok(E.ctx.__REUSE() === true && E.body.length === 0, 'MIC_REUSE=true, không có khung nhật ký');
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  for (let i = 0; i < 2; i++) { E.ctx.ACT.check(b); E.cur().res(['ship'], true); E.advance(100); }
  ok(E.MockSR.all.length === 1, 'chỉ 1 đối tượng qua 2 lượt');
});
tc('G2. ?mic=log&reuse=0: tạo mới mỗi lượt, dòng đầu reuse=0 + iOS', { search: '?mic=log&reuse=0', ua: IPHONE }, E => {
  ok(E.ctx.__REUSE() === false, 'MIC_REUSE=false');
  ok(E.ctx.__HEAD() === 'reuse=0 · iOS 17.4.1 · Safari 17.4.1', E.ctx.__HEAD());
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  for (let i = 0; i < 2; i++) { E.ctx.ACT.check(b); E.cur().res(['ship'], true); E.advance(100); }
  ok(E.MockSR.all.length === 2, '2 lượt, 2 đối tượng');
});
for (const q of ['?mic=log', '?mic=log&reuse=1', '?reuse=1&mic=log']) tc(`G3. ${q}: reuse=1`, { search: q, ua: IPHONE }, E => {
  ok(E.ctx.__REUSE() === true && E.ctx.__HEAD().startsWith('reuse=1 · iOS 17.4.1'), E.ctx.__HEAD());
});
tc('G4. Dòng đầu không mất khi Xóa hay khi quá 40 dòng; máy không phải iOS', { search: '?mic=log' , ua: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130' }, E => {
  ok(E.ctx.__HEAD() === 'reuse=1 · không phải iOS', E.ctx.__HEAD());
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  for (let i = 0; i < 8; i++) { E.ctx.ACT.check(b); E.cur().err('no-speech'); E.cur().end(); }
  E.body[0].listeners.click({ target: { dataset: { mlog: 'chep' } } });
  ok(E.clip[0].split('\n')[0] === E.ctx.__HEAD() && E.clip[0].split('\n').length === 41, 'quá 40 dòng: dòng đầu vẫn còn');
  E.body[0].listeners.click({ target: { dataset: { mlog: 'xoa' } } });
  E.body[0].listeners.click({ target: { dataset: { mlog: 'chep' } } });
  ok(E.clip[1] === E.ctx.__HEAD(), 'sau Xóa: chép ra vẫn có dòng đầu');
});

// ---------- nhóm H: chấm sớm, chờ 0,8 giây, hết 5 giây, cont=1, nhật ký ----------
const both = (name, fn) => { for (const reuse of [true, false]) tc(`${name} [reuse=${reuse}]`, { reuse }, fn); };
const nStop = E => E.log.filter(x => x === 'stop').length;
const NOHEAR = 'Máy chưa nghe thấy giọng bạn. Bấm lại và nói rõ một lần nữa nhé. (mã: no-speech)';
const OLDNO = 'Máy chưa nghe thấy tiếng. Bạn nói to và gần micro hơn nhé. (mã: no-speech)';

both('H1. Chấm sớm: câu tạm khớp → stop() ngay, chấm 1 lần', E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(); r.speech(); E.advance(1500);
  r.res(['ship', 'sheep'], false);   // luật mới: phương án ĐẦU khớp mới chấm sớm (trước: ['sheep','ship'])
  ok(nStop(E) === 1, 'stop() ngay khi câu tạm khớp, không chờ im lặng');
  ok(E.stats.length === 1 && E.stats[0] === true && E.mistakes.length === 0, 'stat(true) đúng 1 lần, không sổ lỗi');
  ok(b.innerHTML === '🎤 Nói thử' && !b.classList.contains('nghe') && E.ctx.__MIC() === null, 'nút trở lại ngay');
  r.res(['sheep'], false); r.res(['ship'], true); E.advance(100);   // onend của mock sau 50 ms
  E.advance(3000);
  ok(E.stats.length === 1 && E.mistakes.length === 0, 'kết quả tạm/cuối đến muộn và onend không chấm lại');
  ok(nStop(E) === 1, 'r.stop() chỉ gọi 1 lần (' + nStop(E) + ')');
});

both('H2. Câu tạm chưa khớp: stop() đúng lúc 800 ms, chấm theo câu tạm (sai)', E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(); r.speech(); r.res(['shi'], false);
  E.advance(790); ok(nStop(E) === 0 && E.stats.length === 0, 'ở 790 ms chưa stop(), chưa chấm');
  E.advance(10); ok(nStop(E) === 1, 'ở 800 ms: stop()');
  E.advance(200);
  ok(E.stats.length === 1 && E.stats[0] === false && E.mistakes.length === 1, 'stat(false) và addMistake đúng 1 lần');
  ok(b.innerHTML === '🎤 Nói thử' && E.ctx.__MIC() === null, 'nút trở lại');
  E.advance(5000); ok(E.stats.length === 1 && E.mistakes.length === 1 && nStop(E) === 1, 'về sau không chấm/stop thêm');
});

both('H3. Câu tạm chưa khớp rồi câu tạm khớp → chấm sớm ở câu khớp', E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(); r.speech(); r.res(['shi'], false);
  E.advance(300); ok(nStop(E) === 0, 'câu chưa khớp: chưa stop()');
  r.res(['ship', 'sheep'], false);   // luật mới: phương án đầu khớp (trước: ['sheep','ship'])
  ok(nStop(E) === 1 && E.stats.length === 1 && E.stats[0] === true, 'câu khớp: stop() và stat(true) ngay');
  E.advance(3000);
  ok(E.stats.length === 1 && E.mistakes.length === 0 && nStop(E) === 1, 'hẹn giờ 0,8 giây cũ đã hủy: không stop/chấm lại');
});

both('H4. ACT.mic với câu tạm: không chấm sớm, chờ 0,8 giây', E => {
  const b = E.mkBtn('🎤 Nói', { target: 'ss' });
  E.ctx.ACT.mic(b); const r = E.cur(); r.audio(); r.speech(); r.res(['ship'], false);
  E.advance(790); ok(nStop(E) === 0 && E.textarea.dispatched === 0, 'ở 790 ms chưa stop(), chưa điền');
  E.advance(10); ok(nStop(E) === 1, 'ở 800 ms: stop()');
  E.advance(200);
  ok(E.textarea.value === 'I ship' && E.textarea.dispatched === 1, '"' + E.textarea.value + '", điền 1 lần');
  ok(E.stats.length === 0 && E.mistakes.length === 0, 'không chấm');
});

both('H5. Hết 5 giây không nghe thấy: stop() ở 5000 ms sau audio, báo câu mới', E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.abortedOnStop = true;
  E.advance(1000); r.audio();
  E.advance(4990); ok(nStop(E) === 0, 'sau audio 4990 ms chưa stop()');
  E.advance(20); ok(nStop(E) === 1, 'sau audio 5000 ms: stop() (lúc bấm +6200 ms, chưa tới 7000)');
  E.advance(100);
  ok(E.lastToast() === NOHEAR, E.lastToast());
  ok(!E.toasts.some(t => t.includes('aborted')), 'không báo "aborted"');
  ok(E.stats.length === 0 && E.mistakes.length === 0 && b.innerHTML === '🎤 Nói thử' && E.ctx.__MIC() === null, 'không chấm, nút trở lại');
  E.advance(5000); ok(nStop(E) === 1 && E.toasts.length === 1, 'về sau không stop/báo thêm');
});

both('H5b. ACT.mic hết 5 giây: cũng báo câu mới', E => {
  E.ctx.ACT.mic(E.mkBtn('🎤 Nói', { target: 'ss' })); const r = E.cur(); r.abortedOnStop = true; r.audio();
  E.advance(5010); E.advance(100);
  ok(nStop(E) === 1 && E.lastToast() === NOHEAR, E.lastToast());
});

both('H6. speech() ở giây 3 rồi không có kết quả: không dừng lúc 5 giây, dừng lúc 7 giây', E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.abortedOnStop = true; r.audio();
  E.advance(3000); r.speech();
  E.advance(2100); ok(nStop(E) === 0, 'qua mốc 5 giây (5300 ms từ lúc bấm): chưa stop()');
  E.advance(1500); ok(nStop(E) === 0, 'ở 6800 ms: chưa stop()');
  E.advance(300); ok(nStop(E) === 1, 'ở 7100 ms (tính từ lúc bấm): stop()');
  E.advance(100);
  ok(E.lastToast() === OLDNO, E.lastToast());
  ok(!E.toasts.some(t => t.includes('aborted')), 'không báo "aborted"');
});

both('H7. onresult trước 5 giây (không có speech()) cũng hủy hẹn giờ 5 giây', E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.audio();
  E.advance(2000);
  for (let i = 0; i < 6; i++) { r.res(['shi'], false); E.advance(600); }      // tới 5600 ms, kết quả tạm đều đặn
  ok(nStop(E) === 0, 'qua mốc 5 giây vẫn chưa stop() (' + nStop(E) + ')');
  E.advance(800); ok(nStop(E) === 1, 'rồi im lặng 0,8 giây: stop()');
  E.advance(100); ok(!E.toasts.some(t => t.includes('chưa nghe thấy')), 'không báo "chưa nghe thấy"');
});

tc('H8. Máy không có onaudiostart: hẹn giờ 5 giây tính từ onstart', { reuse: true, noAudio: true }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.abortedOnStop = true;
  E.advance(1000); r.onstart();
  E.advance(4990); ok(nStop(E) === 0, 'onstart + 4990 ms (đã qua 5000 ms từ lúc bấm): chưa stop()');
  E.advance(20); ok(nStop(E) === 1, 'onstart + 5000 ms: stop()');
  E.advance(100); ok(E.lastToast() === NOHEAR, E.lastToast());
});

tc('H8b. Máy không có onaudiostart, có speech(): không dừng lúc 5 giây', { reuse: true, noAudio: true }, E => {
  E.ctx.ACT.check(E.mkBtn('🎤 Nói thử', { t: 'ship' })); const r = E.cur(); r.onstart(); E.advance(2000); r.speech();
  E.advance(4000); ok(nStop(E) === 0, 'qua 5 giây từ onstart: chưa stop()');
});


// ---------- nhóm H9 mới: bỏ cont=1 ----------
tc('H9a. ?mic=log&cont=1: continuous=false, dòng đầu không có "cont"', { search: '?mic=log&cont=1', ua: IPHONE }, E => {
  ok(E.ctx.__HEAD() === 'reuse=1 · iOS 17.4.1 · Safari 17.4.1' && !E.ctx.__HEAD().includes('cont'), E.ctx.__HEAD());
  E.ctx.ACT.check(E.mkBtn('🎤 Nói thử', { t: 'ship' }));
  ok(E.cur().continuous === false, 'r.continuous === false');
});
tc('H9b. Không có tham số: continuous=false', { search: '' }, E => {
  E.ctx.ACT.mic(E.mkBtn('🎤 Nói', { target: 'ss' }));
  ok(E.cur().continuous === false, 'r.continuous === false');
});

// ---------- nhóm K: micro "giả" (onaudiostart < 120 ms) → mở lại một lần ----------
const FAST = 'Micro chưa sẵn sàng, bấm lại và nói nhé. (mã: fast-audiostart)';
const bothL = (name, fn) => { for (const reuse of [true, false]) tc(`${name} [reuse=${reuse}]`, { reuse, search: reuse ? '?mic=log' : '?mic=log&reuse=0' }, fn); };
const hasL = (E, s) => E.ctx.__lines().some(l => l.includes(s));
const FIRST = '🎤 Nói thử';
const noErr = E => !E.toasts.some(m => m.includes('(mã:'));   // kết quả đúng/sai có thể có toast riêng; chỉ cấm toast báo lỗi micro

bothL('K1. audiostart 40 ms → abort đối tượng cũ, mở đối tượng mới, nút vẫn "Đang mở micro…"', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40);
  const r2 = E.cur();
  ok(r2 !== r1 && r2.running && E.MockSR.all.length === 2, 'có đối tượng mới đã start()');
  ok(E.log.includes('abort'), 'đối tượng cũ bị abort()');
  ok(b.innerHTML === 'Đang mở micro…' && !b.classList.contains('nghe'), 'nút vẫn "Đang mở micro…", chưa nhấp nháy');
  ok(E.toasts.length === 0, 'chưa có toast');
  r2.audio(200);
  ok(b.innerHTML === '🎙 Mời bạn nói' && b.classList.contains('nghe'), 'lần 2 audio(200): "Mời bạn nói"');
  r2.res(['ship'], true); E.advance(200);
  ok(E.stats.length === 1 && E.stats[0] === true && E.mistakes.length === 0, 'stat(true) đúng 1 lần');
  ok(E.MockSR.all.length === 2 && noErr(E), 'tổng 2 đối tượng, không toast báo lỗi micro');
  ok(hasL(E, 'audiostart quá nhanh (40 ms) → mở lại'), 'nhật ký: ' + E.ctx.__lines().join(' | '));
  ok(E.ctx.__lines().some(l => l.endsWith('  onaudiostart')), 'dòng onaudiostart vẫn y như cũ');
});

bothL('K2. Lần mở lại start() ném NotAllowedError → toast fast-audiostart, nút trả ngay', E => {
  E.MockSR.throwOnNth = 2;                      // start() lần thứ 2 của cả môi trường (= lần mở lại) ném lỗi
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40);
  ok(E.lastToast() === FAST && E.toasts.length === 1, E.lastToast());
  ok(b.innerHTML === FIRST && !b.classList.contains('nghe') && E.ctx.__MIC() === null, 'nút trở lại ngay, MIC=null');
  E.advance(8000);
  ok(E.toasts.length === 1, 'sau 8 giây vẫn đúng 1 toast (' + E.toasts.length + ')');
  ok(E.stats.length === 0 && E.mistakes.length === 0, 'không chấm');
  ok(hasL(E, 'mở lại: start() lỗi') && E.ctx.__lines().some(l => l.includes('mở lại: start() lỗi') && l.includes('→ dừng')), 'nhật ký: ' + E.ctx.__lines().join(' | '));
});

for (const code of ['not-allowed', 'service-not-allowed']) bothL('K2b. Đối tượng mở lại báo ' + code + ' → 1 toast fast-audiostart', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40); const r2 = E.cur();
  r2.err(code); r2.end();
  ok(E.lastToast() === FAST && E.toasts.length === 1, E.lastToast());
  ok(b.innerHTML === FIRST && !b.classList.contains('nghe') && E.ctx.__MIC() === null, 'nút trở lại, MIC=null');
  E.advance(8000);
  ok(E.toasts.length === 1 && E.stats.length === 0, 'onend không báo thêm, không chấm (toast=' + E.toasts.length + ')');
  ok(E.ctx.__lines().some(l => l.includes('mở lại: onerror not-allowed') || l.includes('mở lại: onerror ' + code)) && E.ctx.__lines().some(l => l.includes('→ dừng')), 'nhật ký: ' + E.ctx.__lines().join(' | '));
});

bothL('K3. Lần mở lại cũng audiostart 50 ms → dừng ngay, không mở lần 3', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40); const r2 = E.cur();
  r2.audio(50);
  ok(E.lastToast() === FAST && E.toasts.length === 1, 'toast có ngay (không chờ 5 giây): ' + E.lastToast());
  ok(b.innerHTML === FIRST && !b.classList.contains('nghe') && E.ctx.__MIC() === null, 'nút trở lại ngay');
  ok(E.MockSR.all.length === 2, 'không mở lần 3 (' + E.MockSR.all.length + ')');
  E.advance(8000);
  ok(E.toasts.length === 1 && E.stats.length === 0 && E.MockSR.all.length === 2, 'sau 8 giây: vẫn 1 toast, không chấm, vẫn 2 đối tượng');
  ok(E.ctx.__lines().some(l => l.includes('lần mở lại vẫn audiostart quá nhanh') && l.includes('→ dừng')), 'nhật ký: ' + E.ctx.__lines().join(' | '));
});

bothL('K3b. Như K3 nhưng lượt trước vừa nghe được giọng (micro còn nóng) → không mở lại, chấm bình thường', E => {
  // K3 giữ nguyên: lượt đầu tiên (chưa nghe được giọng lần nào) vẫn mở lại và dừng nếu lần mở lại cũng nhanh.
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r0 = E.cur(); r0.audio(200); r0.speech(); r0.res(['ship'], true); E.advance(800);
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40);
  ok(E.cur() === r1 && b.classList.contains('nghe'), 'không mở lại: "Mời bạn nói" ngay');
  r1.res(['ship'], true); E.advance(200);
  ok(E.stats.length === 2 && E.stats.every(Boolean) && noErr(E), 'chấm 2 lượt, không toast lỗi micro');
  ok(hasL(E, 'micro còn nóng') && !hasL(E, '→ mở lại'), 'nhật ký: ' + E.ctx.__lines().filter(l => l.includes('audiostart')).join(' | '));
});

bothL('K4. Sự kiện muộn của đối tượng cũ bị bỏ qua', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40); const r2 = E.cur();
  E.advance(30);                                 // abort() của mock phát aborted + onend của r1 sau 10 ms
  const chk = (m) => {
    ok(b.innerHTML === 'Đang mở micro…' && !b.classList.contains('nghe'), m + ': nút vẫn "Đang mở micro…"');
    ok(E.toasts.length === 0 && E.stats.length === 0 && E.mistakes.length === 0, m + ': không toast, không chấm');
    ok(E.ctx.__OPEN() === r2 && E.ctx.__MIC() !== null, m + ': MIC_OPEN vẫn là đối tượng mới, MIC còn');
  };
  chk('sau aborted/onend tự động của mock');
  r1.err('aborted'); r1.end(); r1.res(['sheep'], true); r1.audio(0); r1.speech();
  chk('sau err/end/res/audio/speech thủ công trên đối tượng cũ');
  ok(E.MockSR.all.length === 2, 'onaudiostart muộn của đối tượng cũ không mở lại lần nữa');
  r2.audio(200);
  ok(b.innerHTML === '🎙 Mời bạn nói' && b.classList.contains('nghe'), 'lượt mới: "Mời bạn nói"');
  r2.res(['ship'], true); E.advance(200);
  ok(E.stats.length === 1 && E.stats[0] === true && noErr(E) && E.ctx.__MIC() === null, 'lượt mới xử lý bình thường');
});

tc('K5. ?mic=log&fast=0: tắt mở lại, dòng đầu có " · fast=0"', { search: '?mic=log&fast=0', ua: IPHONE }, E => {
  ok(E.ctx.__REOPEN() === false, 'MIC_REOPEN=false');
  ok(E.ctx.__HEAD() === 'reuse=1 · fast=0 · iOS 17.4.1 · Safari 17.4.1', E.ctx.__HEAD());
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().audio(40);
  ok(E.MockSR.all.length === 1, 'không mở lại (all=' + E.MockSR.all.length + ')');
  ok(b.innerHTML === '🎙 Mời bạn nói' && b.classList.contains('nghe'), 'nút "Mời bạn nói"');
  ok(!hasL(E, 'quá nhanh'), 'không có dòng audiostart quá nhanh');
});
tc('K5b. ?mic=log&reuse=0&fast=0: dòng đầu reuse=0 · fast=0', { search: '?mic=log&reuse=0&fast=0', ua: IPHONE }, E => {
  ok(E.ctx.__REUSE() === false && E.ctx.__REOPEN() === false, 'MIC_REUSE=false, MIC_REOPEN=false');
  ok(E.ctx.__HEAD() === 'reuse=0 · fast=0 · iOS 17.4.1 · Safari 17.4.1', E.ctx.__HEAD());
});
tc('K5c. ?fast=0 không có mic=log: MIC_REOPEN vẫn true, vẫn mở lại', { search: '?fast=0' }, E => {
  ok(E.ctx.__REOPEN() === true, 'MIC_REOPEN=true');
  E.ctx.ACT.check(E.mkBtn(FIRST, { t: 'ship' })); E.cur().audio(40);
  ok(E.MockSR.all.length === 2, 'vẫn mở lại');
});
tc('K5d. Không có fast=0: dòng đầu không có chữ "fast"', { search: '?mic=log', ua: IPHONE }, E => {
  ok(E.ctx.__REOPEN() === true && !E.ctx.__HEAD().includes('fast'), E.ctx.__HEAD());
});

for (const [ms, reopen] of [[200, false], [120, false], [119, true], [40, true], [0, true]]) both(`K6. audio(${ms}): ${reopen ? 'mở lại' : 'không mở lại'}`, E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().audio(ms);
  ok(E.MockSR.all.length === (reopen ? 2 : 1), 'số đối tượng = ' + E.MockSR.all.length);
  if (reopen) ok(b.innerHTML === 'Đang mở micro…', 'nút vẫn "Đang mở micro…"');
  else ok(b.innerHTML === '🎙 Mời bạn nói' && b.classList.contains('nghe'), 'nút "Mời bạn nói"');
});

bothL('K7. Mỗi lượt chỉ mở lại 1 lần; lượt sau lại được mở lại', (E, reuse) => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40); const r2 = E.cur();
  r2.audio(200); r2.res(['ship'], true); E.advance(200);
  ok(E.MockSR.all.length === 2 && E.stats.length === 1 && noErr(E), 'lượt 1: mở lại 1 lần rồi nghe được');
  E.advance(11000);                                       // luật mới (cách B): quá 10 giây micro hết "nóng" → lượt 2 lại được mở lại
  E.ctx.ACT.check(b); const r3 = E.cur();
  ok(b.innerHTML === 'Đang mở micro…', 'lượt 2: đang mở micro');
  r3.audio(40); const r4 = E.cur();
  ok(r4 !== r3 && r4.running, 'lượt 2: lại mở lại bằng đối tượng mới');
  ok(E.MockSR.all.length === (reuse ? 3 : 4), 'số đối tượng = ' + E.MockSR.all.length + ' (muốn ' + (reuse ? 3 : 4) + ')');
  r4.audio(200); ok(b.classList.contains('nghe'), 'lượt 2: "Mời bạn nói"');
  r4.res(['ship'], true); E.advance(200);
  ok(E.stats.length === 2 && E.stats.every(Boolean) && noErr(E), 'mỗi lượt chấm đúng 1 lần');
  ok(E.ctx.__lines().filter(l => l.includes('audiostart quá nhanh (40 ms) → mở lại')).length === 2, 'nhật ký có 2 dòng mở lại');
});

bothL('K8. Hẹn 5 giây tính từ onaudiostart hợp lệ của lần mở lại', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40); const r2 = E.cur(); r2.abortedOnStop = true;
  E.advance(1000); r2.audio(200);                // onaudiostart hợp lệ lúc bấm +1240 ms
  E.advance(4000); ok(nStop(E) === 0, 'lúc bấm +5240 ms (qua 5 giây từ start()/bấm): chưa stop()');
  E.advance(990); ok(nStop(E) === 0, 'audio +4990 ms: chưa stop()');
  E.advance(20); ok(nStop(E) === 1, 'audio +5000 ms: stop()');
  E.advance(200);
  ok(E.lastToast() === NOHEAR && E.toasts.length === 1, E.lastToast());
  ok(!E.toasts.some(t => t.includes('aborted') || t.includes('fast-audiostart')), 'không có "aborted"/fast-audiostart');
  ok(b.innerHTML === FIRST && E.ctx.__MIC() === null && E.stats.length === 0, 'nút trở lại, không chấm');
});

bothL('K9. Có mở lại, nói sai: stat/addMistake đúng 1 lần', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40); const r2 = E.cur();
  r2.audio(200); r2.res(['shop'], true);
  r1.res(['shop'], true); r2.err('aborted'); r2.end(); E.advance(6000);
  ok(E.stats.length === 1 && E.stats[0] === false && E.mistakes.length === 1, 'stats=' + E.stats.length + ' mistakes=' + E.mistakes.length);
  ok(noErr(E) && b.innerHTML === FIRST, 'không toast báo lỗi, nút trở lại');
});

tc('K10. reuse=1: lượt sau dùng lại ĐỐI TƯỢNG MỚI (không phải đối tượng quá nhanh)', { reuse: true }, E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40); const r2 = E.cur();
  r2.audio(200); r2.res(['ship'], true); E.advance(200);
  E.ctx.ACT.check(b); const r3 = E.cur();
  ok(r3 === r2 && r3 !== r1, 'lượt 2 dùng lại đối tượng mới (r2)');
  ok(E.MockSR.all.length === 2 && r2.starts === 2 && r1.starts === 1, 'không tạo thêm; r2.starts=' + r2.starts + ', r1.starts=' + r1.starts);
  r3.audio(200); r3.res(['ship'], true); E.advance(200);
  ok(E.stats.length === 2 && E.stats.every(Boolean) && noErr(E), 'lượt 2 chấm bình thường');
});

tc('K10b. reuse=0: lượt sau tạo đối tượng mới', { reuse: false }, E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40); const r2 = E.cur();
  r2.audio(200); r2.res(['ship'], true); E.advance(200);
  E.ctx.ACT.check(b); const r3 = E.cur();
  ok(r3 !== r1 && r3 !== r2 && E.MockSR.all.length === 3, 'lượt 2: đối tượng thứ 3 (' + E.MockSR.all.length + ')');
});

tc('H10a. Nhật ký: "chấm sớm" (và không có dòng im lặng/5 giây)', { search: '?mic=log' }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(); E.advance(500); r.speech(); r.res(['ship'], false); E.advance(3000);
  const L = E.ctx.__lines();
  ok(L.some(l => /^#1 \+\d+ms  chấm sớm$/.test(l)), 'có dòng "#1 +…ms  chấm sớm": ' + L.join(' | '));
  ok(!L.some(l => l.endsWith('im lặng 0,8 giây → stop') || l.endsWith('hết 5 giây không nghe thấy')), 'không có dòng im lặng / hết 5 giây');
  ok(L.filter(l => l.endsWith('  stop()')).length <= 1, 'ghi stop() không quá 1 lần');
});
tc('H10b. Nhật ký: "hết 5 giây không nghe thấy"', { search: '?mic=log' }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.abortedOnStop = true; r.audio(); E.advance(5010); E.advance(100);
  const L = E.ctx.__lines();
  ok(L.some(l => /^#1 \+\d+ms  hết 5 giây không nghe thấy$/.test(l)), 'có dòng "hết 5 giây không nghe thấy": ' + L.join(' | '));
  ok(!L.some(l => l.endsWith('chấm sớm') || l.endsWith('im lặng 0,8 giây → stop')), 'không có dòng chấm sớm / im lặng');
});
tc('H10c. Nhật ký: "im lặng 0,8 giây → stop"', { search: '?mic=log' }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(); r.speech(); r.res(['shi'], false); E.advance(810); E.advance(100);
  const L = E.ctx.__lines();
  ok(L.some(l => /^#1 \+\d+ms  im lặng 0,8 giây → stop$/.test(l)), 'có dòng "im lặng 0,8 giây → stop": ' + L.join(' | '));
  ok(!L.some(l => l.endsWith('chấm sớm') || l.endsWith('hết 5 giây không nghe thấy')), 'không có dòng chấm sớm / hết 5 giây');
});
tc('H10d. Nhật ký: onspeechstart ghi được; onsoundstart/onspeechend/onsoundend/onaudioend chỉ gắn khi có mic=log', { search: '' }, E => {
  E.ctx.ACT.check(E.mkBtn('🎤 Nói thử', { t: 'ship' })); const r = E.cur();
  ok(typeof r.onspeechstart === 'function', 'onspeechstart luôn được gắn');
  ok(r.onsoundstart == null && r.onspeechend == null && r.onsoundend == null && r.onaudioend == null, 'các hàm còn lại không gắn khi không có mic=log');
});
tc('H10e. Có mic=log: gắn đủ onsoundstart/onspeechend/onsoundend/onaudioend', { search: '?mic=log' }, E => {
  E.ctx.ACT.check(E.mkBtn('🎤 Nói thử', { t: 'ship' })); const r = E.cur();
  ok(['onspeechstart', 'onsoundstart', 'onspeechend', 'onsoundend', 'onaudioend'].every(k => typeof r[k] === 'function'), 'đủ 5 hàm');
});

tc('H11. Ưu tiên câu "Micro chưa sẵn sàng" hơn câu hết 5 giây', { reuse: true }, E => {
  E.MockSR.noEndOnStop = true;
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().res(['ship'], true);
  E.advance(500);
  E.ctx.ACT.check(b); const r2 = E.cur(); r2.audio(); E.advance(5010);
  E.MockSR.noEndOnStop = false; r2.abortedOnStop = true;
  r2.err('aborted'); r2.end(); E.advance(200);
  ok(E.lastToast().startsWith('Micro chưa sẵn sàng sau lượt trước') && !E.toasts.some(t => t.includes('aborted')), E.lastToast());
});

tc('H12. stat/addMistake đúng 1 lần: tạm khớp + cuối sai + lỗi + onend', { reuse: true }, E => {
  const b = E.mkBtn('🎤 Nói thử', { t: 'ship' });
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(); r.speech(); r.res(['ship'], false);
  r.res(['sheep'], true); r.err('aborted'); r.end(); E.advance(5000);
  ok(E.stats.length === 1 && E.stats[0] === true && E.mistakes.length === 0 && nStop(E) === 1, 'stats=' + E.stats.length + ' mistakes=' + E.mistakes.length + ' stop=' + nStop(E));
});


// ---------- nhóm L: sau review (MIC_REWAIT, onerror bất kỳ, MIC_OPEN/MIC_REC sau failFast, nhãn nhật ký) ----------
bothL('L1. Lần mở lại im lặng: 2000 ms không onaudiostart → dừng, toast fast-audiostart', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().audio(40);                  // lần start() thứ 2 lúc +40 ms
  E.advance(1990); ok(E.toasts.length === 0 && b.innerHTML === 'Đang mở micro…', 'ở 1990 ms sau lần start() thứ 2: chưa toast, nút còn chờ');
  E.advance(10);
  ok(E.lastToast() === FAST && E.toasts.length === 1, 'ở 2000 ms: ' + E.lastToast());
  ok(b.innerHTML === FIRST && !b.classList.contains('nghe') && E.ctx.__MIC() === null, 'nút trở lại, MIC=null');
  E.advance(8000); ok(E.toasts.length === 1 && E.stats.length === 0 && E.MockSR.all.length === 2, 'sau 8 giây: vẫn 1 toast, không chấm, không mở lần 3');
  ok(E.ctx.__lines().some(l => l.includes('giây không có onaudiostart → dừng')), 'nhật ký: ' + E.ctx.__lines().join(' | '));
});
bothL('L1b. Lần mở lại audio(200) trước 2000 ms: hẹn 2 giây không dừng lượt', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().audio(40); const r2 = E.cur();
  E.advance(1500); r2.audio(200);                         // 1700 ms sau lần start() thứ 2, trước 2000 ms
  E.advance(3000);
  ok(E.toasts.length === 0 && b.classList.contains('nghe') && nStop(E) === 0, 'qua mốc 2000 ms: không toast, vẫn nghe, chưa stop()');
  r2.res(['ship'], true); E.advance(100);
  ok(E.stats.length === 1 && E.stats[0] === true && noErr(E), 'chấm bình thường');
});
for (const code of ['audio-capture', 'aborted', 'network']) bothL('L2. Lần mở lại onerror ' + code + ' trước onaudiostart → failFast', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().audio(40); const r2 = E.cur();
  r2.err(code); r2.end();
  ok(E.lastToast() === FAST && E.toasts.length === 1, E.lastToast());
  ok(b.innerHTML === FIRST && E.ctx.__MIC() === null, 'nút trở lại');
  E.advance(8000); ok(E.toasts.length === 1 && E.stats.length === 0, 'không báo thêm');
  ok(E.ctx.__lines().some(l => l.includes('mở lại: onerror ' + code + ' → dừng')), 'nhật ký: ' + E.ctx.__lines().join(' | '));
});
bothL('L2b. Người dùng bấm lại nút khi chờ lần mở lại, rồi aborted + end → KHÔNG báo fast-audiostart', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().audio(40); const r2 = E.cur(); r2.abortedOnStop = true;
  E.ctx.ACT.check(b);                                     // bấm lại chính nút: stop do app
  E.advance(200);
  ok(E.toasts.length === 1 && E.lastToast().endsWith('(mã: no-speech)'), E.lastToast());
  ok(!E.toasts.some(t => t.includes('fast-audiostart') || t.includes('aborted')), 'không fast-audiostart, không chữ aborted');
  ok(b.innerHTML === FIRST && E.ctx.__MIC() === null && E.MockSR.all.length === 2, 'nút trở lại, không mở thêm');
  E.advance(8000); ok(E.toasts.length === 1, 'không báo thêm (hẹn 2 giây đã hủy)');
});
bothL('L3. start() lần mở lại ném lỗi: __OPEN() là đối tượng cũ cho tới khi nó onend', E => {
  E.MockSR.throwOnNth = 2;
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(40);
  ok(E.toasts.length === 1 && E.lastToast() === FAST, 'toast fast-audiostart');
  ok(E.ctx.__OPEN() === r1 && E.ctx.__OPEN() !== null, '__OPEN() là đối tượng cũ (chưa onend)');
  E.advance(20);                                          // mock abort() tự end sau 10 ms
  ok(E.ctx.__OPEN() === null, 'cũ onend → __OPEN() = null');
  ok(E.toasts.length === 1, 'vẫn 1 toast');
});
bothL('L3b. Sau failFast (lần mở lại audio(50)), bấm lần nữa → đối tượng mới, không dùng lại đối tượng hỏng', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); E.cur().audio(40); const r2 = E.cur(); r2.audio(50);
  E.advance(200);                                         // các onend của r1, r2 (mock abort)
  ok(E.ctx.__OPEN() === null && E.MockSR.all.length === 2, 'trước khi bấm lại: không còn đối tượng treo, 2 đối tượng');
  E.ctx.ACT.check(b); const r3 = E.cur();
  ok(r3 !== r2 && r3 !== E.MockSR.all[0] && E.MockSR.all.length === 3, 'bấm lại: đối tượng mới thứ 3 (all=' + E.MockSR.all.length + ')');
  r3.audio(200); r3.res(['ship'], true); E.advance(100);
  ok(E.stats.length === 1 && E.stats[0] === true, 'lượt mới chấm bình thường');
});
bothL('L4. Sau mở lại, onaudioend của đối tượng cũ có nhãn "(đối tượng cũ)"', E => {
  E.ctx.ACT.check(E.mkBtn(FIRST, { t: 'ship' })); const r1 = E.cur(); r1.audio(40);
  r1.onaudioend(); r1.onsoundend();
  const L = E.ctx.__lines();
  ok(L.some(l => l.endsWith('onaudioend (đối tượng cũ)')) && L.some(l => l.endsWith('onsoundend (đối tượng cũ)')), 'nhật ký: ' + L.join(' | '));
});

// ---------- M. Bấm "Nói thử" 2–3 lần liên tiếp (lỗi fast-audiostart ở lượt hai) ----------
// Cách sửa B: lượt trước vừa nghe được giọng thật chưa quá 10 giây (micro "nóng") thì onaudiostart nhanh là thật → không mở lại.
// Một lượt: audiostart sau ms1 (và ms2 nếu bị mở lại), nói đúng (speech + kết quả cuối), chờ onend.
const turn = (E, b, ms1, ms2) => {
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(ms1);
  let rr = E.cur(); if (rr !== r && ms2 != null) rr.audio(ms2);
  if (!E.ctx.__MIC()) return rr;                       // lượt đã kết thúc (vd failFast)
  rr.speech(); rr.res(['ship'], true); E.advance(200); return rr;
};
const nReopen = E => E.ctx.__lines().filter(l => l.includes('→ mở lại')).length;
bothL('M1. 3 lượt liên tiếp, audiostart 200 ms mỗi lượt: chấm 3 lần, không lỗi', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  for (let i = 0; i < 3; i++) { turn(E, b, 200); E.advance(500); }
  ok(E.stats.length === 3 && E.stats.every(x => x) && noErr(E), '3 lần stat(true), không toast lỗi micro (' + E.toasts.join(' / ') + ')');
  ok(E.ctx.__MIC() === null && E.ctx.__OPEN() === null, 'hết lượt, không còn đối tượng treo');
});
bothL('M2. Cách nhau hơn 10 giây (micro nguội): audiostart 40 ms rồi lần mở lại 200 ms → vẫn chấm bình thường', E => {
  // Luật mới: chỉ mở lại khi micro không còn nóng, nên đợi 11 giây giữa các lượt để giữ ý định "mở lại vẫn chấm được".
  const b = E.mkBtn(FIRST, { t: 'ship' });
  turn(E, b, 200); E.advance(11000);
  turn(E, b, 40, 200); E.advance(11000);
  turn(E, b, 40, 200);
  ok(E.stats.length === 3 && E.stats.every(x => x) && noErr(E), '3 lần stat(true), không toast lỗi micro');
  ok(nReopen(E) === 2, 'mở lại ở lượt 2 và 3 (' + nReopen(E) + ')');
});
bothL('M3. Lỗi đã sửa: lượt 2 audiostart 40 ms ngay sau lượt 1 → không mở lại, chấm bình thường', E => {
  // Trước khi sửa: mở lại, lần mở lại cũng 50 ms → toast fast-audiostart, không chấm.
  const b = E.mkBtn(FIRST, { t: 'ship' });
  turn(E, b, 200); E.advance(800);
  ok(E.stats.length === 1 && noErr(E), 'lượt 1 chấm bình thường');
  const objs = E.MockSR.all.length;
  turn(E, b, 40, 50);
  ok(E.stats.length === 2 && E.stats[1] === true && noErr(E), 'lượt 2 chấm, không toast fast-audiostart (' + E.toasts.join(' / ') + ')');
  ok(E.MockSR.all.length === objs || E.MockSR.all.length === objs + 1, 'không tạo đối tượng mở lại (' + objs + ' → ' + E.MockSR.all.length + ')');
  ok(nReopen(E) === 0 && hasL(E, 'micro còn nóng'), 'nhật ký: không mở lại, có "micro còn nóng"');
  E.advance(800); turn(E, b, 200);
  ok(E.stats.length === 3 && E.stats[2] === true, 'lượt 3 chấm bình thường');
});
bothL('M4. Bấm lượt 2 ngay sau khi chấm, lượt 1 chưa onend thật (10 ms) → đối tượng mới, chấm bình thường', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(200); r1.res(['ship'], true);
  E.advance(10);                                        // mock: onend thật sau stop() 50 ms → chưa tới
  ok(E.ctx.__OPEN() === r1, 'lượt 1 chưa onend');
  turn(E, b, 200); E.advance(500); turn(E, b, 200);
  ok(E.stats.length === 3 && E.stats.every(x => x) && noErr(E), '3 lần stat(true), không toast lỗi micro (' + E.toasts.join(' / ') + ')');
});
bothL('M5. Lượt 2 ngay sau lượt 1, audiostart 40 ms: không mở lại nên không thể bị từ chối not-allowed', E => {
  // Trước khi sửa: mở lại ngoài lượt bấm, Safari báo not-allowed → toast fast-audiostart.
  const b = E.mkBtn(FIRST, { t: 'ship' });
  turn(E, b, 200); E.advance(800);
  E.ctx.ACT.check(b); const r2 = E.cur(); r2.audio(40);
  ok(E.cur() === r2 && r2.running, 'vẫn đối tượng của lượt 2, không mở lại');
  r2.speech(); r2.res(['ship'], true); E.advance(200);
  ok(E.stats.length === 2 && E.stats[1] === true && noErr(E), 'lượt 2 chấm, không toast lỗi (' + E.toasts.join(' / ') + ')');
});
bothL('M6. Bấm 3 lần liên tiếp, lượt 2 và 3 audiostart 30–40 ms → chấm cả 3, không mở lại lần nào', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  turn(E, b, 200); E.advance(600);
  turn(E, b, 40, 50); E.advance(600);
  turn(E, b, 30, 50);
  ok(E.stats.length === 3 && E.stats.every(x => x) && noErr(E), '3 lần stat(true), không toast lỗi micro (' + E.toasts.join(' / ') + ')');
  ok(nReopen(E) === 0, 'không mở lại lần nào');
  ok(E.ctx.__lines().filter(l => l.includes('micro còn nóng')).length === 2, 'nhật ký: 2 dòng "micro còn nóng"');
});
bothL('M7. Micro hết nóng sau 10 giây: lượt 2 cách 11 giây, audiostart 40 ms → lại mở lại như cũ', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  turn(E, b, 200); E.advance(9000);
  E.ctx.ACT.check(b); const r = E.cur(); r.audio(40);   // chưa tới 10 giây kể từ lúc nghe được giọng
  ok(E.cur() === r, 'lượt 2 (khoảng 9 giây sau): còn nóng, không mở lại');
  r.speech(); r.res(['ship'], true); E.advance(11000);
  E.ctx.ACT.check(b); const r3 = E.cur(); r3.audio(40);
  ok(E.cur() !== r3, 'lượt 3 (11 giây sau): mở lại');
  E.cur().audio(200); E.cur().res(['ship'], true); E.advance(200);
  ok(E.stats.length === 3 && E.stats.every(x => x) && noErr(E), 'chấm cả 3 lượt');
});
bothL('M8. Lượt 1 không nghe được giọng (no-speech) → lượt 2 audiostart 40 ms vẫn mở lại', E => {
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r1 = E.cur(); r1.audio(200); r1.err('no-speech'); r1.end(); E.advance(500);
  ok(E.stats.length === 0 && E.toasts.length === 1, 'lượt 1: không chấm, 1 toast');
  E.ctx.ACT.check(b); const r2 = E.cur(); r2.audio(40);
  ok(E.cur() !== r2 && hasL(E, 'audiostart quá nhanh (40 ms) → mở lại'), 'lượt 2: mở lại (micro chưa từng nghe được giọng)');
});
tc('M9. Micro nóng dùng chung giữa "Nói" (ACT.mic) và "Nói thử" (ACT.check)', { search: '?mic=log' }, E => {
  E.ctx.ACT.mic(E.mkBtn('🎤 Nói', { target: 'x' })); const r1 = E.cur(); r1.audio(200); r1.speech(); r1.res(['hello'], true); E.advance(500);
  const b = E.mkBtn(FIRST, { t: 'ship' });
  E.ctx.ACT.check(b); const r2 = E.cur(); r2.audio(40);
  ok(E.cur() === r2 && hasL(E, 'micro còn nóng'), 'sau ACT.mic nghe được giọng, Nói thử không mở lại');
});

console.log(`\nKẾT QUẢ: ${fail ? 'CHƯA ĐẠT' : 'ĐẠT'} (${pass} đạt, ${fail} lỗi)`);
process.exit(fail ? 1 : 0);
