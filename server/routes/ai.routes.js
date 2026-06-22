import { Router } from 'express';
import {
  checkSymptoms,
  getRecommendations,
  getHealthForecast,
  getDigitalTwin,
  explainAssessment,
  researchSearch,
  explainReport
} from '../controllers/ai.controller.js';
import requireAuth from '../middleware/auth.middleware.js';
import { aiRateLimiter } from '../middleware/rateLimiter.middleware.js';

const router = Router();

// Routes under requireAuth and rate-limiter
router.post('/symptom-check', requireAuth, aiRateLimiter, checkSymptoms);
router.post('/recommend', requireAuth, aiRateLimiter, getRecommendations);
router.post('/forecast', requireAuth, aiRateLimiter, getHealthForecast);
router.get('/digital-twin', requireAuth, aiRateLimiter, getDigitalTwin);
router.get('/explain/:assessmentId', requireAuth, aiRateLimiter, explainAssessment);
router.post('/research-search', requireAuth, aiRateLimiter, researchSearch);
router.get('/report-explain/:reportId', requireAuth, aiRateLimiter, explainReport);

export default router;
