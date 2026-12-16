// API base URL comes from the environment so no deployment URL is baked into the code.
// Set VITE_API_URL in .env.local (see .env.example). Only VITE_* values are exposed to the
// browser bundle, so never put secrets in them.
const raw = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const API_URL = raw.replace(/\/+$/, '');
export const API_BASE = `${API_URL}/api/v1`;
