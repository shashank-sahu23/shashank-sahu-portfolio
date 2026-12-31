// Shared pieces for the backend: storage, request checks and small helpers.
// Handlers take their dependencies as an argument, so the tests run them with a memory store and a fake network.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface Store {
  get<T = any>(key: string): Promise<T | null>;
  getWithEtag<T = any>(key: string): Promise<{ data: T; etag?: string } | null>;
  set(key: string, value: unknown): Promise<void>;
  setNew(key: string, value: unknown): Promise<boolean>; // False when the key already exists.
  setIf(key: string, value: unknown, etag: string): Promise<boolean>; // False when someone else changed it first.
  list(prefix: string): Promise<string[]>;
  delete(key: string): Promise<void>;
}
export interface Deps {
  store: Store;
  env: Record<string, string | undefined>;
  fetch: typeof fetch;
  now(): number;
  origin: string; // Public address of this deploy, used in links to saved records.
  ip: string;
  later(work: Promise<unknown>): void; // Lets work finish after the response is sent.
}

export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
export const fail = (status: number, error: string, extra: object = {}) => json({ error, ...extra }, status);

// Browsers send Origin with these requests. A different site cannot use the endpoints from its own pages.
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}
export async function readText(request: Request, limit: number) {
  if (Number(request.headers.get('content-length') ?? 0) > limit) return null;
  const text = await request.text();
  return Buffer.byteLength(text) > limit ? null : text;
}
export async function readJson(request: Request, limit = 24_000): Promise<Record<string, any> | null> {
  const text = await readText(request, limit);
  if (text === null) return null;
  try {
    const value = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch { return null; }
}

export const hash = (text: string) => createHash('sha256').update(text).digest('hex');
export const token = (bytes = 16) => randomBytes(bytes).toString('base64url');
export const sign = (secret: string, text: string) => createHmac('sha256', secret).update(text).digest('base64url');
export function same(a: string, b: string) {
  const x = createHash('sha256').update(a).digest(), y = createHash('sha256').update(b).digest();
  return timingSafeEqual(x, y);
}
export const clip = (text: string, max: number) => text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text;
export const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();
export const escapeHtml = (text: unknown) =>
  String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Read, change and write back, retrying when another request got there first.
export async function update<T>(store: Store, key: string, change: (current: T | null) => T | null): Promise<T | null> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const found = await store.getWithEtag<T>(key);
    const next = change(found ? structuredClone(found.data) : null);
    if (next === null) return found?.data ?? null;
    if (found?.etag ? await store.setIf(key, next, found.etag) : found ? (await store.set(key, next), true) : await store.setNew(key, next)) return next;
    await new Promise(done => setTimeout(done, 15 * 2 ** attempt * Math.random()));
  }
  throw new Error('Could not save ' + key.split('/')[0]);
}

// Counts events per day. Returns false once the limit is reached.
export async function underLimit(deps: Deps, name: string, limit: number) {
  const day = new Date(deps.now()).toISOString().slice(0, 10);
  let allowed = false;
  await update<{ count: number }>(deps.store, `limits/${day}/${name}`, current => {
    const count = current?.count ?? 0;
    allowed = count < limit;
    return allowed ? { count: count + 1 } : null;
  });
  return allowed;
}
// A visitor key for daily limits. The address itself is never stored.
export const visitor = (deps: Deps) =>
  hash(new Date(deps.now()).toISOString().slice(0, 10) + (deps.env.SESSION_SECRET ?? '') + deps.ip).slice(0, 16);

export const number = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return value && Number.isFinite(n) && n >= 0 ? n : fallback;
};
