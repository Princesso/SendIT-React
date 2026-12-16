import { API_BASE } from './config.js';

/** Error thrown for any failed API call, with a user-friendly message. */
export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let getToken = () => null;
let onUnauthorized = () => {};

/** Wire the client to the auth layer (done once by AuthProvider). */
export function configureApi({ tokenGetter, unauthorizedHandler } = {}) {
  if (tokenGetter) getToken = tokenGetter;
  if (unauthorizedHandler) onUnauthorized = unauthorizedHandler;
}

// The Send-IT API answers 403 (not 401) for a missing, invalid or expired token.
const TOKEN_FAILURE = /token|forbidden/i;

const FALLBACK_MESSAGES = {
  400: 'Some of the details are invalid. Please check and try again.',
  401: 'Your session has expired. Please log in again.',
  403: 'You do not have permission to do that.',
  404: 'We could not find what you were looking for.',
  500: 'Something went wrong on our side. Please try again shortly.',
};

export function extractMessage(data) {
  if (!data || typeof data !== 'object') return '';
  const message = data.error ?? data.message ?? data.Message ?? '';
  return typeof message === 'string' ? message.trim() : '';
}

async function parseBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

/**
 * Single entry point for HTTP calls to the Send-IT API.
 * Adds the bearer token, parses JSON, normalises errors and logs the user out on auth failure.
 */
export async function request(path, { method = 'GET', body, auth = true, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      credentials: 'omit',
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the SendIT server. Check your connection and try again.');
  }

  if (response.status === 204) return null;
  const data = await parseBody(response);

  if (!response.ok) {
    const message = extractMessage(data);
    const authFailure =
      Boolean(token) &&
      (response.status === 401 || (response.status === 403 && TOKEN_FAILURE.test(message)));
    if (authFailure) {
      onUnauthorized();
      throw new ApiError(FALLBACK_MESSAGES[401], 401, data);
    }
    throw new ApiError(
      message || FALLBACK_MESSAGES[response.status] || FALLBACK_MESSAGES[500],
      response.status,
      data,
    );
  }

  return data;
}
