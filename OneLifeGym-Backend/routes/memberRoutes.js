import express from 'express';
import * as memberController from '../controllers/memberController.js';
import { authenticate, requireAdmin, requireManagerOrAdmin } from '../middleware/auth.js';
import { memberPhoto } from '../middleware/multer.js';
import { getBirthdaysThisMonth } from '../controllers/birthdayController.js';
import { limitRequests } from '../middleware/requestLimits.js';
import { photoProgress, searchPhotos, addPhoto } from '../controllers/managerPhotos.js';

const router = express.Router();

const managerOnly = (req, res, next) => req.user.role === 'manager' ? next() :
  res.status(403).json({ message: 'Manager access required.' });
router.get('/photos/progress', authenticate, managerOnly, photoProgress);
router.post('/photos/search', authenticate, managerOnly,
  limitRequests('photo-search', 20, 1, req => String(req.user.id)), searchPhotos);
router.post('/photos/add', authenticate, managerOnly, memberPhoto(3), addPhoto);

// Add new member (Admin only)
router.post('/add', authenticate, requireAdmin, memberPhoto(3), memberController.addMember);
router.get('/get-members', authenticate, requireAdmin, memberController.getMembers);
router.get('/recent', authenticate, requireAdmin, memberController.recentMembers);
router.get('/expired', authenticate, requireManagerOrAdmin, memberController.expiredSubscriptions);
router.post('/expiring-soon', authenticate, requireManagerOrAdmin, memberController.expiringSoon);

// Add search route 
router.get('/search', authenticate, requireAdmin, memberController.searchMembers);

// Birthdays route should be before the dynamic '/:id' route to avoid being captured as an id
router.get('/get-birthdays', authenticate, requireAdmin, getBirthdaysThisMonth);

router.get('/:id', authenticate, requireAdmin, memberController.getMemberById);
router.put('/:id', authenticate, requireAdmin, memberPhoto(3), memberController.updateMember);

// Subscription routes
router.post('/:userId/subscription', authenticate, requireAdmin, memberController.addSubscription);
router.get('/:userId/subscriptions', authenticate, requireAdmin, memberController.getSubscriptions);
router.put('/subscription/:subscriptionId', authenticate, requireAdmin, memberController.updateSubscription);
router.delete('/subscription/:subscriptionId', authenticate, requireAdmin, memberController.deleteSubscription);


export default router;
