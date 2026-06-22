import { Router } from 'express';
import {
  logCycle,
  getCycleHistory,
  predictNextCycle,
  getCycleAnalytics,
  deleteCycleEntry
} from '../controllers/cycle.controller.js';
import requireAuth from '../middleware/auth.middleware.js';

const router = Router();

// Routes under requireAuth guard
router.post('/log', requireAuth, logCycle);
router.get('/history', requireAuth, getCycleHistory);
router.get('/predict', requireAuth, predictNextCycle);
router.get('/analytics', requireAuth, getCycleAnalytics);
router.delete('/:id', requireAuth, deleteCycleEntry);

export default router;
