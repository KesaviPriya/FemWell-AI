import { Router } from 'express';
import {
  getUsers,
  changeUserRole,
  deactivateUser,
  getPendingDoctors,
  verifyDoctor,
  getCriticalAssessments,
  getSystemStatus,
  getPlatformAnalytics
} from '../controllers/admin.controller.js';
import requireAuth from '../middleware/auth.middleware.js';
import requireRole from '../middleware/role.middleware.js';

const router = Router();

// Apply requireAuth and requireRole('admin') globally to these routes
router.use(requireAuth);
router.use(requireRole('admin'));

router.get('/users', getUsers);
router.put('/users/:id/role', changeUserRole);
router.put('/users/:id/deactivate', deactivateUser);
router.get('/analytics', getPlatformAnalytics);
router.get('/doctors/pending', getPendingDoctors);
router.put('/doctors/:id/verify', verifyDoctor);
router.get('/assessments/critical', getCriticalAssessments);
router.get('/system/status', getSystemStatus);

export default router;
