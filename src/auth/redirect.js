/** Only allow same-app paths as post-login redirects (prevents open redirects). */
export function safeRedirect(from, fallback) {
  const path = typeof from === 'string' ? from : from?.pathname;
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return fallback;
  if (path === '/login' || path === '/signup') return fallback;
  return path + (from?.search ?? '');
}
