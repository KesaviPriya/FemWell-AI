import { Router } from 'express';
import {
  uploadReport,
  analyzeReport,
  getReports,
  getReportById,
  deleteReport,
  downloadReportAnalysis,
  shareReportWithDoctor
} from '../controllers/report.controller.js';
import requireAuth from '../middleware/auth.middleware.js';
import uploadSingle from '../middleware/upload.middleware.js';

const router = Router();

// Routes under requireAuth guard
router.post('/upload', requireAuth, uploadSingle('report'), uploadReport);
router.post('/analyze/:id', requireAuth, analyzeReport);
router.get('/', requireAuth, getReports);
router.get('/:id', requireAuth, getReportById);
router.delete('/:id', requireAuth, deleteReport);
router.get('/:id/download', requireAuth, downloadReportAnalysis);
router.post('/:id/share-doctor', requireAuth, shareReportWithDoctor);

export default router;
