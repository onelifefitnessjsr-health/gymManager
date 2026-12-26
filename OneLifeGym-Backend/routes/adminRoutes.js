import express from 'express';
import {updateGymName, createManager, inviteManager, pendingUserApprovalRequestData, pendingEvents, approveUser, rejectUser} from '../controllers/adminController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Update gym name (Admin only)
router.put('/update-gym-name', authenticate, requireAdmin, updateGymName);

router.post('/managers', authenticate, requireAdmin, createManager);
router.post('/invite-manager', authenticate, requireAdmin, inviteManager);

// Pending Approvals data (Admin only)
router.get('/pending-user-approvals', authenticate, requireAdmin, pendingUserApprovalRequestData);
router.get('/pending-events', authenticate, requireAdmin, pendingEvents);

// Approve a pending request (Admin only)
router.post('/approve-user/:userId', authenticate, requireAdmin, approveUser);

// Reject user (Admin only)
router.post('/reject-user/:userId', authenticate, requireAdmin, rejectUser);

export default router;

