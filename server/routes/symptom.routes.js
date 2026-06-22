import { Router } from 'express';
import {
  logSymptoms,
  getSymptomHistory,
  getSymptomLibrary,
  getSymptomTrends
} from '../controllers/symptom.controller.js';
import requireAuth from '../middleware/auth.middleware.js';

const router = Router();

// Routes under requireAuth guard
router.post('/log', requireAuth, logSymptoms);
router.get('/history', requireAuth, getSymptomHistory);
router.get('/trends', requireAuth, getSymptomTrends);
router.get('/library', requireAuth, getSymptomLibrary);

export default router;
