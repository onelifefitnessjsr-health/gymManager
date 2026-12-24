import cors from 'cors';
import gym from '../config/gym.config.js';

export function allowedOrigins(env) {
  const extra = (env.FRONTEND_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const development = env.NODE_ENV === 'development' && !env.VERCEL;
  const defaults = development ? ['http://localhost:5173', 'http://127.0.0.1:5173'] : gym.corsOrigins;
  return [...new Set([...defaults, ...extra])].filter(origin => {
    try {
      const url = new URL(origin);
      const local = /^(localhost$|127\.|0\.0\.0\.0$|\[::1\]$)/.test(url.hostname);
      return url.origin === origin && (development ? local : !local && url.protocol === 'https:');
    } catch { return false; }
  });
}

export function requestPolicy(env) {
  const origins = allowedOrigins(env);
  const handleCors = cors({ origin: origins, credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] });
  return (req, res, next) => {
    res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' });
    const origin = req.get('origin');
    const write = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    // CORS alone does not stop a browser from submitting a form.
    if ((origin !== undefined && !origins.includes(origin)) ||
        (write && !origin && (req.get('cookie') || req.get('sec-fetch-site')))) {
      return res.status(403).json({ success: false, message: 'Origin not allowed.' });
    }
    req.gymId = env.GYM_ID || undefined;
    return handleCors(req, res, next);
  };
}

export function safeError(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = [400, 413, 415].includes(error.status) ? error.status : 500;
  const message = status === 413 ? 'Request too large.' :
    status === 500 ? 'Unable to complete the request.' : 'Invalid request.';
  res.status(status).json({ success: false, message });
}
