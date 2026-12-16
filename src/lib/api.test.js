import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, configureApi, request } from './api.js';

function mockFetch(status, body) {
  const text = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
  const fn = vi.fn().mockResolvedValue({
    status,
    ok: status >= 200 && status < 300,
    text: () => Promise.resolve(text),
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

describe('request', () => {
  const onUnauthorized = vi.fn();

  beforeEach(() => {
    configureApi({ tokenGetter: () => 'abc.def.ghi', unauthorizedHandler: onUnauthorized });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    onUnauthorized.mockReset();
  });

  it('sends JSON with the bearer token and returns parsed data', async () => {
    const fetchMock = mockFetch(200, { data: [1] });
    const data = await request('/parcels', { method: 'POST', body: { a: 1 } });
    expect(data).toEqual({ data: [1] });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/v1\/parcels$/);
    expect(init.headers.Authorization).toBe('Bearer abc.def.ghi');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(init.body).toBe('{"a":1}');
  });

  it('omits the token for public endpoints', async () => {
    const fetchMock = mockFetch(200, { token: 't' });
    await request('/auth/login', { method: 'POST', body: {}, auth: false });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it('returns null for 204 No Content', async () => {
    mockFetch(204);
    await expect(request('/parcels')).resolves.toBeNull();
  });

  it('surfaces the API error message', async () => {
    mockFetch(400, { status: 400, error: 'toAddress is invalid' });
    await expect(request('/parcels/1/destination')).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'toAddress is invalid',
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('logs out on 401', async () => {
    mockFetch(401, { message: 'jwt expired' });
    await expect(request('/parcels')).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('logs out when the API rejects the token with 403', async () => {
    mockFetch(403, 'You cannot access this page because you require a token to access it');
    await expect(request('/parcels')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not log out on a permission 403', async () => {
    mockFetch(403, { Message: 'Only Admins can access this route' });
    await expect(request('/users')).rejects.toMatchObject({
      status: 403,
      message: 'Only Admins can access this route',
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('turns network failures into a friendly error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(request('/parcels')).rejects.toMatchObject({ status: 0 });
  });
});
