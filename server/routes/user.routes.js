import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  uploadAvatar,
  deactivateAccount,
  getHealthScore,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  getHealthPassportData,
  downloadHealthPassportPDF,
  getDashboardSummary
} from '../controllers/user.controller.js';
import requireAuth from '../middleware/auth.middleware.js';
import uploadSingle from '../middleware/upload.middleware.js';

const router = Router();

// Profile operations
router.get('/profile', requireAuth, getProfile);
router.put('/profile', requireAuth, updateProfile);
router.put('/profile/avatar', requireAuth, uploadSingle('avatar'), uploadAvatar);
router.delete('/account', requireAuth, deactivateAccount);

// Health Score & Dashboard aggregates
router.get('/health-score', requireAuth, getHealthScore);
router.get('/dashboard-summary', requireAuth, getDashboardSummary);

// Health Passport Compilation & Stream downloads
router.get('/health-passport', requireAuth, getHealthPassportData);
router.get('/health-passport/download', requireAuth, downloadHealthPassportPDF);

// Notification operations
router.get('/notifications', requireAuth, getNotifications);
router.put('/notifications/read-all', requireAuth, markAllNotificationsRead);
router.put('/notifications/:id/read', requireAuth, markNotificationRead);
router.delete('/notifications/:id', requireAuth, deleteNotification);

export default router;
