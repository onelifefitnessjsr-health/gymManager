import connectDB from '../../config/db.js';
import { syncReports } from '../../services/whatsappReports.js';
import { runSubscriptionJob } from '../../jobs/subscriptionCron.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.trim().length < 32 || req.headers?.authorization !== 'Bearer ' + secret) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    await connectDB();
    const counts = await runSubscriptionJob();
    const reports = await syncReports(process.env.GYM_ID).catch(() => ({ unavailable: true }));
    return res.status(counts.Failed ? 500 : 200).json({ ...counts, reports });
  } catch {
    return res.status(500).json({ error: 'Subscription job unavailable' });
  }
}
