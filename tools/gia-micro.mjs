// Môi trường giả dùng chung cho thu-micro.mjs và thu-cham.mjs: SpeechRecognition giả, đồng hồ giả, chạy phần micro
// và ACT.mic/ACT.check thật của js/loi.js. Đường dẫn [loi.js] [phat-am.js] lấy từ dòng lệnh, không có thì dùng bản của repo.
import fs from 'node:fs';
import vm from 'node:vm';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ARGS = process.argv.slice(2).filter(a => !a.startsWith('--'));
const src = fs.readFileSync(ARGS[0] || join(ROOT, 'gia-su-ielts/public/js/loi.js'), 'utf8');
const DATA = ARGS[1] || join(ROOT, 'gia-su-ielts/public/data/phat-am.js');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('không tìm thấy ' + a); return src.slice(i, j); };
// data (MINIMAL_PAIRS, IPA_CHART…) + normSay + micro + ACT.mic/ACT.check ghép thành MỘT script
const CODE = fs.readFileSync(DATA,'utf8') + '\n' + cut('// ---------- micro', '// ---------- gia sư AI') + '\n' + cut('ACT.mic = ', '// ---------- bộ máy câu hỏi');

// reuse=false chỉ bật được qua địa chỉ ?mic=log&reuse=0 (giống trên iPhone)
export function makeEnv({ reuse = true, search = reuse ? '' : '?mic=log&reuse=0', noAudio = false, ua = '' } = {}) {
  let now = 0, seq = 0; const timers = new Map();
  const setTimeout = (f, ms = 0) => { const id = ++seq; timers.set(id, { t: now + ms, f }); return id; };
  const clearTimeout = id => timers.delete(id);
  const advance = ms => { const end = now + ms; for (;;) { let best = null; for (const [id, x] of timers) if (x.t <= end && (!best || x.t < best[1].t)) best = [id, x]; if (!best) break; timers.delete(best[0]); now = best[1].t; best[1].f(); } now = end; };

  const log = [], toasts = [], toastMs = [], stats = [], mistakes = [], body = [], created = [], clip = [];
  let perfCalls = 0;
  // Giống trình duyệt: start() khi đối tượng chưa onend thì báo InvalidStateError
  class MockSR {
    constructor() { if (!noAudio) this.onaudiostart = null; this.onstart = null; this.onresult = null; this.onerror = null; this.onend = null; this.running = false; this.starts = 0; MockSR.all.push(this); }
    start() { MockSR.startN = (MockSR.startN || 0) + 1; if (MockSR.throwOnNth === MockSR.startN) { const e = new Error('x'); e.name = 'NotAllowedError'; throw e; } if (MockSR.throwOnStart || this.running) { const e = new Error('x'); e.name = 'InvalidStateError'; throw e; } this.running = true; this.starts++; MockSR.last = this; log.push('start'); }
    stop() { log.push('stop'); if (MockSR.noEndOnStop) return; setTimeout(() => { if (this.finalOnStop) this.res(this.finalOnStop, true); if (this.abortedOnStop) this.err('aborted'); this.end(); }, 50); }
    abort() { log.push('abort'); if (MockSR.noEndOnStop || !this.running) return; setTimeout(() => { this.err('aborted'); this.end(); }, 10); }
    audio(ms = 200) { advance(ms); this.onaudiostart && this.onaudiostart(); }   // ms = thời gian từ lúc start() tới onaudiostart (khi gọi ngay sau start())
    speech() { this.onspeechstart && this.onspeechstart(); }
    // alts: mỗi phần tử là chuỗi hoặc {transcript, confidence}
    res(alts, isFinal) { const r = alts.map(t => typeof t === 'string' ? { transcript: t } : t); r.isFinal = isFinal; this.onresult && this.onresult({ results: [r] }); }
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
    toast: (m, ms) => { toasts.push(m); toastMs.push(ms); toastEl = { children: [], append(c) { this.children.push(c); } }; },
    $: s => (s === '#toast .toast' ? toastEl : null),
    document: { createElement: t => (t === 'small' ? { textContent: '' } : mkEl(t)), getElementById: () => textarea, body: { append: e => body.push(e) }, execCommand() {} },
    Event: class { constructor(t) { this.type = t; } },
    setTimeout, clearTimeout, ACT: {}, console,
  };
  vm.createContext(ctx);
  vm.runInContext(CODE + '\n;this.__MIC=()=>MIC; this.__OPEN=()=>MIC_OPEN; this.__lines=()=>micLines; this.__REUSE=()=>MIC_REUSE; this.__HEAD=()=>MIC_HEAD; this.__REOPEN=()=>MIC_REOPEN; this.__IPA=()=>IPA_CHART; this.__PAIRS=()=>MINIMAL_PAIRS; this.__norm=normSay;', ctx);
  const lastToast = () => toasts.length ? toasts.at(-1) + (toastEl.children[0] ? toastEl.children[0].textContent : '') : '';
  const cur = () => MockSR.last;
  return { ctx, MockSR, advance, log, toasts, toastMs, stats, mistakes, mkBtn, textarea, lastToast, cur, synth, body, created, clip, perf: () => perfCalls };
}
