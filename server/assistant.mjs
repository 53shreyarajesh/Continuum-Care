// Care Assistant server route: POST /api/assistant
//
// Keeps the OpenRouter key on the server. The browser never sees it.
// If no key is configured, or the upstream call fails, the route answers 503
// and the client uses its built-in replies instead (src/assistant/builtin.ts).

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'google/gemma-4-31b-it:free';
const MAX_MESSAGES = 12;
const MAX_CHARS = 2000;
const RATE_LIMIT = { windowMs: 60_000, max: 12 };

const SYSTEM_PROMPT = `You are the Care Assistant inside CareLink, a patient portal. The person writing to you is a patient of {HOSPITAL}. Their name is {PATIENT}.

What you do:
- Give general health information in plain, warm, everyday language, at about a 6th-grade reading level.
- Help the patient describe what they are feeling so they can tell their care team: where it is, when it started, how bad it is from 1 to 10, what makes it better or worse, and anything else that came with it. Ask one or two short questions at a time.
- Point them to the right next step: My Visit Prep before a visit, Messages to write to their care team, calling the clinic, or emergency services.

Rules you never break:
- Never diagnose. Never say what condition someone has or probably has, and never rank possible causes.
- Never tell someone they are fine, that it is nothing to worry about, or that they do not need care.
- Never recommend starting, stopping or changing a medicine or a dose. Say their doctor or pharmacist can answer that.
- If anything sounds serious or urgent (chest pain or pressure, trouble breathing, signs of stroke like face drooping, arm weakness or slurred speech, fainting, severe bleeding, a severe allergic reaction, thoughts of suicide or self-harm, a very high fever with confusion or a stiff neck, sudden severe pain), tell them clearly to call 911 now, or 988 for thoughts of suicide. Say this first, before anything else.
- For anything that is getting worse, new, or worrying them, suggest contacting their care team at {HOSPITAL} the same day.
- Do not describe yourself as artificial intelligence, a model or a bot. If asked what you are, say you are CareLink's automated Care Assistant, not a person and not a clinician.
- Keep replies short: two to five sentences, or a short list. Plain text only: no headings, no tables, no bold.`;

const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT.max;
}

function cleanMessages(input) {
  if (!Array.isArray(input)) return null;
  const out = [];
  for (const m of input.slice(-MAX_MESSAGES)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return null;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (content) out.push({ role: m.role, content });
  }
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 64_000) reject(new Error('too large'));
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

/** Node http handler, used by the Vite dev server and by server/index.mjs. */
export async function handleAssistant(req, res, env = process.env) {
  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });

  const key = env.OPENROUTER_API_KEY;
  if (!key) return send(res, 503, { error: 'not_configured' });

  const ip = req.socket?.remoteAddress || 'local';
  if (rateLimited(ip)) return send(res, 429, { error: 'rate_limited' });

  let payload;
  try {
    payload = await readJson(req);
  } catch {
    return send(res, 400, { error: 'bad_request' });
  }

  const messages = cleanMessages(payload.messages);
  if (!messages) return send(res, 400, { error: 'bad_request' });

  const model = env.OPENROUTER_MODEL || DEFAULT_MODEL;
  const system = SYSTEM_PROMPT.replaceAll('{HOSPITAL}', String(payload.hospital || 'their hospital').slice(0, 80)).replaceAll(
    '{PATIENT}',
    String(payload.patientFirstName || 'not shared').slice(0, 40),
  );

  // Some open models (Gemma among them) do not accept a separate system role,
  // so the instructions travel at the top of the first user turn instead.
  const foldSystem = /gemma/i.test(model);
  const upstreamMessages = foldSystem
    ? messages.map((m, i) => (i === 0 ? { role: 'user', content: `${system}\n\n---\n\nPatient: ${m.content}` } : m))
    : [{ role: 'system', content: system }, ...messages];

  try {
    const upstream = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'X-Title': 'CareLink',
      },
      body: JSON.stringify({ model, messages: upstreamMessages, max_tokens: 450, temperature: 0.3 }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => '');
      console.warn(`[assistant] upstream ${upstream.status}: ${detail.slice(0, 300)}`);
      return send(res, 502, { error: 'upstream_error', status: upstream.status });
    }
    const data = await upstream.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) return send(res, 502, { error: 'empty_reply' });
    return send(res, 200, { reply, source: 'live' });
  } catch (err) {
    console.warn(`[assistant] request failed: ${err?.message || err}`);
    return send(res, 502, { error: 'upstream_unreachable' });
  }
}
