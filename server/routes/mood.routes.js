import { Router } from 'express';
import { logMood, getMoodHistory, getMoodPatterns } from '../controllers/mood.controller.js';
import requireAuth from '../middleware/auth.middleware.js';

const router = Router();

// Routes under requireAuth guard
router.post('/log', requireAuth, logMood);
router.get('/history', requireAuth, getMoodHistory);
router.get('/patterns', requireAuth, getMoodPatterns);

export default router;
