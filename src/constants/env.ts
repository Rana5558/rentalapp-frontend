/**
 * Public Expo env values (EXPO_PUBLIC_*).
 * Prefer EXPO_PUBLIC_API_URL from .env (Render or local).
 */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://127.0.0.1:5000/api/v1';
