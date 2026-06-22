import { Router } from 'express';
import {
  getPatients,
  getPatientProfile,
  getPatientAssessments,
  getPatientReports,
  addConsultationNote,
  getRiskAlerts,
  verifyAssessment,
  getDoctorDashboard
} from '../controllers/doctor.controller.js';
import requireAuth from '../middleware/auth.middleware.js';
import requireRole from '../middleware/role.middleware.js';

const router = Router();

// Apply requireAuth and requireRole('doctor') globally to these routes
router.use(requireAuth);
router.use(requireRole('doctor'));

router.get('/patients', getPatients);
router.get('/patients/:id', getPatientProfile);
router.get('/patients/:id/assessments', getPatientAssessments);
router.get('/patients/:id/reports', getPatientReports);
router.post('/patients/:id/notes', addConsultationNote);
router.get('/risk-alerts', getRiskAlerts);
router.get('/dashboard', getDoctorDashboard);
router.put('/verify-patient/:assessmentId', verifyAssessment);

export default router;
