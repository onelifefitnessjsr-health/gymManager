// A hosted build must never post credentials or member records to the visitor's computer.
function apiBase(configured) {
  const local = host => /^(localhost\.?|127\.[\d.]+|\[::1\]|0\.0\.0\.0)$/i.test(host);
  const value = configured?.trim() || (import.meta.env.DEV ? 'http://localhost:3000' : '');
  if (!value) return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.username || url.password || url.search || url.hash) return null;
    if (local(url.hostname)) {
      if (!local(window.location.hostname) || !['http:', 'https:'].includes(url.protocol)) return null;
    } else if (url.protocol !== 'https:') return null;
    return url.href.replace(/\/+$/, '');
  } catch { return null; }
}

export const API_BASE_URL = apiBase(import.meta.env.VITE_API_BASE_URL);
