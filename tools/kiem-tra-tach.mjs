// Kiểm tra việc tách index.html: so bản gốc (tools/.goc/index.html) với bản đã tách
// (gia-su-ielts/public/index.html + app.css + các file JS theo đúng thứ tự nạp).
// Chạy: node tools/kiem-tra-tach.mjs            (đủ 5 bước, cần tools/.goc/index.html)
//       node tools/kiem-tra-tach.mjs --cau-truc (chỉ bước 4–5: SHELL trong sw.js, thư mục public/)

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Tham số: [--cau-truc] [ban-goc.html] [ban-moi/index.html]
const ARGS = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const GOC = resolve(ARGS[0] || join(ROOT, 'tools/.goc/index.html'));
const MOI = resolve(ARGS[1] || join(ROOT, 'gia-su-ielts/public/index.html'));
const CHI_CAU_TRUC = process.argv.includes('--cau-truc') || !existsSync(GOC);
const PUB = dirname(MOI);

let loi = 0;
const ok = (m) => console.log('  ✔ ' + m);
const sai = (m) => { loi++; console.log('  ✘ ' + m); };
const tieuDe = (m) => console.log('\n== ' + m);

// ---------- tiện ích ----------
const lines = (s) => s.replace(/\r\n/g, '\n').split('\n');
// Bỏ qua khoảng trắng: bỏ dòng trống và khoảng trắng cuối dòng.
const chuan = (arr) => arr.map((l) => l.replace(/\s+$/, '')).filter((l) => l !== '');

// Bỏ khối chú thích mới thêm ở đầu file: mọi thứ trước dòng trống đầu tiên, và phải toàn là chú thích.
function boDauFile(text, ten) {
  const ls = lines(text);
  const i = ls.findIndex((l) => l.trim() === '');
  const dau = i < 0 ? '' : ls.slice(0, i).join('\n').trim();
  const laChuThich = dau && (/^\/\*[\s\S]*\*\/$/.test(dau) && dau.indexOf('*/') === dau.length - 2 || ls.slice(0, i).every((l) => /^\s*\/\//.test(l)));
  if (!laChuThich) { sai(`${ten}: không thấy dòng chú thích mô tả ở đầu file (chú thích rồi một dòng trống)`); return ls; }
  return ls.slice(i + 1);
}

// Tìm các thẻ <style>/<script>/<link stylesheet> theo thứ tự xuất hiện.
function cacKhoi(html) {
  const re = /<style>([\s\S]*?)<\/style>|<link rel="stylesheet" href="([^"]+)">|<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g;
  const out = [];
  for (let m; (m = re.exec(html));) {
    if (m[1] != null) out.push({ loai: 'css', inline: true, text: m[1] });
    else if (m[2] != null) out.push({ loai: 'css', src: m[2] });
    else if (m[3] != null) out.push({ loai: 'js', src: m[3] });
    else out.push({ loai: 'js', inline: true, text: m[4] });
  }
  return out;
}

// Ghép nội dung; mỗi dòng nhớ file nguồn.
function ghep(khoi) {
  const out = [];
  for (const k of khoi) {
    if (k.inline) { lines(k.text).forEach((l) => out.push({ l, f: 'index.html (inline)' })); continue; }
    if (!k.src.startsWith('/')) sai(`Đường dẫn không tuyệt đối: ${k.src}`);
    let text;
    try { text = readFileSync(join(PUB, k.src), 'utf8'); } catch { sai(`Không đọc được ${k.src}`); continue; }
    boDauFile(text, k.src).forEach((l) => out.push({ l, f: k.src }));
  }
  return out;
}

// Diff dòng (LCS) — dùng cho phần HTML ngắn.
function diff(a, b) {
  const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { i++; j++; }
    else if (j < m && (i === n || dp[i][j + 1] >= dp[i + 1][j])) out.push({ t: '+', l: b[j++] });
    else out.push({ t: '-', l: a[i++] });
  }
  return out;
}

const moi = readFileSync(MOI, 'utf8');
const goc = CHI_CAU_TRUC ? '' : readFileSync(GOC, 'utf8');
console.log(CHI_CAU_TRUC ? `Bản mới: ${MOI}\n(bỏ qua bước 1–3: ${existsSync(GOC) ? 'chạy với --cau-truc' : 'không có bản gốc ' + GOC})` : `Bản gốc: ${GOC}\nBản mới: ${MOI}`);

// Bước 1–3 so với bản gốc: chỉ dùng cho lần tách file. Sau khi đã sửa code hay dữ liệu thì các bước này
// sẽ báo khác (đúng như mong đợi) — khi đó chạy với --cau-truc để chỉ kiểm tra bước 4–5.
if (!CHI_CAU_TRUC) {
// ---------- 1. HTML ngoài <style>/<script> ----------
tieuDe('1. HTML ngoài <style>/<script>');
const khung = (h) => lines(h.replace(/<style>[\s\S]*?<\/style>/g, '<style>\n</style>').replace(/<script>[\s\S]*?<\/script>/g, '<script>\n</script>'));
const doiDuongDan = (l) => l.replace('href="/manifest.webmanifest"', 'href="manifest.webmanifest"').replace(/href="\/icon\.svg"/g, 'href="icon.svg"');
const d = diff(khung(goc), khung(moi));
const bo = d.filter((x) => x.t === '-').map((x) => x.l), them = d.filter((x) => x.t === '+').map((x) => x.l);
const choPhepBo = new Set(['<style>', '</style>', '<script>', '</script>']);
for (const l of them) {
  const j = bo.indexOf(doiDuongDan(l));
  if (l !== doiDuongDan(l) && j >= 0) { bo.splice(j, 1); ok(`đổi đường dẫn tuyệt đối: ${l.trim()}`); }
  else if (l.trim() === '<link rel="stylesheet" href="/app.css">') ok(`thêm: ${l.trim()}`);
  else if (/^<script src="\/[^"]+"><\/script>$/.test(l.trim())) ok(`thêm: ${l.trim()}`);
  else sai(`dòng thêm không được phép: ${l}`);
}
for (const l of bo) {
  if (choPhepBo.has(l.trim())) ok(`bỏ: ${l.trim()} (nội dung đã chuyển ra file riêng)`);
  else sai(`dòng của bản gốc bị mất hoặc bị sửa: ${l}`);
}
if (!d.length) ok('giống hệt bản gốc');

// ---------- 2. CSS ----------
tieuDe('2. CSS');
const cssGoc = chuan(lines(goc.match(/<style>([\s\S]*?)<\/style>/)[1]));
const cssMoi = chuan(ghep(cacKhoi(moi).filter((k) => k.loai === 'css')).map((x) => x.l));
if (cssGoc.join('\n') === cssMoi.join('\n')) ok(`giống hệt (${cssGoc.length} dòng có nội dung)`);
else {
  const i = cssGoc.findIndex((l, k) => l !== cssMoi[k]);
  sai(`khác từ dòng nội dung thứ ${i + 1}:\n      gốc: ${cssGoc[i]}\n      mới: ${cssMoi[i]}`);
}

// ---------- 3. JavaScript ----------
tieuDe('3. JavaScript');
const jsGoc = lines(goc.match(/<script>([\s\S]*?)<\/script>/)[1]).map((l) => ({ l, f: 'gốc' }));
const jsMoi = ghep(cacKhoi(moi).filter((k) => k.loai === 'js'));
console.log('  Thứ tự nạp: ' + cacKhoi(moi).filter((k) => k.loai === 'js').map((k) => k.src || 'inline').join(' → '));

// Thay đổi được phép duy nhất: register('sw.js') → register('/sw.js')
let soDoi = 0;
for (const x of jsMoi) if (x.l.includes("register('/sw.js')")) { x.l = x.l.replace("register('/sw.js')", "register('sw.js')"); soDoi++; }
if (soDoi === 1) ok("bỏ qua đúng 1 thay đổi được phép: register('sw.js') → register('/sw.js')");
else if (soDoi === 0) console.log("  · chưa có register('/sw.js') (vẫn dùng đường dẫn cũ)");
else sai(`register('/sw.js') xuất hiện ${soDoi} lần`);

// Tách phần dữ liệu (trước tiêu đề LÕI ỨNG DỤNG) và phần còn lại.
const catLoi = (arr) => {
  const i = arr.findIndex((x, k) => /^\/\* =+$/.test(x.l) && /LÕI ỨNG DỤNG/.test(arr[k + 1]?.l || ''));
  if (i < 0) throw new Error('Không thấy tiêu đề LÕI ỨNG DỤNG');
  return [arr.slice(0, i), arr.slice(i)];
};
const [dataGoc, codeGoc] = catLoi(jsGoc);
const [dataMoi, codeMoi] = catLoi(jsMoi);

// 3a. Dữ liệu: so theo từng khối. Khối bắt đầu ở dòng (cột 0) là //, /* hoặc const, ngay sau dòng trống.
function khoi(arr) {
  const out = []; let cur = null;
  arr.forEach((x, k) => {
    const dau = k === 0 || arr[k - 1].l.trim() === '';
    if (dau && /^(\/\/|\/\*|const )/.test(x.l)) { cur = { ls: [], f: x.f }; out.push(cur); }
    if (!cur) { if (x.l.trim()) { cur = { ls: [], f: x.f }; out.push(cur); } else return; }
    cur.ls.push(x.l);
  });
  return out.map((b) => {
    const text = chuan(b.ls).join('\n');
    const ten = (text.match(/^const (\w+)/m) || [])[1];
    return { ten: ten ? 'const ' + ten : 'chú thích: ' + (text.split('\n').find((l) => /\p{L}/u.test(l)) || '').trim().slice(0, 50), text, f: b.f };
  }).filter((b) => b.text);
}
const kGoc = khoi(dataGoc), kMoi = khoi(dataMoi);
const dem = (arr) => arr.reduce((m, b) => m.set(b.text, (m.get(b.text) || 0) + 1), new Map());
const mGoc = dem(kGoc), mMoi = dem(kMoi);
for (const b of kGoc) {
  const n = mMoi.get(b.text) || 0;
  const f = kMoi.filter((x) => x.text === b.text).map((x) => x.f).join(', ');
  if (n === 1) ok(`${b.ten.padEnd(22)} → ${f}`);
  else sai(`${b.ten}: có ${n} lần trong bản mới (phải đúng 1)`);
}
for (const b of kMoi) if (!mGoc.has(b.text)) sai(`khối lạ trong bản mới (${b.f}): ${b.ten}`);
// Khối dữ liệu được phép đổi thứ tự (đã thống nhất).
for (const [ten, den] of [['const PRON_LESSONS', '/data/phat-am.js']]) {
  const b = kMoi.filter((x) => x.ten === ten);
  if (b.length === 1 && b[0].f === den) ok(`chuyển khối hợp lệ: ${ten} (giữa SPELL_WORDS và SENTENCE_FRAMES → ${den})`);
  else sai(`${ten} không nằm ở ${den}`);
}

// 3b. Phần còn lại: so đúng từng dòng theo thứ tự (bỏ dòng trống, khoảng trắng cuối dòng).
// Những dòng được phép chuyển chỗ (đã thống nhất): bỏ ra khỏi cả hai bên trước khi so,
// rồi kiểm tra riêng: có đúng 1 lần ở bản gốc, đúng 1 lần ở bản mới và nằm trong file đích.
const CHUYEN = [
  { ten: 'ACT.lv', re: /^ACT\.lv = /, tu: 'cuối phần TÀI LIỆU', den: '/js/tu-vung.js' },
];
for (const c of CHUYEN) {
  const g = codeGoc.filter((x) => c.re.test(x.l)), m = codeMoi.filter((x) => c.re.test(x.l));
  if (g.length === 1 && m.length === 1 && g[0].l === m[0].l && m[0].f === c.den) ok(`chuyển khối hợp lệ: ${c.ten} (${c.tu} → ${c.den}), nội dung giữ nguyên`);
  else sai(`chuyển khối ${c.ten}: gốc ${g.length} lần, mới ${m.length} lần${m[0] ? ' ở ' + m[0].f : ''}${g[0] && m[0] && g[0].l !== m[0].l ? ', nội dung đã bị sửa' : ''}`);
}
const boChuyen = (arr) => arr.filter((x) => !CHUYEN.some((c) => c.re.test(x.l)));
const cGoc = chuan(boChuyen(codeGoc).map((x) => x.l));
const cMoiX = boChuyen(codeMoi).filter((x) => x.l.trim() !== '');
const cMoi = cMoiX.map((x) => x.l.replace(/\s+$/, ''));
if (cGoc.join('\n') === cMoi.join('\n')) ok(`phần lõi + các trang giống hệt (${cGoc.length} dòng có nội dung)`);
else {
  const i = cGoc.findIndex((l, k) => l !== cMoi[k]);
  sai(`phần lõi + các trang khác ở dòng nội dung thứ ${i + 1} (${cMoiX[i]?.f || 'hết file'}):\n      gốc: ${(cGoc[i] || '(hết)').slice(0, 120)}\n      mới: ${(cMoi[i] || '(hết)').slice(0, 120)}`);
}

// 3c. Không mất chú thích nào: mọi dòng chú thích của bản gốc phải còn đủ số lần.
// Dòng chú thích: bắt đầu bằng // hoặc /*, hoặc nằm trong khối /* ... */ (theo dõi riêng từng file).
function dongCT(arr) {
  const out = []; let trong = false, f = null;
  for (const x of arr) {
    if (x.f !== f) { f = x.f; trong = false; }
    const t = x.l.trim();
    const la = trong || t.startsWith('//') || t.startsWith('/*');
    if (t.startsWith('/*') || trong) trong = !/\*\/\s*$/.test(t);
    if (la && t) out.push({ text: t });
  }
  return out;
}
const ctGoc = dem(dongCT(jsGoc));
const ctMoi = dem(dongCT(jsMoi));
let mat = 0;
for (const [t, n] of ctGoc) if ((ctMoi.get(t) || 0) !== n) { mat++; sai(`dòng chú thích "${t.slice(0, 70)}": gốc ${n} lần, mới ${ctMoi.get(t) || 0} lần`); }
if (!mat) ok(`đủ ${[...ctGoc.values()].reduce((a, b) => a + b, 0)} dòng chú thích của bản gốc`);

// 3d. Mỗi hằng/hàm chỉ khai báo ở một nơi.
const khaiBao = new Map();
for (const x of jsMoi) {
  const m = x.l.match(/^(?:const|let|var|function|async function|class)\s+([\w$]+)/);
  if (m) khaiBao.set(m[1], [...(khaiBao.get(m[1]) || []), x.f]);
}
const trung = [...khaiBao].filter(([, fs]) => fs.length > 1);
if (trung.length) trung.forEach(([t, fs]) => sai(`${t} khai báo ${fs.length} lần: ${fs.join(', ')}`));
else ok(`${khaiBao.size} tên khai báo ở cấp ngoài cùng, không trùng`);

} // hết bước 1–3

// ---------- 4. SHELL trong sw.js ----------
tieuDe('4. SHELL trong sw.js');
let sw = '';
try { sw = readFileSync(join(PUB, 'sw.js'), 'utf8'); } catch { sai('Không đọc được sw.js'); }
const cache = (sw.match(/const CACHE = '([^']+)'/) || [])[1];
console.log('  CACHE = ' + cache);
const shellTxt = (sw.match(/const SHELL = \[([\s\S]*?)\]/) || [])[1];
if (shellTxt == null) sai('Không tìm thấy SHELL trong sw.js');
else {
  const shell = [...shellTxt.matchAll(/'([^']*)'/g)].map((m) => m[1]);
  const can = new Set(['/', '/index.html',
    ...[...moi.matchAll(/<link [^>]*href="([^"]+)"/g)].map((m) => m[1]),
    ...[...moi.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1])]);
  const thieu = [...can].filter((p) => !shell.includes(p));
  const thua = shell.filter((p) => !can.has(p));
  const lap = shell.filter((p, i) => shell.indexOf(p) !== i);
  const tuongDoi = shell.filter((p) => !p.startsWith('/'));
  const khongCo = shell.filter((p) => p !== '/' && !(() => { try { readFileSync(join(PUB, p)); return true; } catch { return false; } })());
  if (thieu.length) sai('SHELL thiếu: ' + thieu.join(', '));
  if (thua.length) sai('SHELL thừa (index.html không dùng): ' + thua.join(', '));
  if (lap.length) sai('SHELL lặp: ' + lap.join(', '));
  if (tuongDoi.length) sai('SHELL có đường dẫn tương đối: ' + tuongDoi.join(', '));
  if (khongCo.length) sai('SHELL có file không tồn tại trong public/: ' + khongCo.join(', '));
  if (!thieu.length && !thua.length && !lap.length && !tuongDoi.length && !khongCo.length) ok(`SHELL khớp index.html: ${shell.length} mục, file nào cũng có`);
}

// ---------- 5. Thư mục output public/ (chỉ thư mục này được deploy) ----------
tieuDe('5. Thư mục output public/');
const tatCa = readdirSync(PUB, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath ?? e.path, e.name).slice(PUB.length + 1));
const cam = tatCa.filter((f) => /\.md$/i.test(f) || /(^|\/)\.(dev\.vars|env)(\..*)?$/.test(f) || /(^|\/)\.wrangler\//.test(f));
if (cam.length) sai('public/ có file không được deploy (.md, khóa bí mật, .wrangler): ' + cam.join(', '));
else ok(`không có file .md, .dev.vars, .env hay .wrangler (${tatCa.length} file)`);
if (tatCa.includes('_worker.js')) ok('_worker.js nằm ở gốc public/');
else sai('thiếu public/_worker.js (phải nằm ở gốc thư mục output `gia-su-ielts/public`)');

console.log(loi ? `\nKẾT QUẢ: ${loi} lỗi` : CHI_CAU_TRUC ? '\nKẾT QUẢ: ĐẠT (bước 4–5)' : '\nKẾT QUẢ: KHỚP với bản gốc');
process.exit(loi ? 1 : 0);
