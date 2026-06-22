import { Router } from 'express';
import {
  createEntry,
  getEntries,
  getEntryById,
  updateEntry,
  deleteEntry,
  triggerAISummary
} from '../controllers/journal.controller.js';
import requireAuth from '../middleware/auth.middleware.js';

const router = Router();

// Routes under requireAuth guard
router.post('/', requireAuth, createEntry);
router.get('/', requireAuth, getEntries);
router.get('/:id', requireAuth, getEntryById);
router.put('/:id', requireAuth, updateEntry);
router.delete('/:id', requireAuth, deleteEntry);
router.post('/:id/ai-summary', requireAuth, triggerAISummary);

export default router;
