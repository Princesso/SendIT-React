import { vi } from 'vitest';

/**
 * Route-based fetch mock: handlers keyed by "METHOD /path" (path after /api/v1).
 * Each handler returns [status, body] or a function of (init) returning that.
 */
export function mockApi(handlers) {
  const fn = vi.fn(async (url, init = {}) => {
    const path = new URL(url).pathname.replace(/^\/api\/v1/, '');
    const key = `${init.method ?? 'GET'} ${path}`;
    const handler = handlers[key];
    if (!handler) throw new Error(`Unhandled request: ${key}`);
    const [status, body] = typeof handler === 'function' ? handler(init) : handler;
    const text = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
    return { status, ok: status >= 200 && status < 300, text: async () => text };
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}
