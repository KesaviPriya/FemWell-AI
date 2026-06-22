import { Router } from 'express';
import {
  getFitnessPlan,
  toggleExerciseComplete,
  logActivity,
  getActivityHistory,
  getActivityHeatmap
} from '../controllers/fitness.controller.js';
import requireAuth from '../middleware/auth.middleware.js';

const router = Router();

// Require authentication for all fitness operations
router.use(requireAuth);

router.get('/plan', getFitnessPlan);
router.post('/workout/toggle', toggleExerciseComplete);
router.post('/activity', logActivity);
router.get('/activity/history', getActivityHistory);
router.get('/activity/heatmap', getActivityHeatmap);

export default router;
