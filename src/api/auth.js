import { ApiError, request } from '../lib/api.js';

/** POST /api/v1/auth/login -> { token } */
export async function login({ email, password }) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: { email: email.trim(), password },
    auth: false,
  });
  if (!data?.token) throw new ApiError('Login failed. Please try again.', 500, data);
  return data.token;
}

/** POST /api/v1/auth/signup. The API does not return a token, so callers log in afterwards. */
export async function signup({ firstname, lastname, othernames, email, username, password }) {
  return request('/auth/signup', {
    method: 'POST',
    body: {
      firstname: firstname.trim(),
      lastname: lastname.trim(),
      ...(othernames?.trim() ? { othernames: othernames.trim() } : {}),
      email: email.trim(),
      username: username.trim(),
      password,
    },
    auth: false,
  });
}
