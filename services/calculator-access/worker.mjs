import compressedFirmware from './private/ti84ce.bin.gz';

const maxPasswordBytes = 256;
const gzip = new DataView(compressedFirmware);
const validImage = gzip.byteLength >= 18 && gzip.getUint16(0) === 0x1f8b && gzip.getUint8(2) === 8 &&
  gzip.getUint32(gzip.byteLength - 4, true) === 4 * 1024 * 1024;
const noStore = {
  'Cache-Control': 'private, no-store, no-transform',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Vary': 'Origin, Accept-Encoding'
};

function acceptsGzip(request) {
  const accepted = request.cf?.clientAcceptEncoding ?? request.headers.get('Accept-Encoding') ?? '';
  let wildcard = false;
  for (const entry of accepted.toLowerCase().split(',')) {
    const [coding, weight] = entry.trim().split(/\s*;\s*q\s*=\s*/);
    const allowed = weight === undefined || Number(weight) > 0;
    if (coding === 'gzip') return allowed;
    if (coding === '*') wildcard = allowed;
  }
  return wildcard;
}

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
    const origin = request.headers.get('Origin');
    if (!origin || (origin !== env.COURSE_ORIGIN && origin !== env.COURSE_MIRROR_ORIGIN)) {
      return reply(403);
    }
    headers.set('Access-Control-Allow-Origin', origin);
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
    if (!env.CLASS_PASSWORD || !validImage) return reply(503);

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
    if (acceptsGzip(request)) {
      headers.set('Content-Encoding', 'gzip');
      return new Response(compressedFirmware, {headers, encodeBody: 'manual'});
    }
    const decoded = new Response(compressedFirmware).body.pipeThrough(new DecompressionStream('gzip'));
    return reply(200, decoded);
  }
};
