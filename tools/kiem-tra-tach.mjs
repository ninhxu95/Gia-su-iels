// Kiểm tra cấu trúc app: tên khai báo trùng giữa các script, SHELL trong sw.js, thư mục public/.
// Chạy: node tools/kiem-tra-tach.mjs --cau-truc   (có hay không có --cau-truc đều như nhau)

import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PUB = resolve(dirname(fileURLToPath(import.meta.url)), '../gia-su-ielts/public');

let loi = 0;
const ok = (m) => console.log('  ✔ ' + m);
const sai = (m) => { loi++; console.log('  ✘ ' + m); };
const tieuDe = (m) => console.log('\n== ' + m);

const moi = readFileSync(join(PUB, 'index.html'), 'utf8');

// ---------- 1. Mỗi hằng/hàm cấp ngoài cùng chỉ khai báo ở một nơi (các script chung một phạm vi toàn cục) ----------
tieuDe('1. Tên khai báo trùng');
// Mọi tên ở cấp ngoài cùng, kể cả B trong `const A = …, B = …`: đặt `let <mọi chữ trong file>` lên đầu rồi biên dịch
// (không chạy); máy báo lần lượt từng tên file đã khai báo.
const hopLe = (t) => { try { new vm.Script(`let ${t}`); return true; } catch { return false; } };
function tenNgoaiCung(text) {
  const thu = new Set([...new Set(text.match(/[A-Za-z_$][\w$]*/g))].filter(hopLe)), ten = [];
  for (;;) {
    try { new vm.Script(`let ${[...thu]};\n${text}`); return ten; }
    catch (e) {
      const t = (e.message.match(/^Identifier '(.+)' has already been declared/) || [])[1];
      if (!thu.delete(t)) throw e;
      ten.push(t);
    }
  }
}
const khaiBao = new Map();
for (const [, f] of moi.matchAll(/<script src="([^"]+)"/g)) {
  let text;
  try { text = readFileSync(join(PUB, f), 'utf8'); } catch { sai(`Không đọc được ${f}`); continue; }
  const dauDong = [...text.matchAll(/^(?:const|let|var|function|async function|class)\s+([\w$]+)/gm)].map((m) => m[1]);
  let ngoaiCung;
  try { ngoaiCung = tenNgoaiCung(text); } catch (e) { sai(`${f} lỗi cú pháp: ${e.message}`); continue; }
  for (const ten of [...dauDong, ...ngoaiCung.filter((t) => !dauDong.includes(t))]) khaiBao.set(ten, [...(khaiBao.get(ten) || []), f]);
}
const trung = [...khaiBao].filter(([, fs]) => fs.length > 1);
if (trung.length) trung.forEach(([t, fs]) => sai(`${t} khai báo ${fs.length} lần: ${fs.join(', ')}`));
else ok(`${khaiBao.size} tên khai báo ở cấp ngoài cùng, không trùng`);

// ---------- 2. SHELL trong sw.js ----------
tieuDe('2. SHELL trong sw.js');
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

// ---------- 3. Thư mục output public/ (chỉ thư mục này được deploy) ----------
tieuDe('3. Thư mục output public/');
const tatCa = readdirSync(PUB, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath ?? e.path, e.name).slice(PUB.length + 1));
const cam = tatCa.filter((f) => /\.md$/i.test(f) || /(^|\/)\.(dev\.vars|env)(\..*)?$/.test(f) || /(^|\/)\.wrangler\//.test(f));
if (cam.length) sai('public/ có file không được deploy (.md, khóa bí mật, .wrangler): ' + cam.join(', '));
else ok(`không có file .md, .dev.vars, .env hay .wrangler (${tatCa.length} file)`);
if (tatCa.includes('_worker.js')) ok('_worker.js nằm ở gốc public/');
else sai('thiếu public/_worker.js (phải nằm ở gốc thư mục output `gia-su-ielts/public`)');

console.log(loi ? `\nKẾT QUẢ: ${loi} lỗi` : '\nKẾT QUẢ: ĐẠT');
process.exit(loi ? 1 : 0);
