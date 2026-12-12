// Kiểm tra dữ liệu Ôn thi NN1 (data/nn1*.js). Định dạng và quy tắc: huong-dan/on-thi-nn1.md.
// Cách chạy (từ thư mục gốc repo):
//   node tools/kiem-tra-nn1.mjs            kiểm tra định dạng; thiếu số lượng chỉ báo CHƯA ĐỦ
//   node tools/kiem-tra-nn1.mjs --du       thiếu số lượng cũng tính là LỖI (dùng trước khi gộp)
//   node tools/kiem-tra-nn1.mjs --unit 3   chỉ in chi tiết Unit 3 (0 = thuật ngữ Y); lỗi chung vẫn in
// Kết quả: ĐẠT (thoát 0) hoặc KHÔNG ĐẠT (thoát 1).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(goc, 'gia-su-ielts/public');
const args = process.argv.slice(2);
const DU = args.includes('--du');
const iu = args.indexOf('--unit');
const CHI = iu >= 0 ? +args[iu + 1] : null;

let loi = 0, thieu = 0, canhBao = 0;
const hien = (u) => CHI == null || u == null || u === CHI;
const LOI = (u, m) => { loi++; if (hien(u)) console.log('  ✘ ' + m); };
const THIEU = (u, m) => { if (DU) loi++; else thieu++; if (hien(u)) console.log((DU ? '  ✘ ' : '  … CHƯA ĐỦ: ') + m); };
const CB = (u, m) => { canhBao++; if (hien(u)) console.log('  ⚠ ' + m); };

// ---------- nạp dữ liệu như trình duyệt (chung một phạm vi toàn cục) ----------
const files = ['data/tu-vung.js', 'data/nn1.js', 'data/nn1-u1.js', 'data/nn1-u2.js', 'data/nn1-u3.js', 'data/nn1-u4.js', 'data/nn1-u5.js', 'data/nn1-y.js'];
const ctx = vm.createContext({});
let src = '';
for (const f of files) src += fs.readFileSync(path.join(pub, f), 'utf8') + '\n;\n';
src += ';({TOPICS, WORD_LISTS, NN1_EXAM_URL, NN1_UNITS, NN1_U, NN1_PLAN, NN1_PHRASES, NN1_MOCK, NN1_MED})';
let D;
try { D = vm.runInContext(src, ctx, { filename: 'nn1-du-lieu.js' }); }
catch (e) { console.log('✘ Không nạp được dữ liệu: ' + e.message); process.exit(1); }

// Từ đã có trong WORD_LISTS (không phân biệt hoa thường, như js/loi.js)
const TU = new Set();
D.WORD_LISTS.forEach((g) => g.words.trim().split('\n').forEach((l) => { const w = l.split('|')[0].trim(); if (w) TU.add(w.toLowerCase()); }));

// ---------- công cụ ----------
const demTu = (s) => s.trim().split(/\s+/).filter(Boolean).length;
const ids = new Map();
function id(u, x, noi) {
  if (typeof x !== 'string' || !x) return LOI(u, `${noi}: thiếu id`);
  if (ids.has(x)) LOI(u, `id trùng: ${x} (${noi} và ${ids.get(x)})`); else ids.set(x, noi);
}
// Mọi chuỗi: không có ký tự cấm
function chuoi(u, v, noi) {
  if (typeof v === 'string') {
    if (/["<>`]|\$\{/.test(v)) LOI(u, `${noi}: có ký tự cấm (" < > \` hoặc \${): ${v.slice(0, 70)}`);
  } else if (Array.isArray(v)) v.forEach((x, i) => chuoi(u, x, `${noi}[${i}]`));
  else if (v && typeof v === 'object') for (const k in v) chuoi(u, v[k], `${noi}.${k}`);
}
// Câu trắc nghiệm [câu, [phương án], đáp án, giải thích]
// opt.hoan: câu hỏi phải là câu hỏi hoàn chỉnh (kết thúc bằng ?); opt.min/max: số phương án
function cau(u, c, noi, opt = {}) {
  const min = opt.min ?? 4, max = opt.max ?? 4;
  if (!Array.isArray(c) || c.length !== 4) return LOI(u, `${noi}: phải là [câu, [phương án], đáp án, giải thích]`);
  const [q, o, a, ex] = c;
  if (typeof q !== 'string' || !q.trim()) LOI(u, `${noi}: thiếu câu hỏi`);
  if (!Array.isArray(o) || o.length < min || o.length > max) LOI(u, `${noi}: cần ${min === max ? min : min + '–' + max} phương án`);
  else {
    if (o.some((x) => typeof x !== 'string' || !x.trim())) LOI(u, `${noi}: có phương án trống`);
    if (new Set(o.map((x) => String(x).trim().toLowerCase())).size !== o.length) LOI(u, `${noi}: phương án trùng nhau`);
    if (!Number.isInteger(a) || a < 0 || a >= o.length) LOI(u, `${noi}: chỉ số đáp án ${a} không hợp lệ`);
  }
  // Bước: câu nào thiếu giải thích
  if (typeof ex !== 'string' || ex.trim().length < 25) LOI(u, `${noi}: THIẾU GIẢI THÍCH hoặc quá ngắn (cần nêu vì sao đáp án đúng): ${String(q).slice(0, 60)}`);
  else if (/(phương án|đáp án|câu)\s+([ABCD]|thứ\s|đầu|cuối|[1-4]\b)|(^|[\s(])[ABCD][.)](\s|$)/i.test(ex)) CB(u, `${noi}: giải thích gọi phương án theo vị trí (app xáo phương án): ${ex.slice(0, 70)}`);
  if (opt.hoan && typeof q === 'string' && !q.trim().endsWith('?')) LOI(u, `${noi}: câu hỏi phải hoàn chỉnh, kết thúc bằng dấu ? : ${q.slice(0, 60)}`);
  return Number.isInteger(a) ? a : null;
}
// Đáp án dồn vào một vị trí
function rai(u, ds, noi) {
  const a = ds.filter((x) => x != null); if (a.length < 4) return;
  const dem = [0, 0, 0, 0]; a.forEach((x) => dem[x]++);
  if (Math.max(...dem) / a.length > 0.5) CB(u, `${noi}: đáp án dồn vào một vị trí (${dem.join('/')})`);
}
const mangChuoi = (u, v, noi, min) => {
  if (!Array.isArray(v) || v.some((x) => typeof x !== 'string' || !x.trim())) return LOI(u, `${noi}: phải là mảng chuỗi`);
  if (v.length < min) THIEU(u, `${noi}: cần ít nhất ${min}, đang có ${v.length}`);
};

// ---------- data/nn1.js ----------
console.log('\n== data/nn1.js');
chuoi(null, D.NN1_UNITS, 'NN1_UNITS'); chuoi(null, D.NN1_PLAN, 'NN1_PLAN'); chuoi(null, D.NN1_PHRASES, 'NN1_PHRASES'); chuoi(null, D.NN1_MOCK, 'NN1_MOCK');
if (D.NN1_UNITS.length !== 5) LOI(null, 'NN1_UNITS phải có 5 Unit');
if (D.NN1_PLAN.length !== 14) LOI(null, `NN1_PLAN phải có 14 buổi (đang có ${D.NN1_PLAN.length})`);
D.NN1_PLAN.forEach((b, i) => { if (!Array.isArray(b) || b.length !== 3 || !Array.isArray(b[2])) LOI(null, `NN1_PLAN[${i}]: phải là [tên, việc, [[nhãn, đường dẫn]]]`); });
if (D.NN1_PHRASES.length < 25) THIEU(null, `NN1_PHRASES: cần khoảng 40 câu, đang có ${D.NN1_PHRASES.length}`);
if (!D.NN1_MOCK.length) THIEU(null, 'NN1_MOCK: chưa có kịch bản thi nói thử');
console.log(`  link thi thử: ${D.NN1_EXAM_URL || '(trống: nút hiện Đang chuẩn bị)'}`);

// ---------- từng Unit ----------
const tong = { gram: 0, read: 0, listen: 0, pron: 0, med: 0 };
for (const U of D.NN1_UNITS) {
  const n = U.n, d = D.NN1_U[n];
  if (hien(n)) console.log(`\n== Unit ${n} · ${U.t} (data/nn1-u${n}.js)`);
  if (!d) { LOI(n, `thiếu NN1_U[${n}]`); continue; }
  chuoi(n, d, `NN1_U[${n}]`);

  // từ vựng: phải có trong WORD_LISTS (H1 thêm sau, nên chỉ cảnh báo khi chưa có)
  if (!Array.isArray(d.vocab)) LOI(n, 'vocab phải là mảng');
  else {
    const chua = d.vocab.filter((w) => !TU.has(String(w).toLowerCase()));
    if (chua.length) (DU ? LOI : CB)(n, `vocab: ${chua.length} từ chưa có trong WORD_LISTS: ${chua.slice(0, 8).join(', ')}${chua.length > 8 ? '…' : ''}`);
    if (d.vocab.length < 20) THIEU(n, `vocab: cần khoảng 25 từ, đang có ${d.vocab.length}`);
  }

  // ngữ pháp
  const can = U.gram.map((g) => g[0]);
  (d.grammar || []).forEach((g, i) => {
    const noi = `grammar ${g.id || '#' + i}`;
    id(n, g.id, noi);
    if (!can.includes(g.id)) LOI(n, `${noi}: id không có trong NN1_UNITS (${can.join(', ')})`);
    if (!g.t) LOI(n, `${noi}: thiếu tên t`);
    mangChuoi(n, g.f, `${noi}.f`, 1); mangChuoi(n, g.use, `${noi}.use`, 2);
    if (!Array.isArray(g.ex) || g.ex.length < 3 || g.ex.length > 5 || g.ex.some((x) => !Array.isArray(x) || x.length !== 2)) LOI(n, `${noi}.ex: cần 3–5 cặp [en, vi]`);
    if (!Array.isArray(g.err) || g.err.length < 4 || g.err.some((x) => !Array.isArray(x) || x.length !== 3)) LOI(n, `${noi}.err: cần ít nhất 4 lỗi [sai, đúng, vì sao]`);
    if (!Array.isArray(g.q) || g.q.length !== 10) LOI(n, `${noi}.q: cần đúng 10 câu (đang có ${(g.q || []).length})`);
    rai(n, (g.q || []).map((c, k) => cau(n, c, `${noi}.q[${k}]`)), `${noi}.q`);
    tong.gram += (g.q || []).length;
  });
  const coGram = (d.grammar || []).map((g) => g.id);
  can.filter((x) => !coGram.includes(x)).forEach((x) => THIEU(n, `grammar: chưa có ${x}`));

  // đọc
  (d.reading || []).forEach((r, i) => {
    const noi = `reading ${r.id || '#' + i}`;
    id(n, r.id, noi);
    if (!r.t || !r.vi) LOI(n, `${noi}: thiếu t hoặc vi`);
    if (!Array.isArray(r.text) || !r.text.length) LOI(n, `${noi}: text phải là mảng đoạn`);
    else { const w = demTu(r.text.join(' ')); if (w < 150 || w > 250) LOI(n, `${noi}: ${w} từ (cần 150–250)`); }
    if (!Array.isArray(r.words) || r.words.length < 5 || r.words.length > 8 || r.words.some((x) => !Array.isArray(x) || x.length !== 3)) LOI(n, `${noi}.words: cần 5–8 mục [từ, IPA, nghĩa]`);
    if (!Array.isArray(r.q) || r.q.length !== 5) LOI(n, `${noi}.q: cần đúng 5 câu`);
    rai(n, (r.q || []).map((c, k) => cau(n, c, `${noi}.q[${k}]`, { hoan: true })), `${noi}.q`);
    tong.read += (r.q || []).length;
  });
  if ((d.reading || []).length < 3) THIEU(n, `reading: cần 3 bài, đang có ${(d.reading || []).length}`);

  // nghe
  (d.listening || []).forEach((l, i) => {
    const noi = `listening ${l.id || '#' + i}`;
    id(n, l.id, noi);
    if (!Array.isArray(l.who) || l.who.length !== 2) LOI(n, `${noi}: who cần 2 người nói`);
    if (!Array.isArray(l.lines) || l.lines.length < 8 || l.lines.length > 12) LOI(n, `${noi}: cần 8–12 lượt (đang có ${(l.lines || []).length})`);
    (l.lines || []).forEach((x, k) => {
      if (!Array.isArray(x) || x.length !== 3 || (x[0] !== 0 && x[0] !== 1)) return LOI(n, `${noi}.lines[${k}]: phải là [0|1, en, vi]`);
      if (demTu(x[1]) >= 20) LOI(n, `${noi}.lines[${k}]: câu dài ${demTu(x[1])} từ (cần dưới 20 để chép chính tả)`);
    });
    const g = l.gist || [], dt = l.detail || [];
    if (g.length < 1 || g.length > 2) LOI(n, `${noi}.gist: cần 1–2 câu`);
    if (dt.length < 3 || dt.length > 4) LOI(n, `${noi}.detail: cần 3–4 câu`);
    const a = [...g.map((c, k) => cau(n, c, `${noi}.gist[${k}]`, { hoan: true })), ...dt.map((c, k) => cau(n, c, `${noi}.detail[${k}]`, { hoan: true }))];
    rai(n, a, `${noi} câu hỏi`);
    tong.listen += g.length + dt.length;
  });
  if ((d.listening || []).length < 2) THIEU(n, `listening: cần 2 hội thoại, đang có ${(d.listening || []).length}`);

  // phát âm
  if (!d.pron) THIEU(n, 'pron: chưa có bài phát âm');
  else {
    const p = d.pron;
    if (!p.t || !p.ask) LOI(n, 'pron: thiếu t hoặc ask');
    mangChuoi(n, p.rule, 'pron.rule', 2);
    if (!Array.isArray(p.items) || p.items.length < 8 || p.items.length > 10) LOI(n, `pron.items: cần 8–10 câu (đang có ${(p.items || []).length})`);
    (p.items || []).forEach((c, k) => {
      cau(n, c, `pron.items[${k}]`, { min: 2, max: 4 });
      // bài đếm âm tiết: số nguyên âm trong IPA (ở giải thích) phải bằng đáp án
      if (/âm tiết/.test(p.ask) && Array.isArray(c) && Array.isArray(c[1])) {
        const ipa = (String(c[3]).match(/\/[^/]+\//) || [])[0];
        const so = +c[1][c[2]];
        if (ipa && so) {
          const nguyenAm = (ipa.replace(/[ˈˌ/]/g, '').match(/eɪ|aɪ|ɔɪ|əʊ|aʊ|ɪə|eə|ʊə|iː|uː|ɑː|ɔː|ɜː|[ɪeæʌɒʊəiuaoɑɔɜ]/g) || []).length;
          if (nguyenAm !== so) LOI(n, `pron.items[${k}] ${c[0]}: IPA ${ipa} có ${nguyenAm} nguyên âm nhưng đáp án là ${so} âm tiết`);
        }
      }
    });
    tong.pron += (p.items || []).length;
  }

  // nói
  (d.speaking || []).forEach((s, i) => {
    const noi = `speaking ${s.id || '#' + i}`;
    id(n, s.id, noi);
    if (!s.t || !s.vi || !s.a || !s.b || !s.tip) LOI(n, `${noi}: thiếu t, vi, a, b hoặc tip`);
    if (!Array.isArray(s.turns) || s.turns.length < 4 || s.turns.length > 6) LOI(n, `${noi}: cần 4–6 lượt`);
    (s.turns || []).forEach((x, k) => {
      if (!Array.isArray(x) || x.length !== 5 || x.some((y) => typeof y !== 'string' || !y.trim())) return LOI(n, `${noi}.turns[${k}]: phải là [máy nói, nghĩa, gợi ý, mẫu mức 3, mẫu mức 5]`);
      if (demTu(x[4]) <= demTu(x[3])) CB(n, `${noi}.turns[${k}]: mẫu mức 5 không dài hơn mẫu mức 3`);
    });
  });
  if ((d.speaking || []).length < 3) THIEU(n, `speaking: cần 3 tình huống, đang có ${(d.speaking || []).length}`);
}

// ---------- thuật ngữ Y ----------
const M = D.NN1_MED;
if (hien(0)) console.log('\n== Thuật ngữ Y (data/nn1-y.js)');
if (!M) LOI(0, 'thiếu NN1_MED');
else {
  chuoi(0, M, 'NN1_MED');
  for (const [k, min] of [['roots', 40], ['prefixes', 25], ['suffixes', 25]]) {
    const a = M[k] || [];
    if (a.some((x) => !Array.isArray(x) || x.length !== 4)) LOI(0, `${k}: mỗi dòng phải là [thành tố, nghĩa, ví dụ, nghĩa ví dụ]`);
    if (a.length < min) THIEU(0, `${k}: cần khoảng ${min}, đang có ${a.length}`);
    const trung = a.map((x) => x[0]).filter((x, i, arr) => arr.indexOf(x) !== i);
    if (trung.length) LOI(0, `${k}: trùng ${trung.join(', ')}`);
  }
  (M.lessons || []).forEach((L, i) => {
    const noi = `lesson ${L.id || '#' + i}`;
    id(0, L.id, noi);
    if (!['y1', 'y2', 'y3', 'y4'].includes(L.id)) LOI(0, `${noi}: id phải là y1…y4`);
    mangChuoi(0, L.intro, `${noi}.intro`, 3);
    const minT = L.id === 'y4' ? 10 : 5;
    if (!Array.isArray(L.terms) || L.terms.length < minT || L.terms.some((x) => !Array.isArray(x) || x.length !== 5)) LOI(0, `${noi}.terms: cần ít nhất ${minT} mục [thuật ngữ, IPA, tách, nghĩa từng phần, nghĩa]`);
    (L.terms || []).forEach((x, k) => { if (Array.isArray(x) && x[2] && x[2].replace(/\//g, '') !== x[0]) LOI(0, `${noi}.terms[${k}]: tách ${x[2]} không ghép lại thành ${x[0]}`); });
    if (!Array.isArray(L.q) || L.q.length !== 5) LOI(0, `${noi}.q: cần đúng 5 câu`);
    rai(0, (L.q || []).map((c, k) => cau(0, c, `${noi}.q[${k}]`, { hoan: true })), `${noi}.q`);
    tong.med += (L.q || []).length;
  });
  const co = (M.lessons || []).map((L) => L.id);
  ['y1', 'y2', 'y3', 'y4'].filter((x) => !co.includes(x)).forEach((x) => THIEU(0, `lessons: chưa có ${x}`));
}

// ---------- tổng ----------
console.log(`\n== Tổng số câu: ngữ pháp ${tong.gram} · đọc ${tong.read} · nghe ${tong.listen} · phát âm ${tong.pron} · thuật ngữ Y ${tong.med}`);
console.log(`   Cần khi đủ: ngữ pháp 100 · đọc 75 · nghe 20–30 · phát âm 40–50 · thuật ngữ Y 20`);
console.log(`\nKẾT QUẢ: ${loi ? 'KHÔNG ĐẠT' : 'ĐẠT'} (${loi} lỗi${DU ? '' : `, ${thieu} mục chưa đủ`}, ${canhBao} cảnh báo)`);
process.exit(loi ? 1 : 0);
