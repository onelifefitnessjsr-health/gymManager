import express from 'express';
import {updateGymName, createManager, inviteManager, pendingUserApprovalRequestData, pendingEvents, approveUser, rejectUser} from '../controllers/adminController.js';
import { authenticate, requireAdmin, requireManagerOrAdmin } from '../middleware/auth.js';

const router = express.Router();

// Update gym name (Admin only)
router.put('/update-gym-name', authenticate, requireAdmin, updateGymName);

router.post('/managers', authenticate, requireAdmin, createManager);
router.post('/invite-manager', authenticate, requireAdmin, inviteManager);

// Pending Approvals data
router.get('/pending-user-approvals', authenticate, requireManagerOrAdmin, pendingUserApprovalRequestData);
router.get('/pending-events', authenticate, requireManagerOrAdmin, pendingEvents);

// Approve a pending request
router.post('/approve-user/:userId', authenticate, requireManagerOrAdmin, approveUser);

// Reject user (Admin only)
router.post('/reject-user/:userId', authenticate, requireAdmin, rejectUser);

export default router;

