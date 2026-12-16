// Builds unsigned JWT-shaped strings for tests (the browser never verifies signatures).
function encode(obj) {
  return btoa(JSON.stringify(obj)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export function makeToken(claims = {}) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    email: 'ada@example.com',
    userId: 7,
    isAdmin: false,
    username: 'Ada',
    iat: now,
    exp: now + 3600,
    ...claims,
  };
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}
