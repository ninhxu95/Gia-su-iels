// Chạy thử mã truy cập gia sư AI: nạp gia-su-ielts/public/_worker.js trong Node với KV giả, AI giả.
// Không gọi mạng, không cần khóa thật (SECRET, mật khẩu quản trị là chuỗi ngẫu nhiên tạo khi chạy).
// Chạy: node tools/thu-ma-truy-cap.mjs   (mất khoảng 15–20 giây vì worker cố ý chờ khi nhập sai)

import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomBytes } from 'node:crypto';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const worker = (await import(pathToFileURL(join(ROOT, 'gia-su-ielts/public/_worker.js')).href)).default;

// ---------- đồng hồ giả: tua thời gian bằng tua(ms) ----------
const thatNow = Date.now.bind(Date);
let lech = 0;
Date.now = () => thatNow() + lech;
const PHUT = 60 * 1000, GIO = 60 * PHUT, NGAY = 24 * GIO;
const tua = (ms) => { lech += ms; };

// ---------- KV giả (giống Workers KV: get/put/delete/list, metadata, expirationTtl) ----------
class KVGia {
  m = new Map(); ghi = 0; loiDoc = false; loiGhi = false;
  song(k) { const e = this.m.get(k); if (e && e.het && e.het <= Date.now()) { this.m.delete(k); return null; } return e || null; }
  async get(k, type) {
    if (this.loiDoc) throw new Error('KV: lỗi đọc');
    const e = this.song(k);
    if (!e) return null;
    return type === 'json' ? JSON.parse(e.v) : e.v;
  }
  async put(k, v, o = {}) {
    if (this.loiGhi) throw new Error('KV: hết lượt ghi trong ngày');
    this.ghi++;
    this.m.set(k, { v: String(v), md: o.metadata === undefined ? null : JSON.parse(JSON.stringify(o.metadata)), het: o.expirationTtl ? Date.now() + o.expirationTtl * 1000 : 0 });
  }
  async delete(k) { if (this.loiGhi) throw new Error('KV: hết lượt ghi trong ngày'); this.ghi++; this.m.delete(k); }
  async list({ prefix = '' } = {}) {
    if (this.loiDoc) throw new Error('KV: lỗi đọc');
    const keys = [...this.m.keys()].filter((k) => k.startsWith(prefix) && this.song(k)).map((name) => ({ name, metadata: this.m.get(name).md }));
    return { keys, list_complete: true };
  }
}

const kv = new KVGia();
let goiAI = 0;
const MAT_KHAU = 'thu-' + randomBytes(12).toString('hex');
const env = {
  AI: { run: async () => { goiAI++; return { response: '{"ok":true}' }; } },
  DEVICES: kv,
  SECRET: randomBytes(32).toString('hex'),
  ADMIN_PASSWORD: MAT_KHAU,
  ASSETS: { fetch: async () => new Response('<!doctype html><title>app</title>', { headers: { 'Content-Type': 'text/html' } }) },
};

// ---------- trình duyệt giả: giữ cookie, có IP riêng ----------
class May {
  constructor(ten, ip) { this.ten = ten; this.ip = ip; this.jar = {}; }
  async goi(method, path, { json, form, raw, headers = {}, envDung = env } = {}) {
    const h = new Headers({ 'CF-Connecting-IP': this.ip, ...headers });
    const ck = Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join('; ');
    if (ck) h.set('Cookie', ck);
    let body;
    if (json !== undefined) { h.set('Content-Type', 'application/json'); body = JSON.stringify(json); }
    if (form) { body = new URLSearchParams(form); }
    if (raw !== undefined) body = raw;
    const viec = [];
    const res = await worker.fetch(new Request('https://thu.gia-su.test' + path, { method, headers: h, body }), envDung, { waitUntil: (p) => viec.push(p) });
    await Promise.all(viec);
    const setCk = res.headers.getSetCookie();
    for (const c of setCk) {
      const [kv1] = c.split(';'); const i = kv1.indexOf('=');
      const k = kv1.slice(0, i), v = kv1.slice(i + 1);
      if (/Max-Age=0/.test(c)) delete this.jar[k]; else this.jar[k] = v;
    }
    const text = await res.text();
    let data = null; try { data = JSON.parse(text); } catch { /* HTML */ }
    return { status: res.status, headers: res.headers, setCk, text, data };
  }
  nhapMa(code, extra = {}) { return this.goi('POST', '/api/ma', { json: { code, ...extra } }); }
  hoiAI() { return this.goi('POST', '/api/ai', { json: { prompt: 'Sửa câu: I has a cat' } }); }
  trangThai() { return this.goi('GET', '/api/ai'); }
}

// ---------- kiểm tra ----------
let dat = 0, truot = 0, nhom = '';
const muc = (t) => { nhom = t; console.log('\n== ' + t); };
function ok(dk, ten, chiTiet) {
  if (dk) { dat++; console.log('  ✔ ' + ten); }
  else { truot++; console.log('  ✘ ' + ten + (chiTiet !== undefined ? '  → ' + JSON.stringify(chiTiet).slice(0, 300) : '')); }
}
const coDau = (s) => /[àáảãạăâđèéêìíòóôơùúưỳý]/i.test(String(s || ''));
const MA_RE = /^HMTU-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}(-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}){2}$/;

const quanTri = new May('quản trị', '10.0.0.1');
async function dangNhapQT(may, mk) { return may.goi('POST', '/api/quan-tri/dang-nhap', { form: { password: mk } }); }
async function qt(body) { return quanTri.goi('POST', '/api/quan-tri', { json: body }); }

// ===================================================================
muc('Phần còn lại của app vẫn mở, không cần mã');
{
  const m = new May('khách', '10.0.1.1');
  const r = await m.goi('GET', '/');
  ok(r.status === 200 && r.text.includes('app'), 'GET / trả trang app');
  const r2 = await m.goi('GET', '/gia_su_ielts/abc');
  ok(r2.status === 301 && r2.headers.get('Location').endsWith('/'), '/gia_su_ielts… vẫn chuyển 301 về /');
  const r3 = await m.goi('GET', '/data/tu-vung.js');
  ok(r3.status === 200, 'file tĩnh khác vẫn trả qua ASSETS');
}

muc('Không có mã');
{
  const m = new May('khách', '10.0.1.2');
  const r = await m.trangThai();
  ok(r.status === 200 && r.data.ready === true, 'GET /api/ai: ready true');
  ok(r.data.student && r.data.student.state === 'none' && Object.keys(r.data.student).length === 1, 'GET /api/ai: student = { state: "none" }', r.data);
  ok(JSON.stringify(Object.keys(r.data).sort()) === '["providers","ready","student"]', 'GET /api/ai chỉ có ready, providers, student');
  const truoc = goiAI;
  const p = await m.hoiAI();
  ok(p.status === 401 && p.data.state === 'none' && coDau(p.data.error), 'POST /api/ai: 401 kèm thông báo tiếng Việt', p.data);
  ok(goiAI === truoc, 'không gọi AI khi chưa có mã');
  const p2 = await m.goi('PUT', '/api/ai');
  ok(p2.status === 405, 'PUT /api/ai: 405');
  const p3 = await m.goi('GET', '/api/ma');
  ok(p3.status === 405, 'GET /api/ma: 405');
  const p4 = await m.goi('POST', '/api/ma', { raw: 'code=HMTU', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  ok(p4.status === 415, 'POST /api/ma không phải JSON: 415 (chặn gửi chéo trang)');
}

muc('Trang quản trị: đăng nhập');
{
  const m = new May('lạ', '10.0.2.1');
  const r = await m.goi('GET', '/quan-tri/');
  ok(r.status === 401 && r.text.includes('type="password"'), 'GET /quan-tri/ chưa đăng nhập: hiện ô mật khẩu');
  ok(r.headers.get('Cache-Control') === 'no-store', 'trang quản trị: Cache-Control no-store');
  ok(r.text.includes('<meta name="robots" content="noindex') && /noindex/.test(r.headers.get('X-Robots-Tag')), 'trang quản trị: có noindex (thẻ meta và X-Robots-Tag)');
  ok(r.headers.get('X-Frame-Options') === 'DENY', 'trang quản trị: X-Frame-Options DENY');
  const a = await m.goi('GET', '/api/quan-tri');
  ok(a.status === 401 && coDau(a.data.error), 'GET /api/quan-tri chưa đăng nhập: 401');
  const sai = await dangNhapQT(m, 'mat-khau-sai');
  ok(sai.status === 403 && sai.text.includes('Sai mật khẩu') && !m.jar.gs_admin, 'sai mật khẩu quản trị: 403, không có cookie');
  const dung = await dangNhapQT(quanTri, MAT_KHAU);
  const c = dung.setCk.find((x) => x.startsWith('gs_admin='));
  ok(dung.status === 303 && c && /HttpOnly/.test(c) && /Secure/.test(c) && /SameSite=Strict/.test(c), 'đúng mật khẩu: 303 và cookie gs_admin HttpOnly; Secure; SameSite=Strict', dung.setCk);
  const trang = await quanTri.goi('GET', '/quan-tri/');
  ok(trang.status === 200 && trang.text.includes('id="create"') && trang.headers.get('Cache-Control') === 'no-store', 'GET /quan-tri/ đã đăng nhập: trang quản trị, no-store');
  ok(!trang.text.includes(MAT_KHAU) && !trang.text.includes(env.SECRET), 'trang quản trị không chứa mật khẩu hay SECRET');
  const gia = new May('giả cookie', '10.0.2.2');
  gia.jar.gs_admin = quanTri.jar.gs_admin.slice(0, -1) + (quanTri.jar.gs_admin.endsWith('0') ? '1' : '0');
  const g = await gia.goi('GET', '/api/quan-tri');
  ok(g.status === 401, 'cookie quản trị bị sửa: 401');
  const k = await quanTri.goi('POST', '/api/quan-tri', { raw: 'action=tao', headers: { 'Content-Type': 'text/plain' } });
  ok(k.status === 400, 'POST /api/quan-tri không phải JSON: 400');
}

muc('Tạo mã');
let MA = [];
{
  const r = await qt({ action: 'tao', names: ['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Minh Châu', 'Phạm Dung'] });
  ok(r.status === 200 && r.data.created.length === 4, 'tạo 4 mã', r.data);
  MA = r.data.created.map((x) => x.code);
  ok(MA.every((c) => MA_RE.test(c)), 'mã có dạng HMTU-XXXX-XXXX-XXXX, đúng bảng 31 ký tự', MA);
  ok(new Set(MA).size === 4, 'các mã khác nhau');
  ok(MA.every((c) => kv.m.has('code:' + c.replace(/-/g, ''))), 'khóa KV lưu dạng chuẩn hóa code:HMTUXXXXXXXXXXXX');
  const l = await quanTri.goi('GET', '/api/quan-tri');
  ok(l.status === 200 && l.data.codes.length === 4 && l.data.maxDevices === 2, 'GET /api/quan-tri: danh sách 4 mã');
  const n = await qt({ action: 'tao', names: ['  ', ''] });
  ok(n.status === 400, 'tạo mã không có tên: 400');
}
const [MA1, MA2, MA3, MA4] = MA;
const go = (c) => c.slice(5).toLowerCase().replace(/-/g, ' '); // gõ thường, thiếu tiền tố, có dấu cách

muc('Mã đúng (thiết bị A)');
const A = new May('A', '10.1.0.1');
{
  const r = await A.nhapMa(go(MA1));
  ok(r.status === 200 && r.data.state === 'ok' && r.data.name === 'Nguyễn Văn An', 'nhập mã gõ thường, thiếu HMTU, có dấu cách: nhận', r.data);
  const c = r.setCk.find((x) => x.startsWith('gs_auth='));
  ok(c && /HttpOnly/.test(c) && /Secure/.test(c) && /SameSite=Strict/.test(c), 'cookie gs_auth HttpOnly; Secure; SameSite=Strict', r.setCk);
  ok(r.setCk.some((x) => x.startsWith('gs_dev=') && /HttpOnly/.test(x)), 'cookie gs_dev (mã thiết bị) HttpOnly');
  const s = await A.trangThai();
  ok(s.data.student.state === 'ok' && s.data.student.name === 'Nguyễn Văn An', 'GET /api/ai: đã kích hoạt, đúng tên', s.data);
  const chuoi = JSON.stringify(s.data);
  ok(!chuoi.includes(MA1.slice(5, 9)) && !chuoi.includes(A.jar.gs_dev), 'GET /api/ai không trả mã hay mã thiết bị');
  ok(!MA.slice(1).some((c) => chuoi.includes(c.slice(5, 9))) && !/Bình|Châu|Dung/.test(chuoi), 'GET /api/ai không có thông tin người khác');
  const truoc = goiAI;
  const p = await A.hoiAI();
  ok(p.status === 200 && p.data.text === '{"ok":true}' && goiAI === truoc + 1, 'POST /api/ai: 200, có gọi AI', p.data);
}

muc('Hạn mức KV: không ghi ở mỗi lần gọi AI');
{
  const g = kv.ghi;
  for (let i = 0; i < 5; i++) { tua(PHUT); await A.hoiAI(); await A.trangThai(); }
  ok(kv.ghi === g, '5 lần gọi AI + 5 lần GET trong 24 giờ: không ghi KV lần nào', { truoc: g, sau: kv.ghi });
  tua(25 * GIO);
  await A.hoiAI();
  ok(kv.ghi === g + 1, 'quá 24 giờ: ghi lại lần dùng gần nhất đúng 1 lần');
  await A.hoiAI(); await A.trangThai();
  ok(kv.ghi === g + 1, 'gọi tiếp ngay sau đó: không ghi thêm');
}

muc('Mã sai và chặn đoán sai nhiều lần');
{
  const X = new May('đoán mò', '10.9.9.9');
  const g = kv.ghi;
  const r = await X.nhapMa('HMTU-AAAA-BBBB-CCCC');
  ok(r.status === 403 && r.data.state === 'wrong' && coDau(r.data.error), 'mã sai: 403 kèm thông báo tiếng Việt', r.data);
  ok(kv.ghi === g + 1 && kv.m.has('fail:ma:10.9.9.9'), 'gõ sai: ghi 1 lần (bộ đếm)');
  const r2 = await X.nhapMa('xyz');
  ok(r2.status === 403, 'mã sai định dạng: 403');
  const B0 = new May('đúng', '10.1.0.50');
  const g2 = kv.ghi;
  await B0.nhapMa(MA4);
  ok(kv.ghi === g2 + 1 && !kv.m.has('fail:ma:10.1.0.50'), 'gõ đúng: chỉ ghi danh sách thiết bị, không ghi bộ đếm sai');
  for (let i = 0; i < 8; i++) await X.nhapMa('HMTU-AAAA-BBBB-CCC' + i);
  const g3 = kv.ghi;
  const r3 = await X.nhapMa('HMTU-AAAA-BBBB-DDDD');
  ok(r3.status === 429 && r3.data.state === 'blocked' && coDau(r3.data.error), 'sai 10 lần: lần 11 bị chặn 429', r3.data);
  const r4 = await X.nhapMa(MA2);
  ok(r4.status === 429 && !X.jar.gs_auth, 'đang bị chặn thì mã đúng cũng không nhận');
  ok(kv.ghi === g3, 'đang bị chặn: không ghi KV thêm');
  const Y = new May('IP khác', '10.9.9.10');
  const r5 = await Y.nhapMa(MA2);
  ok(r5.status === 200, 'IP khác vẫn nhập mã được');
  tua(16 * PHUT);
  const r6 = await X.nhapMa(MA3);
  ok(r6.status === 200, 'sau 15 phút: IP bị chặn được thử lại');
}

muc('Giới hạn 2 thiết bị');
const B = new May('B', '10.1.0.2'), C = new May('C', '10.1.0.3'), D = new May('D', '10.1.0.4');
{
  tua(5 * PHUT);
  const b = await B.nhapMa(MA1);
  ok(b.status === 200, 'thiết bị thứ 2 (B): nhận');
  tua(PHUT);
  const c = await C.nhapMa(MA1);
  ok(c.status === 403 && c.data.state === 'full' && c.data.canTakeover === true && coDau(c.data.error), 'thiết bị thứ 3 (C): 403 quá số thiết bị, được tự gỡ', c.data);
  ok(!C.jar.gs_auth, 'thiết bị thứ 3 không có cookie');
  const pc = await C.hoiAI();
  ok(pc.status === 401, 'thiết bị thứ 3 gọi AI: 401');
  const b2 = await B.nhapMa(MA1);
  ok(b2.status === 200, 'B nhập lại mã trên cùng máy: không tốn thêm lượt');
  tua(PHUT);
  const t = await C.nhapMa(MA1, { takeover: true });
  ok(t.status === 200, 'C tự gỡ thiết bị dùng lâu nhất: vào được');
  tua(4 * PHUT); // quá 3 phút ân hạn của A
  const pa = await A.hoiAI();
  ok(pa.status === 401 && pa.data.state === 'removed', 'A (dùng lâu nhất) bị gỡ: 401 removed', pa.data);
  ok((await B.hoiAI()).status === 200 && (await C.hoiAI()).status === 200, 'B và C vẫn dùng được');
  const d = await D.nhapMa(MA1, { takeover: true });
  ok(d.status === 403 && d.data.canTakeover === false && /\d+\/\d+/.test(d.data.nextReset), 'chưa đủ 7 ngày: không tự gỡ được nữa, báo ngày', d.data);
}

muc('Ân hạn 3 phút khi KV chưa kịp cập nhật');
{
  const E = new May('E', '10.1.0.5');
  const r = await E.nhapMa(MA3);
  ok(r.status === 200, 'E nhập mã');
  const luu = kv.m.get('dev:' + MA3.replace(/-/g, ''));
  kv.m.delete('dev:' + MA3.replace(/-/g, '')); // giả như KV chưa đọc được danh sách mới
  ok((await E.hoiAI()).status === 200, 'trong 3 phút đầu: vẫn dùng được');
  tua(4 * PHUT);
  const p = await E.hoiAI();
  ok(p.status === 401 && p.data.state === 'removed', 'quá 3 phút mà không có trong danh sách: 401');
  kv.m.set('dev:' + MA3.replace(/-/g, ''), luu);
}

muc('Thiết bị không dùng quá 14 ngày tự nhả lượt');
{
  tua(15 * NGAY);
  const F = new May('F', '10.1.0.6');
  const r = await F.nhapMa(MA1);
  ok(r.status === 200, 'sau 15 ngày B, C không dùng: máy mới vào được không cần tự gỡ', r.data);
}

muc('Cookie bị sửa');
{
  const B2 = new May('B2', '10.1.0.7');
  await B2.nhapMa(MA2);
  const [code, dev, iat, sig] = B2.jar.gs_auth.split('.');
  const thu = async (giaTri, ten) => {
    const m = new May('sửa', '10.1.0.8'); m.jar.gs_auth = giaTri;
    const p = await m.hoiAI();
    ok(p.status === 401 && p.data.state === 'none', ten, p.data);
  };
  await thu([MA1.replace(/-/g, ''), dev, iat, sig].join('.'), 'đổi mã trong cookie: 401');
  await thu([code, dev, String(+iat + 1), sig].join('.'), 'đổi thời điểm trong cookie: 401');
  await thu([code, dev, iat, sig.slice(0, -1) + (sig.endsWith('a') ? 'b' : 'a')].join('.'), 'đổi chữ ký: 401');
  await thu([code, dev, iat].join('.'), 'thiếu chữ ký: 401');
  await thu('rac', 'cookie rác: 401');
  ok((await B2.hoiAI()).status === 200, 'cookie gốc vẫn dùng được');
}

muc('Khóa và mở mã');
const G = new May('G', '10.1.0.9');
{
  await G.nhapMa(MA4);
  ok((await G.hoiAI()).status === 200, 'G dùng AI bình thường');
  const row = (await quanTri.goi('GET', '/api/quan-tri')).data.codes.find((x) => x.code === MA4);
  const k = await qt({ action: 'sua', code: MA4, name: row.name, locked: true, created: row.created });
  ok(k.status === 200 && k.data.row.locked === true, 'quản trị khóa mã');
  const p = await G.hoiAI();
  ok(p.status === 401 && p.data.state === 'locked' && coDau(p.data.error), 'mã bị khóa: POST /api/ai 401 locked', p.data);
  const s = await G.trangThai();
  ok(s.data.student.state === 'locked' && !s.data.student.name, 'GET /api/ai: state locked');
  const H = new May('H', '10.1.0.10');
  const g = kv.ghi;
  const h = await H.nhapMa(MA4);
  ok(h.status === 403 && h.data.state === 'locked', 'nhập mã đang khóa: 403 locked');
  ok(kv.ghi === g, 'nhập mã đang khóa: không tính là đoán sai, không ghi KV');
  await qt({ action: 'sua', code: MA4, name: 'Phạm Thị Dung', locked: false, created: row.created });
  const p2 = await G.hoiAI();
  ok(p2.status === 200, 'mở lại mã: dùng được');
  const s2 = await G.trangThai();
  ok(s2.data.student.name === 'Phạm Thị Dung', 'đổi tên học viên: trạng thái hiện tên mới');
}

muc('Quản trị viên dùng AI không cần mã');
{
  const p = await quanTri.hoiAI();
  ok(p.status === 200, 'POST /api/ai bằng phiên quản trị: 200');
  const s = await quanTri.trangThai();
  ok(s.data.student.state === 'ok' && s.data.student.admin === true, 'GET /api/ai: admin true');
}

muc('Sai mật khẩu quản trị nhiều lần');
{
  const Z = new May('dò mật khẩu', '10.8.8.8');
  for (let i = 0; i < 5; i++) await dangNhapQT(Z, 'sai-' + i);
  const r = await dangNhapQT(Z, MAT_KHAU);
  ok(r.status === 429 && !Z.jar.gs_admin && r.text.includes('quá nhiều lần'), 'sai 5 lần: lần 6 bị chặn 429 dù đúng mật khẩu');
  const W = new May('IP khác', '10.8.8.9');
  const r2 = await dangNhapQT(W, MAT_KHAU);
  ok(r2.status === 303 && W.jar.gs_admin, 'IP khác đăng nhập được');
}

muc('Gỡ thiết bị, xóa mã, bỏ mã trên máy');
{
  const g = await qt({ action: 'go-thiet-bi', code: MA4 });
  ok(g.status === 200 && !kv.m.has('dev:' + MA4.replace(/-/g, '')), 'quản trị gỡ thiết bị: xóa dev:<MÃ>');
  tua(4 * PHUT);
  const p = await G.hoiAI();
  ok(p.status === 401 && p.data.state === 'removed', 'thiết bị bị gỡ: 401 removed');
  await G.nhapMa(MA4);
  const t = await G.goi('POST', '/api/ma/thoat');
  ok(t.status === 200 && !G.jar.gs_auth, 'bỏ mã trên máy: xóa cookie gs_auth');
  const ds = JSON.parse(kv.m.get('dev:' + MA4.replace(/-/g, '')).v).list;
  ok(!ds.some((d) => d.id === G.jar.gs_dev), 'bỏ mã trên máy: nhả lượt thiết bị');
  ok((await G.hoiAI()).status === 401, 'sau khi bỏ mã: 401');
  const B3 = new May('B3', '10.1.0.11');
  await B3.nhapMa(MA2);
  const x = await qt({ action: 'xoa', code: MA2 });
  ok(x.status === 200 && !kv.m.has('code:' + MA2.replace(/-/g, '')) && !kv.m.has('dev:' + MA2.replace(/-/g, '')), 'xóa mã: xóa cả code: và dev:');
  const p2 = await B3.hoiAI();
  ok(p2.status === 401 && p2.data.state === 'revoked', 'mã đã xóa: 401 revoked');
}

muc('KV lỗi ghi (hết hạn mức)');
const K = new May('K', '10.1.0.12');
{
  await K.nhapMa(MA3);
  ok((await K.hoiAI()).status === 200, 'K dùng AI bình thường');
  kv.loiGhi = true;
  tua(2 * NGAY); // đến lúc cần ghi lại lần dùng gần nhất, nhưng ghi lỗi
  const p = await K.hoiAI();
  ok(p.status === 200, 'học viên có cookie hợp lệ, có trong danh sách: vẫn dùng được AI');
  const s = await K.trangThai();
  ok(s.data.student.state === 'ok', 'GET /api/ai vẫn báo đã kích hoạt');
  const M = new May('máy mới', '10.1.0.13');
  const n = await M.nhapMa(MA1);
  ok(n.status === 503 && n.data.state === 'error' && /hết lượt ghi/.test(n.data.error) && !M.jar.gs_auth, 'nhập mã trên máy mới: 503, báo rõ tiếng Việt, không có cookie', n.data);
  ok((await M.hoiAI()).status === 401, 'máy mới vẫn không dùng được AI');
  const w = await M.nhapMa('HMTU-AAAA-BBBB-CCCC');
  ok(w.status === 403, 'mã sai khi KV lỗi ghi: vẫn 403, không lỗi 500');
  const k2 = await K.nhapMa(MA3);
  ok(k2.status === 200, 'máy đã có trong danh sách nhập lại mã: vẫn được');
  const t = await qt({ action: 'tao', names: ['Người mới'] });
  ok(t.status === 503 && coDau(t.data.error), 'quản trị tạo mã khi KV lỗi ghi: 503 báo rõ');
  const z = await new May('khách', '10.1.0.14').hoiAI();
  ok(z.status === 401, 'người không có mã: vẫn 401');
  kv.loiGhi = false;
}

muc('KV lỗi đọc');
{
  kv.loiDoc = true;
  const p = await K.hoiAI();
  ok(p.status === 503 && p.data.state === 'error' && coDau(p.data.error), 'có cookie nhưng không đọc được danh sách: 503, không mở', p.data);
  const s = await K.trangThai();
  ok(s.status === 200 && s.data.student.state === 'error', 'GET /api/ai: state error');
  const z = await new May('khách', '10.1.0.15').hoiAI();
  ok(z.status === 401, 'người không có mã: 401');
  const n = await new May('máy mới', '10.1.0.16').nhapMa(MA3);
  ok(n.status === 503 && coDau(n.data.error), 'nhập mã khi KV lỗi đọc: 503 báo rõ');
  const l = await quanTri.goi('GET', '/api/quan-tri');
  ok(l.status === 503, 'trang quản trị đọc danh sách khi KV lỗi: 503');
  ok((await quanTri.hoiAI()).status === 200, 'quản trị viên vẫn dùng AI (không cần KV)');
  kv.loiDoc = false;
  ok((await K.hoiAI()).status === 200, 'KV hết lỗi: K dùng lại được');
}

muc('Thiếu cài đặt trên Cloudflare');
{
  const thieu = { ...env, SECRET: undefined };
  const m = new May('khách', '10.1.0.17');
  const p = await m.goi('POST', '/api/ai', { json: { prompt: 'x' }, envDung: thieu });
  ok(p.status === 503 && p.data.state === 'setup', 'thiếu SECRET: POST /api/ai 503, không mở cho mọi người');
  const s = await m.goi('GET', '/api/ai', { envDung: thieu });
  ok(s.status === 200 && s.data.student.state === 'setup', 'thiếu SECRET: GET /api/ai báo setup');
  const q = await m.goi('GET', '/quan-tri/', { envDung: { ...env, ADMIN_PASSWORD: undefined } });
  ok(q.status === 500 && q.text.includes('Chưa cài đặt'), 'thiếu ADMIN_PASSWORD: trang quản trị báo chưa cài đặt');
  const t = await m.goi('GET', '/', { envDung: { ...env, SECRET: undefined, DEVICES: undefined } });
  ok(t.status === 200, 'thiếu cài đặt: app vẫn mở bình thường');
}

muc('Phân bố ký tự của mã');
{
  const r = await qt({ action: 'tao', names: Array.from({ length: 200 }, (_, i) => 'Thử ' + i) });
  const dem = {};
  for (const c of r.data.created) for (const ch of c.code.slice(5).replace(/-/g, '')) dem[ch] = (dem[ch] || 0) + 1;
  const kyTu = Object.keys(dem);
  ok(kyTu.length === 31 && kyTu.every((ch) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'.includes(ch)), '2.400 ký tự: đủ 31 ký tự, không có 0, O, 1, I, L');
  const tb = 2400 / 31, lech = Math.max(...Object.values(dem).map((v) => Math.abs(v - tb) / tb));
  ok(lech < 0.45, `mỗi ký tự xuất hiện gần đều (lệch lớn nhất ${(lech * 100).toFixed(0)}%)`);
}

console.log(`\n${truot ? '✘ CHƯA ĐẠT' : '✔ ĐẠT'}: ${dat} đạt, ${truot} trượt`);
process.exit(truot ? 1 : 0);
