import { Router } from 'express';
import {
  getSessions,
  createSession,
  getSessionMessages,
  sendMessage,
  deleteSession
} from '../controllers/chat.controller.js';
import requireAuth from '../middleware/auth.middleware.js';
import { geminiRateLimiter } from '../middleware/rateLimiter.middleware.js';

const router = Router();

// Apply requireAuth globally to chatbot operations
router.use(requireAuth);

router.get('/sessions', getSessions);
router.post('/sessions', createSession);
router.get('/sessions/:sessionId/messages', getSessionMessages);
router.post('/sessions/:sessionId/messages', geminiRateLimiter, sendMessage);
router.delete('/sessions/:sessionId', deleteSession);

export default router;
