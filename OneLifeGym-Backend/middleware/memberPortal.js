export const memberPortalEnabled = () => process.env.MEMBER_PORTAL_ENABLED === 'true';

export function requireMemberPortal(_req, res, next) {
  if (memberPortalEnabled()) return next();
  return res.status(404).json({ success: false, message: 'Member sign-in is currently unavailable.' });
}
