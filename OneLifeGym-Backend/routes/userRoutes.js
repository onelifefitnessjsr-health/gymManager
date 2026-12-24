import express from 'express';
import { getUserDetails, getUserSubscriptions } from '../controllers/userController.js';
import { requireMemberPortal } from '../middleware/memberPortal.js';

const router = express.Router();
router.use(requireMemberPortal);


router.post('/profile', getUserDetails);

router.post('/subscriptions', getUserSubscriptions);

export default router;
