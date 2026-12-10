// Cloudflare Pages — _worker.js (phải nằm ở gốc thư mục output gia-su-ielts/public)
// /api/ai  : gia sư AI. GET -> { ready, providers } ; POST { prompt } -> { text }
// /gia_su_ielts…: địa chỉ cũ, chuyển 301 về /.
// Các đường dẫn khác: trả file tĩnh (index.html, sw.js, ...).
//
// Gọi Cloudflare Workers AI trước (binding tên AI). Nếu lỗi hoặc hết lượt,
// tự chuyển sang Groq (secret GROQ_API_KEY).

const MAX_PROMPT = 8000;
const MAX_TOKENS = 1500;
const TIMEOUT_MS = 25000;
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
      const out = await env.AI.run(this.model, { messages: messages(prompt), max_tokens: MAX_TOKENS, temperature: 0.4 });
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

function status(env) {
  const list = available(env);
  return json({ ready: list.length > 0, providers: list.map(({ name, model }) => ({ name, model })) });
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

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    // Địa chỉ cũ (trước khi tách file, app nằm ở /gia_su_ielts/): chuyển hẳn về trang chính.
    if (pathname.startsWith('/gia_su_ielts')) return Response.redirect(new URL('/', request.url).href, 301);
    if (pathname === '/api/ai') {
      if (request.method === 'GET') return status(env);
      if (request.method === 'POST') return ask(request, env);
      return json({ error: 'Phương thức không được hỗ trợ' }, 405);
    }
    return env.ASSETS.fetch(request);
  },
};
