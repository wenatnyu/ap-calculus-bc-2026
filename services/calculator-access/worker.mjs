import firmware from './private/ti84ce.bin';

const maxPasswordBytes = 256;
const noStore = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Vary': 'Origin'
};

async function readPassword(request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > maxPasswordBytes) return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(maxPasswordBytes);
  let size = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      if (size + value.length > maxPasswordBytes) {
        await reader.cancel();
        return null;
      }
      bytes.set(value, size);
      size += value.length;
    }
  } finally {
    reader.releaseLock();
  }
  return bytes.subarray(0, size);
}

async function matchesSecret(input, secret) {
  const [provided, expected] = await Promise.all([
    crypto.subtle.digest('SHA-256', input),
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))
  ]);
  return crypto.subtle.timingSafeEqual(provided, expected);
}

export default {
  async fetch(request, env) {
    const headers = new Headers(noStore);
    const reply = (status, body = null) => new Response(body, {status, headers});
    if (new URL(request.url).pathname !== '/rom') return reply(404);
    if (request.headers.get('Origin') !== env.COURSE_ORIGIN || !env.COURSE_ORIGIN) return reply(403);
    headers.set('Access-Control-Allow-Origin', env.COURSE_ORIGIN);
    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Allow-Methods', 'POST');
      headers.set('Access-Control-Allow-Headers', 'Content-Type');
      return reply(204);
    }
    if (request.method !== 'POST') {
      headers.set('Allow', 'POST, OPTIONS');
      return reply(405);
    }
    const type = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
    if (type !== 'text/plain') return reply(415);
    if (!env.CLASS_PASSWORD || firmware.byteLength !== 4 * 1024 * 1024) return reply(503);

    // A class may share one school IP. Allow a full class to sign in together.
    const key = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!(await env.LOGIN_LIMIT.limit({key})).success) {
      headers.set('Retry-After', '60');
      return reply(429);
    }

    const password = await readPassword(request);
    if (!password?.length) return reply(400);
    if (!(await matchesSecret(password, env.CLASS_PASSWORD))) return reply(401);
    headers.set('Content-Type', 'application/octet-stream');
    return reply(200, firmware);
  }
};
