import { Router } from 'express';
import {
  getConditions,
  getConditionByKey,
  searchKnowledge,
  getFaq
} from '../controllers/knowledge.controller.js';
import requireAuth from '../middleware/auth.middleware.js';

const router = Router();

// Public routes for education accessibility
router.get('/conditions', getConditions);
router.get('/faq', getFaq);
router.get('/:condition', getConditionByKey);

// Authenticated search
router.post('/search', requireAuth, searchKnowledge);

export default router;
