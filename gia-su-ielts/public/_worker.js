// Cloudflare Pages — _worker.js (phải nằm ở gốc thư mục output gia-su-ielts/public)
// /api/ai  : gia sư AI. GET -> { ready, providers, student } ; POST { prompt } -> { text } (cần mã truy cập)
// /api/ma  : học viên nhập mã (POST { code, takeover? }) ; /api/ma/thoat : bỏ mã trên máy này.
// /quan-tri/ và /api/quan-tri… : trang quản trị mã (mật khẩu ADMIN_PASSWORD).
// /gia_su_ielts…: địa chỉ cũ, chuyển 301 về /.
// Các đường dẫn khác: trả file tĩnh (index.html, sw.js, ...), ai cũng dùng được, không cần mã.
//
// Gọi Cloudflare Workers AI trước (binding tên AI). Nếu lỗi hoặc hết lượt,
// tự chuyển sang Groq (secret GROQ_API_KEY).
// Mã truy cập: KV DEVICES, secret SECRET và ADMIN_PASSWORD. Xem huong-dan/ma-truy-cap.md.

const MAX_PROMPT = 8000;
const MAX_TOKENS = 1500;
const TIMEOUT_MS = 20000; // mỗi nguồn; hai nguồn cộng lại phải dưới 45 giây mà ai() ở js/loi.js chờ
const SYSTEM = 'You are a friendly English tutor for Vietnamese learners. Reply with ONE valid JSON object only, no markdown, no extra text.';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const messages = (prompt) => [{ role: 'system', content: SYSTEM }, { role: 'user', content: prompt }];

const PROVIDERS = [
  {
    name: 'Cloudflare AI',
    model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    ready: (env) => Boolean(env.AI),
    async run(env, prompt) {
      // env.AI.run có thể treo lâu: hẹn giờ để còn chuyển sang Groq.
      let hen;
      const quaGio = new Promise((_, reject) => { hen = setTimeout(() => reject(new DOMException('quá thời gian chờ', 'TimeoutError')), TIMEOUT_MS); });
      const out = await Promise.race([
        env.AI.run(this.model, { messages: messages(prompt), max_tokens: MAX_TOKENS, temperature: 0.4 }),
        quaGio,
      ]).finally(() => clearTimeout(hen));
      const r = out?.response;
      return typeof r === 'string' ? r : r ? JSON.stringify(r) : '';
    },
  },
  {
    name: 'Groq',
    model: 'openai/gpt-oss-120b',
    ready: (env) => Boolean(env.GROQ_API_KEY),
    async run(env, prompt) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.GROQ_API_KEY}` },
        body: JSON.stringify({
          model: this.model,
          messages: messages(prompt),
          response_format: { type: 'json_object' },
          max_completion_tokens: MAX_TOKENS * 2,
          temperature: 0.4,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(res.status === 429 ? 'hết lượt hoặc gọi quá nhanh' : data?.error?.message || `lỗi ${res.status}`);
      return data.choices?.[0]?.message?.content || '';
    },
  },
];

const available = (env) => PROVIDERS.filter((p) => p.ready(env));

// student: trạng thái mã của CHÍNH người đang hỏi (xem publicMe), không bao giờ có mã hay thông tin người khác.
function status(env, student) {
  const list = available(env);
  return json({ ready: list.length > 0, providers: list.map(({ name, model }) => ({ name, model })), student });
}

async function ask(request, env) {
  const list = available(env);
  if (!list.length) return json({ error: 'Máy chủ chưa có Cloudflare AI (binding AI) hoặc GROQ_API_KEY' }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Dữ liệu gửi lên không hợp lệ' }, 400);
  }

  const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) return json({ error: 'Thiếu nội dung prompt' }, 400);
  if (prompt.length > MAX_PROMPT) return json({ error: `Nội dung quá dài (tối đa ${MAX_PROMPT} ký tự)` }, 413);

  const errors = [];
  for (const p of list) {
    try {
      const text = (await p.run(env, prompt)).trim();
      if (text) return json({ text });
      errors.push(`${p.name}: không trả nội dung`);
    } catch (e) {
      errors.push(`${p.name}: ${e?.name === 'TimeoutError' ? 'quá thời gian chờ' : e?.message || 'lỗi không rõ'}`);
    }
  }
  return json({ error: 'Gia sư AI tạm thời chưa trả lời được — ' + errors.join('; ') }, 502);
}

/* =====================================================================
   MÃ TRUY CẬP GIA SƯ AI (chép từ hệ thống luyện đề, chỉnh cho app này)
   KHÔNG sửa logic phần này khi chưa được hỏi. Chi tiết: huong-dan/ma-truy-cap.md.

   Dữ liệu trong KV (binding DEVICES), khóa mã luôn ở dạng đã chuẩn hóa (HMTU + 12 ký tự, không gạch):
   "code:<MÃ>"        → { name, locked, created }        (metadata giống vậy, để trang quản trị đọc nhanh)
   "dev:<MÃ>"         → { list: [{ id, t }], reset }     (metadata { n }: số thiết bị)
                         t = lần dùng gần nhất, chỉ ghi lại khi đã cách hơn 24 giờ
                         reset = lần học viên tự gỡ thiết bị gần nhất
   "fail:<loại>:<IP>" → số lần nhập sai, tự xóa sau FAIL_WINDOW giây (loại: ma = mã học viên, qt = mật khẩu quản trị)
   ===================================================================== */
const MAX_DEVICES = 2;
const DEVICE_IDLE_DAYS = 14;   // thiết bị không dùng quá số ngày này thì tự nhả lượt cho máy mới
const SELF_RESET_DAYS = 7;     // học viên tự gỡ thiết bị dùng lâu nhất được 1 lần trong số ngày này
const LOGIN_GRACE = 3 * 60 * 1000; // KV cần ~60 giây mới đọc lại được dữ liệu vừa ghi: 3 phút đầu sau khi nhập mã vẫn cho dùng
const DAY = 24 * 60 * 60 * 1000;
const YEAR = 60 * 60 * 24 * 365;
const ADMIN_AGE = 60 * 60 * 24 * 30;
const CODE_PREFIX = 'HMTU';
const CODE_LEN = 12;           // số ký tự ngẫu nhiên sau tiền tố
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 31 ký tự, bỏ 0/O, 1/I/L cho khỏi nhầm
const CODE_RE = new RegExp(`^${CODE_PREFIX}[${ABC}]{${CODE_LEN}}$`);
const LIMIT = { ma: 10, qt: 5 }; // số lần sai tối đa mỗi IP trong FAIL_WINDOW (tương đối, vì KV chậm ~60 giây)
const FAIL_WINDOW = 15 * 60;   // giây
const MAX_NEW = 200;           // số mã tạo tối đa mỗi lần
const DEV_RE = /^[0-9a-f]{32}$/;

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function sign(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}
// So sánh trong thời gian không đổi, không lộ chữ ký qua thời gian trả lời
const same = (a, b) => {
  a = String(a || ''); b = String(b || '');
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
};
function readCookies(request) {
  const out = {};
  for (const part of (request.headers.get('Cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}
const cookie = (name, value, age) => `${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SAFE = { 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isJson = (request) => (request.headers.get('Content-Type') || '').includes('application/json');
const ipOf = (request) => request.headers.get('CF-Connecting-IP') || 'khong-ro';
// Ngày theo giờ Việt Nam, dạng 30/11
const vnDate = (ts) => { const d = new Date(ts + 7 * 60 * 60 * 1000); return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`; };

function send(data, status = 200, cookies = []) {
  const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SAFE });
  for (const c of cookies) headers.append('Set-Cookie', c);
  return new Response(JSON.stringify(data), { status, headers });
}
function redirect(to, cookies = []) {
  const headers = new Headers({ Location: to, 'Cache-Control': 'no-store' });
  for (const c of cookies) headers.append('Set-Cookie', c);
  return new Response(null, { status: 303, headers });
}

/* ----- Mã: tạo, chuẩn hóa, hiển thị ----- */
// Bỏ các byte ≥ 248 (= 8 × 31) để mọi ký tự có xác suất bằng nhau, không lệch phân bố
function randomCode() {
  const lim = 256 - (256 % ABC.length);
  const buf = new Uint8Array(32);
  let out = '';
  while (out.length < CODE_LEN) {
    crypto.getRandomValues(buf);
    for (const b of buf) if (b < lim && out.length < CODE_LEN) out += ABC[b % ABC.length];
  }
  return CODE_PREFIX + out;
}
// Chữ hoa, bỏ gạch và dấu cách; gõ thiếu tiền tố (đúng 12 ký tự) thì tự thêm HMTU
function normCode(s) {
  const t = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return t.length === CODE_LEN ? CODE_PREFIX + t : t;
}
const showCode = (c) => [c.slice(0, 4), c.slice(4, 8), c.slice(8, 12), c.slice(12)].join('-');

/* ----- Đọc, ghi KV ----- */
const readCode = (env, code) => env.DEVICES.get('code:' + code, 'json');
const putCode = (env, code, rec) => env.DEVICES.put('code:' + code, JSON.stringify(rec), { metadata: rec });
async function devicesOf(env, code) {
  const raw = await env.DEVICES.get('dev:' + code, 'json');
  if (raw && Array.isArray(raw.list)) {
    return { list: raw.list.filter((d) => d && typeof d.id === 'string').map((d) => ({ id: d.id, t: +d.t || 0 })), reset: +raw.reset || 0 };
  }
  return { list: [], reset: 0 };
}
const saveDevices = (env, code, rec) => env.DEVICES.put('dev:' + code, JSON.stringify({ list: rec.list, reset: rec.reset || 0 }), { metadata: { n: rec.list.length } });
// Đếm lần sai: chỉ ghi khi sai. Đọc lỗi thì coi như 0 (vẫn còn bước chờ và mã đủ dài), ghi lỗi thì bỏ qua
async function failCount(env, kind, ip) {
  try { return +(await env.DEVICES.get(`fail:${kind}:${ip}`)) || 0; } catch { return 0; }
}
async function addFail(env, kind, ip, n) {
  try { await env.DEVICES.put(`fail:${kind}:${ip}`, String(n + 1), { expirationTtl: FAIL_WINDOW }); } catch { /* hết lượt ghi: bỏ qua */ }
}

/* ----- Học viên ----- */
// Cookie gs_auth = MÃ.THIẾT-BỊ.THỜI-ĐIỂM-NHẬP-MÃ.HMAC-SHA256(SECRET, "MÃ.THIẾT-BỊ.THỜI-ĐIỂM")
async function authCookie(env, code, dev, iat) {
  return cookie('gs_auth', `${code}.${dev}.${iat}.${await sign(env.SECRET, `${code}.${dev}.${iat}`)}`, YEAR);
}
// Chỉ ĐỌC KV (2 lần). Ghi lại lần dùng gần nhất tối đa 1 lần mỗi 24 giờ, chạy nền, ghi lỗi thì bỏ qua.
async function studentOf(env, ck, waitUntil) {
  const parts = (ck.gs_auth || '').split('.');
  if (parts.length !== 4) return { state: 'none' };
  const [code, dev, iatS, sig] = parts;
  if (!CODE_RE.test(code) || !DEV_RE.test(dev) || !/^\d{1,15}$/.test(iatS)) return { state: 'none' };
  if (!same(sig, await sign(env.SECRET, `${code}.${dev}.${iatS}`))) return { state: 'none' };
  let rec, devs;
  try { [rec, devs] = await Promise.all([readCode(env, code), devicesOf(env, code)]); } catch { return { state: 'error' }; }
  if (!rec) return { state: 'revoked' };
  if (rec.locked) return { state: 'locked' };
  const now = Date.now();
  const d = devs.list.find((x) => x.id === dev);
  if (!d) {
    const iat = +iatS;
    return iat <= now && now - iat < LOGIN_GRACE ? { state: 'ok', code, dev, name: rec.name } : { state: 'removed' };
  }
  if (now - d.t > DAY) {
    d.t = now;
    waitUntil(saveDevices(env, code, devs).catch(() => {}));
  }
  return { state: 'ok', code, dev, name: rec.name };
}
const adminToken = (env) => sign(env.SECRET, 'admin:' + env.ADMIN_PASSWORD);
const isAdmin = async (env, ck) => !!env.ADMIN_PASSWORD && !!ck.gs_admin && same(ck.gs_admin, await adminToken(env));
const ready = (env) => Boolean(env.SECRET && env.DEVICES);

// Người đang hỏi là ai: quản trị viên (dùng AI không cần mã), học viên có mã, hay chưa có quyền
async function whoAmI(request, env, waitUntil) {
  if (!ready(env)) return { state: 'setup' };
  const ck = readCookies(request);
  if (await isAdmin(env, ck)) return { state: 'ok', admin: true, name: 'Quản trị viên' };
  return studentOf(env, ck, waitUntil);
}
// Chỉ trả trạng thái và tên của chính người hỏi, không trả mã, mã thiết bị hay gì khác
const publicMe = (me) => (me.state === 'ok' ? { state: 'ok', name: me.name || '', admin: !!me.admin } : { state: me.state });

const DENY = {
  none: 'Gia sư AI cần mã truy cập. Vào Cài đặt → Gia sư AI để nhập mã.',
  revoked: 'Mã trên máy này không còn hiệu lực. Liên hệ người quản lý để được cấp mã mới.',
  locked: 'Mã của bạn đang bị khóa. Liên hệ người quản lý để mở lại.',
  removed: 'Thiết bị này đã được gỡ khỏi mã. Nhập lại mã để dùng tiếp.',
  error: 'Chưa kiểm tra được mã truy cập (máy chủ lưu trữ đang lỗi). Thử lại sau ít phút.',
  setup: 'Máy chủ chưa cài đặt xong mã truy cập (thiếu SECRET hoặc KV DEVICES).',
};
const deny = (state) => send({ error: DENY[state] || DENY.none, state }, state === 'error' || state === 'setup' ? 503 : 401);

async function enterCode(request, env) {
  if (!ready(env)) return send({ error: DENY.setup, state: 'setup' }, 503);
  if (!isJson(request)) return send({ error: 'Yêu cầu không hợp lệ' }, 415);
  let body;
  try { body = await request.json(); } catch { return send({ error: 'Dữ liệu gửi lên không hợp lệ' }, 400); }

  const ip = ipOf(request);
  const fails = await failCount(env, 'ma', ip);
  if (fails >= LIMIT.ma) {
    return send({ error: `Bạn đã nhập sai quá nhiều lần. Đợi khoảng ${FAIL_WINDOW / 60} phút rồi thử lại.`, state: 'blocked' }, 429);
  }
  const code = normCode(body?.code);
  let rec = null;
  if (CODE_RE.test(code)) {
    try { rec = await readCode(env, code); } catch { return send({ error: 'Chưa kiểm tra được mã lúc này (máy chủ lưu trữ đang lỗi). Thử lại sau ít phút.', state: 'error' }, 503); }
  }
  if (!rec) {
    await addFail(env, 'ma', ip, fails);
    await sleep(400);
    return send({ error: 'Mã không đúng. Kiểm tra lại từng ký tự (mã có dạng HMTU-XXXX-XXXX-XXXX).', state: 'wrong' }, 403);
  }
  if (rec.locked) return send({ error: DENY.locked, state: 'locked' }, 403);

  // Mỗi trình duyệt có một mã thiết bị riêng, giữ lại khi nhập lại mã để không tốn thêm lượt
  const ck = readCookies(request);
  const dev = DEV_RE.test(ck.gs_dev || '') ? ck.gs_dev : hex(crypto.getRandomValues(new Uint8Array(16)));
  let devs;
  try { devs = await devicesOf(env, code); } catch { return send({ error: 'Chưa kiểm tra được mã lúc này (máy chủ lưu trữ đang lỗi). Thử lại sau ít phút.', state: 'error' }, 503); }
  const now = Date.now();
  const mine = devs.list.find((d) => d.id === dev);
  if (mine) mine.t = now;
  else {
    devs.list = devs.list.filter((d) => now - d.t < DEVICE_IDLE_DAYS * DAY);
    if (devs.list.length >= MAX_DEVICES) {
      const nextReset = (devs.reset || 0) + SELF_RESET_DAYS * DAY;
      const can = nextReset <= now;
      if (body.takeover !== true || !can) {
        return send({
          state: 'full', canTakeover: can, nextReset: can ? '' : vnDate(nextReset),
          error: `Mã này đã dùng trên ${MAX_DEVICES} thiết bị. ` + (can
            ? `Bạn có thể gỡ thiết bị dùng lâu nhất để dùng máy này (mỗi ${SELF_RESET_DAYS} ngày tự gỡ được 1 lần).`
            : `Mã đã tự gỡ thiết bị gần đây, có thể tự gỡ lại từ ngày ${vnDate(nextReset)}. Cần ngay thì liên hệ người quản lý.`)
            + ` Thiết bị không dùng quá ${DEVICE_IDLE_DAYS} ngày sẽ tự được gỡ.`,
        }, 403);
      }
      devs.list.sort((a, b) => a.t - b.t);
      devs.list = devs.list.slice(devs.list.length - MAX_DEVICES + 1);
      devs.reset = now;
    }
    devs.list.push({ id: dev, t: now });
  }
  try { await saveDevices(env, code, devs); } catch {
    // Máy đã có trong danh sách thì vẫn cho dùng; máy mới thì không mở khi chưa lưu được
    if (!mine) return send({ error: 'Máy chủ chưa lưu được thiết bị mới (có thể đã hết lượt ghi dữ liệu trong ngày). Thử lại sau ít giờ hoặc ngày mai.', state: 'error' }, 503);
  }
  return send({ ok: true, state: 'ok', name: rec.name }, 200, [cookie('gs_dev', dev, YEAR), await authCookie(env, code, dev, now)]);
}

// Bỏ mã trên máy này: xóa cookie và nhả lượt thiết bị (nếu ghi được)
async function leave(request, env) {
  if (ready(env)) {
    const me = await studentOf(env, readCookies(request), () => {});
    if (me.state === 'ok') {
      try {
        const devs = await devicesOf(env, me.code);
        if (devs.list.some((d) => d.id === me.dev)) {
          devs.list = devs.list.filter((d) => d.id !== me.dev);
          await saveDevices(env, me.code, devs);
        }
      } catch { /* KV lỗi: vẫn xóa cookie */ }
    }
  }
  return send({ ok: true, state: 'none' }, 200, [cookie('gs_auth', '', 0)]);
}

/* ----- Quản trị ----- */
async function listKeys(env, prefix) {
  const out = [];
  let cursor;
  do {
    const page = await env.DEVICES.list({ prefix, cursor });
    out.push(...page.keys);
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return out;
}
const row = (code, rec, devices) => ({ code: showCode(code), name: rec.name || '', locked: !!rec.locked, created: +rec.created || 0, devices });
async function listCodes(env) {
  const [codes, devs] = await Promise.all([listKeys(env, 'code:'), listKeys(env, 'dev:')]);
  const n = Object.fromEntries(devs.map((k) => [k.name.slice(4), (k.metadata && k.metadata.n) || 0]));
  return codes.map((k) => row(k.name.slice(5), k.metadata || {}, n[k.name.slice(5)] || 0)).sort((a, b) => b.created - a.created);
}
const cleanName = (v) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 100);

async function adminApi(request, env) {
  if (request.method === 'GET') {
    try { return send({ codes: await listCodes(env), maxDevices: MAX_DEVICES }); } catch { return send({ error: 'Không đọc được dữ liệu từ KV. Thử lại sau ít phút.' }, 503); }
  }
  if (request.method !== 'POST' || !isJson(request)) return send({ error: 'Yêu cầu không hợp lệ' }, 400);
  let b;
  try { b = await request.json(); } catch { return send({ error: 'Dữ liệu gửi lên không hợp lệ' }, 400); }
  try {
    if (b.action === 'tao') {
      const names = (Array.isArray(b.names) ? b.names : []).map(cleanName).filter(Boolean);
      if (!names.length) return send({ error: 'Chưa có tên nào để tạo mã.' }, 400);
      if (names.length > MAX_NEW) return send({ error: `Mỗi lần tạo tối đa ${MAX_NEW} mã.` }, 400);
      const created = [];
      for (const name of names) {
        let code;
        do { code = randomCode(); } while ((await env.DEVICES.get('code:' + code)) !== null);
        const rec = { name, locked: false, created: Date.now() };
        await putCode(env, code, rec);
        created.push(row(code, rec, 0));
      }
      return send({ ok: true, created });
    }
    const code = normCode(b.code);
    if (!CODE_RE.test(code)) return send({ error: 'Mã không hợp lệ' }, 400);
    // Trang quản trị gửi đủ bản ghi, máy chủ không cần đọc lại (tránh đọc phải bản cũ vì KV chậm ~60 giây)
    if (b.action === 'sua') {
      const rec = { name: cleanName(b.name), locked: !!b.locked, created: +b.created || Date.now() };
      await putCode(env, code, rec);
      return send({ ok: true, row: row(code, rec, null) });
    }
    if (b.action === 'go-thiet-bi') {
      await env.DEVICES.delete('dev:' + code);
      return send({ ok: true });
    }
    if (b.action === 'xoa') {
      await Promise.all([env.DEVICES.delete('code:' + code), env.DEVICES.delete('dev:' + code)]);
      return send({ ok: true });
    }
  } catch {
    return send({ error: 'Không lưu được vào KV (có thể đã hết lượt ghi trong ngày). Thử lại sau.' }, 503);
  }
  return send({ error: 'Thao tác không hợp lệ' }, 400);
}

function page(title, body, status = 200, cookies = []) {
  const headers = new Headers({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', ...SAFE });
  for (const c of cookies) headers.append('Set-Cookie', c);
  const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>${esc(title)}</title><link rel="icon" href="/icon.svg"><style>${ADMIN_CSS}</style></head><body>${body}</body></html>`;
  return new Response(html, { status, headers });
}
const adminLogin = (msg, status) => page('Quản trị · Gia sư IELTS', `<main class="login"><form class="card" method="POST" action="/api/quan-tri/dang-nhap">
<small class="kick">Gia sư IELTS · Quản trị</small><h1>Mã truy cập gia sư AI</h1><p class="muted">Nhập mật khẩu quản trị.</p>
<input type="password" name="password" autocomplete="current-password" required autofocus aria-label="Mật khẩu quản trị">
<button class="btn pri" type="submit">Đăng nhập</button>${msg ? `<div class="err">${esc(msg)}</div>` : ''}
<p class="small"><a href="/">← Về app</a></p></form></main>`, status);

async function admin(request, env, path) {
  if (!ready(env) || !env.ADMIN_PASSWORD) {
    return page('Chưa cài đặt xong', '<main class="login"><div class="card"><h1>Chưa cài đặt xong</h1><p>Thiếu SECRET, ADMIN_PASSWORD hoặc KV DEVICES trên Cloudflare.</p></div></main>', 500);
  }
  if (path === '/api/quan-tri/dang-nhap') {
    if (request.method !== 'POST') return redirect('/quan-tri/');
    const ip = ipOf(request);
    const fails = await failCount(env, 'qt', ip);
    if (fails >= LIMIT.qt) return adminLogin(`Sai mật khẩu quá nhiều lần. Đợi khoảng ${FAIL_WINDOW / 60} phút rồi thử lại.`, 429);
    let pw = '';
    try { pw = String((await request.formData()).get('password') || ''); } catch { /* không đọc được: coi như sai */ }
    if (!same(pw, env.ADMIN_PASSWORD)) {
      await addFail(env, 'qt', ip, fails);
      await sleep(1000);
      return adminLogin('Sai mật khẩu.', 403);
    }
    return redirect('/quan-tri/', [cookie('gs_admin', await adminToken(env), ADMIN_AGE)]);
  }
  if (path === '/api/quan-tri/thoat') return redirect('/quan-tri/', [cookie('gs_admin', '', 0)]);
  const ok = await isAdmin(env, readCookies(request));
  if (path === '/api/quan-tri') return ok ? adminApi(request, env) : send({ error: 'Phiên quản trị đã hết, hãy đăng nhập lại.' }, 401);
  if (!ok) return adminLogin('', 401);
  return page('Quản trị · Gia sư IELTS', ADMIN_BODY);
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const waitUntil = (p) => (ctx && ctx.waitUntil ? ctx.waitUntil(p) : p);
    // Địa chỉ cũ (trước khi tách file, app nằm ở /gia_su_ielts/): chuyển hẳn về trang chính.
    if (pathname.startsWith('/gia_su_ielts')) return Response.redirect(new URL('/', request.url).href, 301);
    if (pathname === '/api/ai') {
      if (request.method === 'GET') return status(env, publicMe(await whoAmI(request, env, waitUntil)));
      if (request.method === 'POST') {
        // Chỉ khóa POST: không có mã hợp lệ (hoặc phiên quản trị) thì không gọi AI
        const me = await whoAmI(request, env, waitUntil);
        if (me.state !== 'ok') return deny(me.state);
        return ask(request, env);
      }
      return json({ error: 'Phương thức không được hỗ trợ' }, 405);
    }
    if (pathname === '/api/ma' || pathname === '/api/ma/thoat') {
      if (request.method !== 'POST') return send({ error: 'Phương thức không được hỗ trợ' }, 405);
      return pathname === '/api/ma' ? enterCode(request, env) : leave(request, env);
    }
    if (/^\/(api\/)?quan-tri(\/|$)/.test(pathname)) return admin(request, env, pathname);
    return env.ASSETS.fetch(request);
  },
};

/* ===== Trang quản trị /quan-tri/ (giao diện, chạy trong trình duyệt của quản trị viên) =====
   Viết bằng String.raw và không dùng ${…} hay dấu ` trong phần script, để chuỗi giữ nguyên. */
const ADMIN_CSS = String.raw`
:root{--p:#E05A6D;--pd:#B83250;--bg:#FFF7F5;--card:#fff;--pink:#FDE4E7;--tx:#2D2327;--tx2:#7A6A70;--ok:#23864B;--okbg:#E2F4E8;--bad:#C93A4E;--badbg:#FDE4E7;--line:#F2DDE0;--a:#F4B860}
*{box-sizing:border-box}
body{margin:0;font-family:"Times New Roman",Times,serif;font-size:17px;line-height:1.5;color:var(--tx);background:var(--bg)}
a{color:var(--pd)}
button,input,textarea{font:inherit;color:inherit}
h1{font-size:26px;line-height:1.15;margin:4px 0 6px}
h2{font-size:21px;margin:0 0 4px}
.muted{color:var(--tx2)}.small{font-size:14.5px}
.kick{display:inline-block;font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--pd);background:var(--pink);padding:3px 10px;border-radius:999px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px 22px;box-shadow:0 8px 24px rgba(184,50,80,.08)}
.login{min-height:100vh;display:grid;place-items:center;padding:20px 16px}
.login .card{width:min(420px,100%)}
input[type=password],input[type=text],input[type=search],textarea{width:100%;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;font-size:17px;background:#fff;outline:0}
input:focus,textarea:focus{border-color:var(--p);box-shadow:0 0 0 3px var(--pink)}
textarea{min-height:110px;resize:vertical}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--line);background:#fff;border-radius:12px;padding:9px 15px;font-weight:700;cursor:pointer;white-space:nowrap}
.btn.pri{background:var(--pd);border-color:var(--pd);color:#fff}
.btn.sm{font-size:14px;padding:5px 10px;border-radius:9px}
.btn.bad{color:var(--bad)}
.btn[disabled]{opacity:.5;pointer-events:none}
.login .btn{width:100%;margin-top:14px;padding:12px}
.err{margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--badbg);color:var(--bad);font-size:15px}
.top{position:sticky;top:0;z-index:5;background:rgba(255,247,245,.94);border-bottom:1px solid var(--line);backdrop-filter:blur(8px)}
.wrap{max-width:1100px;margin:0 auto;padding:0 16px}
.top .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;padding-top:10px;padding-bottom:10px}
.top h1{font-size:22px;margin:0;flex:1;min-width:220px}
.grid{display:grid;gap:16px;margin:16px 0 60px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.tbl{overflow-x:auto;border:1px solid var(--line);border-radius:14px;margin-top:10px}
table{border-collapse:collapse;width:100%;font-size:15.5px}
th,td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}
th{background:var(--bg);font-size:13.5px;color:var(--tx2)}
td.code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px;white-space:nowrap}
td input[type=text]{padding:6px 8px;font-size:15.5px;min-width:160px}
.tag{display:inline-block;padding:2px 9px;border-radius:999px;font-size:13px;font-weight:700}
.tag.on{background:var(--okbg);color:var(--ok)}.tag.off{background:var(--badbg);color:var(--bad)}
tr.locked td{background:#fff9f9}
.empty{padding:28px;text-align:center;color:var(--tx2)}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--tx);color:#fff;padding:10px 16px;border-radius:12px;font-size:15px;max-width:92vw;opacity:0;transition:opacity .25s;pointer-events:none;z-index:9}
.toast.on{opacity:1}.toast.bad{background:var(--bad)}
dialog{border:1px solid var(--line);border-radius:16px;padding:20px;max-width:min(440px,92vw)}
dialog::backdrop{background:rgba(45,35,39,.4)}
@media (max-width:640px){th.hide,td.hide{display:none}}
`;

const ADMIN_BODY = String.raw`
<div class="top"><div class="wrap">
  <h1>Mã truy cập gia sư AI</h1>
  <span class="small muted" id="stat">Đang tải…</span>
  <a class="small" href="/">Mở app</a>
  <a class="small" href="/api/quan-tri/thoat">Đăng xuất</a>
</div></div>
<main class="wrap grid">
  <section class="card">
    <h2>Tạo mã mới</h2>
    <p class="small muted" style="margin:0 0 10px">Mỗi dòng một học viên. Mỗi mã dùng trên tối đa <b class="maxdev">2</b> thiết bị. Tạo xong, <b>chờ khoảng 1 phút</b> rồi mới gửi mã cho học viên (máy chủ cần thời gian cập nhật).</p>
    <textarea id="names" placeholder="Nguyễn Văn An&#10;Trần Thị Bình" aria-label="Tên học viên, mỗi dòng một người"></textarea>
    <div class="row" style="margin-top:10px"><button class="btn pri" id="create">Tạo mã</button></div>
  </section>
  <section class="card">
    <h2>Học viên</h2>
    <p class="small muted" style="margin:0">Sửa tên xong bấm ra ngoài là lưu. Khóa, mở hay gỡ thiết bị có hiệu lực sau khoảng 1 phút.</p>
    <div class="row" style="margin-top:10px">
      <input type="search" id="q" placeholder="Tìm theo tên hoặc mã…" style="max-width:320px" aria-label="Tìm học viên">
      <button class="btn sm" id="copy">Chép bảng (dán vào Excel)</button>
      <button class="btn sm" id="csv">Tải .csv</button>
      <button class="btn sm" id="reload">Tải lại</button>
    </div>
    <div class="tbl"><table>
      <thead><tr><th>Họ tên</th><th>Mã</th><th>Thiết bị</th><th>Trạng thái</th><th class="hide">Tạo ngày</th><th></th></tr></thead>
      <tbody id="rows"><tr><td colspan="6" class="empty">Đang tải…</td></tr></tbody>
    </table></div>
  </section>
</main>
<dialog id="dlg"><p id="dlgMsg" style="margin:0 0 16px"></p><div class="row" style="justify-content:flex-end"><button class="btn" id="dlgNo">Hủy</button><button class="btn pri" id="dlgOk">Đồng ý</button></div></dialog>
<div class="toast" id="toast" role="status"></div>
<script>
"use strict";
var S = { rows: [], max: 2 };
function $(s) { return document.querySelector(s); }
function el(tag, props, kids) {
  var e = document.createElement(tag);
  Object.keys(props || {}).forEach(function (k) {
    var v = props[k];
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k === "value") e.value = v;
    else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  });
  (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
  return e;
}
var tt;
function toast(m, bad) { var t = $("#toast"); t.textContent = m; t.className = "toast on" + (bad ? " bad" : ""); clearTimeout(tt); tt = setTimeout(function () { t.className = "toast"; }, 3400); }
function ask(msg, okText) {
  return new Promise(function (res) {
    var d = $("#dlg"); $("#dlgMsg").textContent = msg; $("#dlgOk").textContent = okText || "Đồng ý";
    function done(v) { $("#dlgOk").onclick = $("#dlgNo").onclick = null; d.onclose = null; if (d.open) d.close(); res(v); }
    $("#dlgOk").onclick = function () { done(true); };
    $("#dlgNo").onclick = function () { done(false); };
    d.onclose = function () { done(false); };
    d.showModal();
  });
}
async function api(method, body) {
  var r = await fetch("/api/quan-tri", { method: method, credentials: "same-origin", cache: "no-store",
    headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  var d = await r.json().catch(function () { return {}; });
  if (r.status === 401) { location.reload(); throw new Error(d.error || "Phiên quản trị đã hết"); }
  if (!r.ok) throw new Error(d.error || ("Máy chủ báo lỗi " + r.status));
  return d;
}
var strip = function (s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); };
function day(ts) { if (!ts) return ""; var d = new Date(ts); return d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear(); }

async function load() {
  try {
    var d = await api("GET");
    S.rows = d.codes || []; S.max = d.maxDevices || 2;
    document.querySelectorAll(".maxdev").forEach(function (b) { b.textContent = S.max; });
    render();
  } catch (e) { $("#stat").textContent = "Không tải được: " + e.message; }
}
function render() {
  var q = strip($("#q").value);
  var list = S.rows.filter(function (r) { return !q || strip(r.name).indexOf(q) >= 0 || strip(r.code).indexOf(q) >= 0; });
  var locked = S.rows.filter(function (r) { return r.locked; }).length;
  $("#stat").textContent = S.rows.length + " mã" + (locked ? " · " + locked + " đang khóa" : "");
  var body = $("#rows");
  body.replaceChildren();
  if (!list.length) {
    body.appendChild(el("tr", {}, [el("td", { colspan: "6", class: "empty", text: S.rows.length ? "Không có ai khớp với tìm kiếm." : "Chưa có mã nào. Nhập tên ở trên rồi bấm Tạo mã." })]));
    return;
  }
  list.forEach(function (r) { body.appendChild(rowEl(r)); });
}
function rowEl(r) {
  var name = el("input", { type: "text", value: r.name, "aria-label": "Họ tên", onchange: function () { save(r, { name: name.value }); } });
  var dev = r.devices == null ? "?" : String(r.devices);
  return el("tr", { class: r.locked ? "locked" : "" }, [
    el("td", {}, [name]),
    el("td", { class: "code" }, [r.code + " ", el("button", { class: "btn sm", title: "Chép mã", onclick: function () { copy(r.code, "Đã chép mã của " + (r.name || r.code)); } }, ["Chép"])]),
    el("td", {}, [el("b", { text: dev }), "/" + S.max + " ",
      r.devices ? el("button", { class: "btn sm", onclick: function () { resetDev(r); } }, ["Gỡ thiết bị"]) : null]),
    el("td", {}, [el("span", { class: "tag " + (r.locked ? "off" : "on"), text: r.locked ? "Đã khóa" : "Đang dùng" }), " ",
      el("button", { class: "btn sm", onclick: function () { lock(r); } }, [r.locked ? "Mở" : "Khóa"])]),
    el("td", { class: "hide small muted", text: day(r.created) }),
    el("td", {}, [el("button", { class: "btn sm bad", title: "Xóa hẳn mã này", onclick: function () { del(r); } }, ["Xóa"])])
  ]);
}
async function save(r, patch) {
  var next = { name: r.name, locked: r.locked };
  Object.keys(patch).forEach(function (k) { next[k] = patch[k]; });
  try {
    var d = await api("POST", { action: "sua", code: r.code, name: next.name, locked: next.locked, created: r.created });
    r.name = d.row.name; r.locked = d.row.locked;
    toast("Đã lưu. Có hiệu lực sau khoảng 1 phút.");
  } catch (e) { toast(e.message, true); }
  render();
}
async function lock(r) {
  if (!r.locked && !(await ask("Khóa mã của " + (r.name || r.code) + "? Người này sẽ không dùng được gia sư AI cho đến khi bạn mở lại.", "Khóa mã"))) return;
  save(r, { locked: !r.locked });
}
async function resetDev(r) {
  if (!(await ask("Gỡ tất cả thiết bị của " + (r.name || r.code) + "? Họ phải nhập lại mã, và được dùng lại trên " + S.max + " thiết bị mới.", "Gỡ thiết bị"))) return;
  try { await api("POST", { action: "go-thiet-bi", code: r.code }); r.devices = 0; render(); toast("Đã gỡ thiết bị của " + (r.name || r.code) + "."); }
  catch (e) { toast(e.message, true); }
}
async function del(r) {
  if (!(await ask("Xóa hẳn mã " + r.code + " của " + (r.name || "học viên này") + "? Không hoàn tác được. Muốn tạm dừng thì dùng Khóa.", "Xóa mã"))) return;
  try { await api("POST", { action: "xoa", code: r.code }); S.rows = S.rows.filter(function (x) { return x !== r; }); render(); toast("Đã xóa mã."); }
  catch (e) { toast(e.message, true); }
}
$("#create").onclick = async function () {
  var names = $("#names").value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  if (!names.length) return toast("Chưa có tên nào để tạo mã.", true);
  var b = $("#create"); b.disabled = true; b.textContent = "Đang tạo…";
  try {
    var d = await api("POST", { action: "tao", names: names });
    S.rows = d.created.concat(S.rows); $("#names").value = ""; $("#q").value = ""; render();
    toast("Đã tạo " + d.created.length + " mã. Chờ khoảng 1 phút rồi gửi cho học viên.");
  } catch (e) { toast(e.message, true); }
  b.disabled = false; b.textContent = "Tạo mã";
};
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg || "Đã chép."); }
  catch (e) { toast("Trình duyệt không cho chép tự động. Hãy bôi đen rồi chép tay.", true); }
}
var cells = function (r) { return [r.name, r.code, r.locked ? "Đã khóa" : "Đang dùng", (r.devices == null ? "?" : r.devices) + "/" + S.max]; };
$("#copy").onclick = function () { copy(["Họ tên\tMã\tTrạng thái\tThiết bị"].concat(S.rows.map(function (r) { return cells(r).join("\t"); })).join("\n"), "Đã chép bảng. Dán vào Excel nhé."); };
$("#csv").onclick = function () {
  var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
  var text = "﻿Họ tên,Mã,Trạng thái,Thiết bị\n" + S.rows.map(function (r) { return cells(r).map(q).join(","); }).join("\n");
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = "ma-gia-su-ai.csv";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
};
$("#reload").onclick = load;
$("#q").oninput = render;
load();
</script>`;
