// Connects the handlers to Netlify: storage, request address and background work.
import { getStore } from '@netlify/blobs';
import type { Context } from '@netlify/functions';
import { fail, type Deps, type Store } from './core.ts';

function blobStore(name: string): Store {
  const store = getStore({ name, consistency: 'strong' });
  return {
    get: key => store.get(key, { type: 'json' }),
    async getWithEtag(key) {
      const found = await store.getWithMetadata(key, { type: 'json' });
      return found ? { data: found.data, etag: found.etag } : null;
    },
    async set(key, value) { await store.setJSON(key, value); },
    async setNew(key, value) { return (await store.setJSON(key, value, { onlyIfNew: true })).modified; },
    async setIf(key, value, etag) { return (await store.setJSON(key, value, { onlyIfMatch: etag })).modified; },
    async list(prefix) { return (await store.list({ prefix })).blobs.map(blob => blob.key); },
    async delete(key) { await store.delete(key); },
  };
}

export function deps(request: Request, context: Context): Deps {
  // Previews keep their own records, so test enquiries never mix with real ones.
  const live = (context.deploy?.context ?? process.env.CONTEXT) === 'production';
  return {
    store: blobStore(live ? 'portfolio' : 'portfolio-preview'),
    env: process.env, fetch: globalThis.fetch, now: Date.now, ip: context.ip ?? 'unknown',
    origin: new URL(request.url).origin,
    later: (work) => context.waitUntil(work.catch(error => console.error('alert', error instanceof Error ? error.message : 'failed'))),
  };
}

export const serve = (handler: (request: Request, deps: Deps) => Response | Promise<Response>) => async (request: Request, context: Context) => {
  try { return await handler(request, deps(request, context)); }
  catch (error) {
    console.error(new URL(request.url).pathname, error instanceof Error ? error.message : 'failed');
    return fail(500, 'Something went wrong on our side. Please try again.');
  }
};
