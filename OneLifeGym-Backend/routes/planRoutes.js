import express from 'express';
import { authenticate, requireAdmin, requireManagerOrAdmin } from '../middleware/auth.js';
import { listPlans, createPlan, updatePlan } from '../controllers/planController.js';

const router = express.Router();
router.get('/public', listPlans);
router.use(authenticate);
router.get('/', requireManagerOrAdmin, listPlans);
router.post('/', requireAdmin, createPlan);
router.put('/:id', requireAdmin, updatePlan);
export default router;
