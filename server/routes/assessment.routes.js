import { Router } from 'express';
import {
  getQuestions,
  submitAssessment,
  getHistory,
  getAssessmentById,
  shareWithDoctor,
  getRiskSummary,
  getLatestAssessment
} from '../controllers/assessment.controller.js';
import requireAuth from '../middleware/auth.middleware.js';
import { submitAssessmentValidator } from '../validators/assessment.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

// Routes under requireAuth guard
router.get('/questions/:conditionType', requireAuth, getQuestions);
router.post('/submit', requireAuth, submitAssessmentValidator, validate, submitAssessment);
router.get('/history', requireAuth, getHistory);
router.get('/summary', requireAuth, getRiskSummary);
router.get('/latest/:conditionType', requireAuth, getLatestAssessment);
router.get('/:id', requireAuth, getAssessmentById);
router.put('/:id/share-doctor', requireAuth, shareWithDoctor);

export default router;
