import DoctorProfile from '../models/DoctorProfile.js';
import User from '../models/User.js';
import Assessment from '../models/Assessment.js';
import Report from '../models/Report.js';
import ConsultationNote from '../models/ConsultationNote.js';
import Notification from '../models/Notification.js';
import { sendEmail } from '../services/email/emailService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

/**
 * Middleware helper to check if patient is assigned to the doctor.
 */
const checkPatientAssignment = async (doctorUserId, patientId) => {
  const profile = await DoctorProfile.findOne({ userId: doctorUserId });
  if (!profile) return { authorized: false, profile: null };

  const isAssigned = profile.patients.some(
    (p) => p.userId.toString() === patientId.toString()
  );
  return { authorized: isAssigned, profile };
};

/**
 * Get all assigned patients.
 */
export const getPatients = async (req, res, next) => {
  try {
    const profile = await DoctorProfile.findOne({ userId: req.user.id }).populate(
      'patients.userId',
      'name email dateOfBirth avatar linkedDoctor'
    );

    if (!profile) {
      return res.status(403).json(
        errorResponse('Doctor profile not found.', ERROR_CODES.AUTH_FORBIDDEN)
      );
    }

    const patientList = profile.patients.map((p) => p.userId);
    res.status(200).json(successResponse('Assigned patients retrieved.', patientList));
  } catch (err) {
    next(err);
  }
};

/**
 * Get assigned patient profile by id.
 */
export const getPatientProfile = async (req, res, next) => {
  const patientId = req.params.id;

  try {
    const { authorized } = await checkPatientAssignment(req.user.id, patientId);
    if (!authorized) {
      return res.status(403).json(
        errorResponse(
          'Access forbidden. Patient is not assigned to you.',
          ERROR_CODES.AUTH_FORBIDDEN
        )
      );
    }

    const patient = await User.findById(patientId).select('-password -refreshTokens');
    res.status(200).json(successResponse('Patient profile retrieved.', patient));
  } catch (err) {
    next(err);
  }
};

/**
 * Get patient assessments.
 */
export const getPatientAssessments = async (req, res, next) => {
  const patientId = req.params.id;

  try {
    const { authorized } = await checkPatientAssignment(req.user.id, patientId);
    if (!authorized) {
      return res.status(403).json(
        errorResponse(
          'Access forbidden. Patient is not assigned to you.',
          ERROR_CODES.AUTH_FORBIDDEN
        )
      );
    }

    const assessments = await Assessment.find({ userId: patientId }).sort({ createdAt: -1 });
    res.status(200).json(successResponse('Patient assessments retrieved.', assessments));
  } catch (err) {
    next(err);
  }
};

/**
 * Get patient reports.
 */
export const getPatientReports = async (req, res, next) => {
  const patientId = req.params.id;

  try {
    const { authorized } = await checkPatientAssignment(req.user.id, patientId);
    if (!authorized) {
      return res.status(403).json(
        errorResponse(
          'Access forbidden. Patient is not assigned to you.',
          ERROR_CODES.AUTH_FORBIDDEN
        )
      );
    }

    const reports = await Report.find({ userId: patientId }).sort({ uploadedAt: -1 });
    res.status(200).json(successResponse('Patient reports retrieved.', reports));
  } catch (err) {
    next(err);
  }
};

/**
 * Add a consultation note for patient.
 */
export const addConsultationNote = async (req, res, next) => {
  const patientId = req.params.id;
  const { clinicalNotes, diagnosis, recommendations, followUpDate, isPrivate } = req.body;

  try {
    const { authorized, profile } = await checkPatientAssignment(req.user.id, patientId);
    if (!authorized) {
      return res.status(403).json(
        errorResponse(
          'Access forbidden. Patient is not assigned to you.',
          ERROR_CODES.AUTH_FORBIDDEN
        )
      );
    }

    const note = await ConsultationNote.create({
      doctorId: profile._id,
      patientId,
      clinicalNotes,
      diagnosis,
      recommendations: recommendations || [],
      followUpDate,
      isPrivate: !!isPrivate
    });

    res.status(201).json(successResponse('Consultation note added successfully.', note));
  } catch (err) {
    next(err);
  }
};

/**
 * Get high-risk alerts for assigned patients.
 */
export const getRiskAlerts = async (req, res, next) => {
  try {
    const profile = await DoctorProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(403).json(
        errorResponse('Doctor profile not found.', ERROR_CODES.AUTH_FORBIDDEN)
      );
    }

    const patientIds = profile.patients.map((p) => p.userId);
    
    // Find high or critical assessments for these patients
    const alerts = await Assessment.find({
      userId: { $in: patientIds },
      riskLevel: { $in: ['HIGH', 'CRITICAL'] }
    })
      .populate('userId', 'name email avatar')
      .sort({ createdAt: -1 });

    res.status(200).json(successResponse('Patient risk alerts compiled.', alerts));
  } catch (err) {
    next(err);
  }
};

/**
 * Verify / review and endorse a patient's assessment.
 */
export const verifyAssessment = async (req, res, next) => {
  const { assessmentId } = req.params;
  const { notes } = req.body;

  try {
    const assessment = await Assessment.findById(assessmentId);
    if (!assessment) {
      return res.status(404).json(
        errorResponse('Assessment record not found.', ERROR_CODES.ASSESSMENT_NOT_FOUND)
      );
    }

    // Verify patient assignment
    const { authorized } = await checkPatientAssignment(req.user.id, assessment.userId);
    if (!authorized) {
      return res.status(403).json(
        errorResponse(
          'Access forbidden. Patient is not assigned to you.',
          ERROR_CODES.AUTH_FORBIDDEN
        )
      );
    }

    assessment.reviewedByDoctor = true;
    assessment.doctorNotes = notes || '';
    await assessment.save();

    // Notify patient
    await Notification.create({
      userId: assessment.userId,
      type: 'DOCTOR_REVIEWED',
      message: `Dr. has reviewed your ${assessment.conditionType} assessment and added comments.`
    });

    const user = await User.findById(assessment.userId);
    const doctorUser = await User.findById(req.user.id);
    if (user && doctorUser) {
      const url = `${process.env.CLIENT_URL || 'http://localhost:5173'}/assessment/result/${assessment._id}`;
      sendEmail({
        to: user.email,
        subject: 'Your Assessment Has Been Reviewed by Dr. ' + doctorUser.name,
        templateName: 'doctorReview',
        replacements: { doctorName: doctorUser.name, condition: assessment.conditionType, doctorNotes: notes || '', url }
      });
    }

    res.status(200).json(successResponse('Assessment verified and reviewed.', assessment));
  } catch (err) {
    next(err);
  }
};

/**
 * Doctor Dashboard Summary.
 */
export const getDoctorDashboard = async (req, res, next) => {
  try {
    const profile = await DoctorProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(403).json(
        errorResponse('Doctor profile not found.', ERROR_CODES.AUTH_FORBIDDEN)
      );
    }

    const patientIds = profile.patients.map((p) => p.userId);
    
    const patientsCount = patientIds.length;
    
    const highRiskCount = await Assessment.countDocuments({
      userId: { $in: patientIds },
      riskLevel: { $in: ['HIGH', 'CRITICAL'] }
    });

    const recentNotes = await ConsultationNote.find({ doctorId: profile._id })
      .populate('patientId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json(
      successResponse('Doctor dashboard metrics compiled.', {
        patientsCount,
        highRiskCount,
        recentNotes
      })
    );
  } catch (err) {
    next(err);
  }
};
