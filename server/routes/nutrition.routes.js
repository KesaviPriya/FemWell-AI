import { Router } from 'express';
import {
  getNutritionPlan,
  swapMeal,
  getTodayWater,
  updateWater,
  getWeeklyMacros
} from '../controllers/nutrition.controller.js';
import requireAuth from '../middleware/auth.middleware.js';

const router = Router();

// Require authentication for all nutrition operations
router.use(requireAuth);

router.get('/plan', getNutritionPlan);
router.post('/swap-meal', swapMeal);
router.get('/water', getTodayWater);
router.post('/water', updateWater);
router.get('/weekly', getWeeklyMacros);

export default router;
