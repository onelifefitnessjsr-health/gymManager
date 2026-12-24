import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import connectDB from '../config/db.js';
import planRoutes from '../routes/planRoutes.js';
import authRoutes from '../routes/authRoutes.js';
import memberRoutes from '../routes/memberRoutes.js';
import dashboardRoutes from '../routes/dashboardRoutes.js';
import adminRoutes from '../routes/adminRoutes.js';
import financeRoutes from '../routes/financeRoutes.js';
import test from '../routes/test.js';
import userRoutes from '../routes/userRoutes.js';
import { requestPolicy, safeError } from '../middleware/requestPolicy.js';
import { limitRequests } from '../middleware/requestLimits.js';

export function createApp(connect = connectDB) {
  const app = express();
  app.disable('x-powered-by');
  app.set('query parser', 'simple');
  app.use(requestPolicy(process.env));
  app.use(express.json({ limit: '64kb' }), express.urlencoded({ extended: false, limit: '32kb', parameterLimit: 50 }));
  app.use(cookieParser());
  app.use((req, res, next) => {
    if (Array.isArray(req.body) || Object.values(req.query).some(v => typeof v !== 'string')) {
      return res.status(400).json({ success: false, message: 'Invalid request.' });
    }
    req.body ??= {};
    next();
  });
  app.get('/', (_req, res) => res.send('API is running'));
  app.use('/test', test);
  app.use(async (_req, res, next) => {
    try { await connect(); }
    catch { return res.status(503).json({ success: false, message: 'Service temporarily unavailable.' }); }
    next();
  });
  app.post(['/auth/login', '/auth/user-login'], limitRequests('login', 60, 15),
    limitRequests('account', 15, 15, req => /\/user-login\/?$/i.test(req.path) ? req.body.phone : req.body.data));
  app.post(['/auth/reset-password', '/auth/reset-password/verify-otp', '/auth/change-password',
    '/auth/user-reset-password', '/auth/user-reset-password-otp', '/auth/user-change-password',
    '/auth/signup', '/auth/verify-otp', '/auth/local-admin'], limitRequests('recovery', 60, 15));
  app.post('/auth/user-register', limitRequests('registration', 30, 15));
  app.use('/plans', planRoutes);
  app.use('/auth', authRoutes);
  app.use('/member', memberRoutes);
  app.use('/dashboard', dashboardRoutes);
  app.use('/admin', adminRoutes);
  app.use('/finance', financeRoutes);
  app.use('/user', userRoutes);
  app.use((_req, res) => res.status(404).json({ success: false, message: 'Not found.' }));
  app.use(safeError);
  return app;
}

const app = createApp();
export default app;

if (process.argv[1] === fileURLToPath(import.meta.url) && process.env.NODE_ENV === 'development' && !process.env.VERCEL) {
  const host = process.env.API_HOST || 'localhost';
  const port = Number(process.env.PORT || 5000);
  if (!['localhost', '127.0.0.1'].includes(host) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('A valid loopback API host and port are required.');
  }
  connectDB().then(db => {
    app.listen(port, host, () => console.log('Local API listening.'))
      .on('error', async () => {
        console.error('Local API could not listen.');
        process.exitCode = 1;
        await db.disconnect();
      });
  }).catch(() => {
    console.error('API unavailable. Check local settings and database connectivity.');
    process.exitCode = 1;
  });
}
