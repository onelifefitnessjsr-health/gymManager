import Admin from '../models/admin.js';
import Manager from '../models/manager.js';
import bcrypt from 'bcrypt';
import { sendInvitation } from '../utils/otp.js';
import User from '../models/user.js';
import mongoose from 'mongoose';
import { pendingOnly, excludeHistory, hasHistory } from '../services/pendingMembers.js';
import { sendApprovalEmail } from '../mails/approvalMsg.js';
import { withMember, assign } from '../services/subscriptions.js';
import { approvalsChanged, watchApprovals } from '../services/approvalEvents.js';
import { check, failure } from '../services/planTerms.js';
import { sendPaymentMail } from '../mails/paymentMsg.js';
import { memberDetails, pendingFields } from '../services/memberDetails.js';
import { totalPaid } from '../services/membershipPayment.js';

export const updateGymName = async (req, res) => {
  try {
    const { gym_name } = req.body;
    const adminId = req.user.id;

    // Validate input
    if (!gym_name || typeof gym_name !== 'string' || gym_name.trim().length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Gym name is required and must be a non-empty string' 
      });
    }

    if (gym_name.trim().length > 50) {
      return res.status(400).json({ 
        success: false, 
        message: 'Gym name must be 50 characters or less' 
      });
    }

    // Find and update the admin
    const updatedAdmin = await Admin.findByIdAndUpdate(
      adminId,
      { gym_name: gym_name.trim() },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updatedAdmin) {
      return res.status(404).json({ 
        success: false, 
        message: 'Admin not found' 
      });
    }

    res.status(200).json({
      success: true,
      message: 'Gym name updated successfully',
      admin: {
        id: updatedAdmin._id,
        name: updatedAdmin.name,
        email: updatedAdmin.email,
        gym_name: updatedAdmin.gym_name
      }
    });

  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
}; 


export const inviteManager = (req, res) => registerManager(req, res, true);
export const createManager = (req, res) => registerManager(req, res, false);

async function registerManager(req, res, invite) {
  try {
    const { password } = req.body;
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    check(name && name.length <= 100, 'Enter a name of up to 100 characters.');
    check(email.length <= 254 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email), 'Enter a valid email address.');
    const minimum = 8;
    check(typeof password === 'string' && password.trim().length >= minimum && Buffer.byteLength(password) <= 72,
      'Use at least ' + minimum + ' characters and no more than 72 bytes for the password.');
    const admin = await Admin.findById(req.user.gym_id);
    check(admin, 'Gym not found.', 404);
    // Staff share a sign-in form. An existing admin identifier would shadow this manager.
    const taken = await Admin.exists({ $or: [{ email }, { name: email }] }) || await Manager.exists({ email });
    check(!taken, 'This email is already in use. Choose another email.', 409);
    const manager = await Manager.create({ name, email, password: await bcrypt.hash(password, 10), gym_id: admin._id });
    if (invite) {
      try {
        await sendInvitation(email, name, admin.gym_name, admin.name);
      } catch {
        await Manager.deleteOne({ _id: manager._id, gym_id: admin._id });
        check(false, 'Could not send the invitation.', 502);
      }
    }
    res.status(201).json({
      success: true, message: invite ? 'Manager invited successfully' : 'Manager created',
      manager: { id: manager.id, name, email, role: manager.role }
    });
  } catch (error) { failure(res, error); }
}

export function pendingEvents(req, res) {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store, no-transform',
    'X-Accel-Buffering': 'no',
  });
  const unsubscribe = watchApprovals(req.user.gym_id, () => res.write('data: refresh\n\n'));
  res.write('retry: 1500\n\n');
  // Bound the connection lifetime so reconnects recheck the session.
  const timer = setTimeout(() => res.end(), 55000);
  res.on('close', () => {
    clearTimeout(timer);
    unsubscribe();
  });
}

export async function approveUser(req, res) {
  try {
    const filter = { _id: req.params.userId, gym_id: req.user.gym_id, ...pendingOnly };
    const { email, name, sub } = await withMember(filter, async member => {
      check(req.body.updatedAt === member.updatedAt.toISOString(), 'Request changed. Refresh before approving.', 409);
      memberDetails({ name: member.name, gender: member.gender, address: member.address }, { required: true });
      const sub = await assign(member, req.body, req.user.role, { approval: true });
      approvalsChanged(member.gym_id);
      return { email: member.email, name: member.name, sub };
    });
    // Release the member lock first. Finish both requests before the serverless
    // response ends, without turning a mail failure into a second payment.
    if (email && process.env.OTP_EMAIL && process.env.RESEND_API_KEY) {
      const [approval, payment] = await Promise.allSettled([
        sendApprovalEmail(email, name),
        sendPaymentMail(sub.plan, totalPaid(sub), sub.start_date, sub.extra_days, sub.end_date, email, name),
      ]);
      if (approval.status === 'rejected') console.warn('Approval email acceptance unconfirmed');
      if (payment.status === 'rejected') console.warn('Payment email acceptance unconfirmed');
    }
    res.json({ success: true });
  } catch (error) { failure(res, error); }
}

export const rejectUser = async (req, res) => {
  try {
    const { userId } = req.params;

    check(!await hasHistory(req.user.gym_id, userId), 'User not found.', 404);
    const user = await User.findOneAndDelete({ _id: userId, gym_id: req.user.gym_id, ...pendingOnly, processing: { $ne: true } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    approvalsChanged(req.user.gym_id);
    res.status(200).json({ success: true, message: 'User rejected successfully' });

  } catch (error) {
    return failure(res, error);
  }
};


export const pendingUserApprovalRequestData = async (req, res) => {
  try {
    const gym_id = req.user.gym_id;
    const filter = { gym_id, ...pendingOnly, processing: { $ne: true } };
    res.set('Cache-Control', 'no-store');
    const countOnly = req.query.count === 'true';
    if (!countOnly && req.query.after) {
      check(/^[a-f0-9]{24}$/i.test(req.query.after), 'Invalid page cursor.');
      filter._id = { $lt: new mongoose.Types.ObjectId(req.query.after) };
    }
    const fields = Object.fromEntries(pendingFields.split(' ').map(key => [key, 1]));
    const data = await User.aggregate([
      { $match: filter }, ...(!countOnly ? [{ $sort: { _id: -1 } }] : []),
      ...excludeHistory(gym_id),
      ...(countOnly ? [{ $count: 'count' }] : [{ $limit: 101 }, { $project: fields }])
    ]);
    if (countOnly) return res.json({ count: data[0]?.count ?? 0 });
    const more = data.length > 100;
    if (more) data.pop();
    res.json({ success: true, data, after: more ? data.at(-1)._id : null });
  } catch (error) { failure(res, error); }
};

