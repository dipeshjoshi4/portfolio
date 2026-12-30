// Real visitor counter.
// It uses Abacus (https://abacus.jasoncameron.dev), a free counting service that
// needs no account. The number is stored under a "namespace" name, so give your
// site its own name by setting VISITOR_NAMESPACE in a .env.local file.
//
//   GET /api/visitors        -> reads the number
//   GET /api/visitors?hit=1  -> adds one visit, then returns the number

export const dynamic = 'force-dynamic';

const NAMESPACE = process.env.VISITOR_NAMESPACE || 'orbit-portfolio-k7q2x9';
const KEY = 'visits';
const BASE = 'https://abacus.jasoncameron.dev';

async function ask(action) {
  const res = await fetch(`${BASE}/${action}/${NAMESPACE}/${KEY}`, { cache: 'no-store' });
  if (!res.ok) return null;
  const data = await res.json();
  return typeof data.value === 'number' ? data.value : null;
}

export async function GET(request) {
  const hit = new URL(request.url).searchParams.get('hit') === '1';
  try {
    let value = await ask(hit ? 'hit' : 'get');
    // "get" fails when the counter does not exist yet, so the first read is 0.
    if (value === null && !hit) value = 0;
    return Response.json({ value });
  } catch {
    return Response.json({ value: null });
  }
}
