import User from '../models/User.js';
import HealthScore from '../models/HealthScore.js';
import Assessment from '../models/Assessment.js';
import Report from '../models/Report.js';
import HealthJournal from '../models/HealthJournal.js';
import SymptomLog from '../models/SymptomLog.js';
import CycleLog from '../models/CycleLog.js';
import Notification from '../models/Notification.js';
import { uploadFile } from '../services/cloudinary/cloudinaryService.js';
import { generateHealthPassportPDF } from '../services/pdf/healthPassportGenerator.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

/**
 * Get full user profile.
 */
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password -refreshTokens')
      .populate('linkedDoctor', 'specialization hospital');
      
    if (!user) {
      return res.status(404).json(errorResponse('User profile not found.', ERROR_CODES.USER_NOT_FOUND));
    }
    
    res.status(200).json(successResponse('User profile retrieved.', user));
  } catch (err) {
    next(err);
  }
};

/**
 * Update user profile.
 */
export const updateProfile = async (req, res, next) => {
  const { dateOfBirth, bloodGroup, weight, height } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json(errorResponse('User not found.', ERROR_CODES.USER_NOT_FOUND));
    }

    if (dateOfBirth) user.dateOfBirth = new Date(dateOfBirth);
    if (bloodGroup !== undefined) user.bloodGroup = bloodGroup;
    if (weight) user.weight = weight;
    if (height) user.height = height;

    await user.save();
    
    // Return updated user (excluding secrets)
    const updated = await User.findById(req.user.id).select('-password -refreshTokens');
    res.status(200).json(successResponse('Profile updated successfully.', updated));
  } catch (err) {
    next(err);
  }
};

/**
 * Upload profile photo/avatar.
 */
export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json(errorResponse('No avatar file uploaded.', ERROR_CODES.VALIDATION_ERROR));
    }

    const { fileUrl } = await uploadFile(req.file.path);
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: fileUrl },
      { new: true }
    ).select('-password -refreshTokens');

    res.status(200).json(successResponse('Avatar updated successfully.', user));
  } catch (err) {
    next(err);
  }
};

/**
 * Soft delete/deactivate user account.
 */
export const deactivateAccount = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { isActive: false, refreshTokens: [] });
    res.clearCookie('refreshToken');
    res.status(200).json(successResponse('Account has been deactivated successfully.'));
  } catch (err) {
    next(err);
  }
};

/**
 * Get current health score.
 */
export const getHealthScore = async (req, res, next) => {
  try {
    const score = await HealthScore.findOne({ userId: req.user.id });
    if (!score) {
      return res.status(200).json(
        successResponse('No health score calculated yet. Complete an assessment or upload a report.', {
          overallScore: 100,
          categoryScores: { hormonal: 100, reproductive: 100, metabolic: 100, mentalWellness: 100, lifestyle: 100 },
          riskFlags: [],
          trend: 'STABLE',
          history: []
        })
      );
    }
    res.status(200).json(successResponse('Health score retrieved.', score));
  } catch (err) {
    next(err);
  }
};

/**
 * Get user notifications.
 */
export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(successResponse('Notifications retrieved.', notifications));
  } catch (err) {
    next(err);
  }
};

/**
 * Mark notification as read.
 */
export const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json(errorResponse('Notification not found.', ERROR_CODES.VALIDATION_ERROR));
    }
    res.status(200).json(successResponse('Notification marked as read.', notification));
  } catch (err) {
    next(err);
  }
};

/**
 * Mark all notifications as read.
 */
export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.status(200).json(successResponse('All notifications marked as read.'));
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a notification.
 */
export const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!notification) {
      return res.status(404).json(errorResponse('Notification not found.', ERROR_CODES.VALIDATION_ERROR));
    }
    res.status(200).json(successResponse('Notification deleted.'));
  } catch (err) {
    next(err);
  }
};

/**
 * Retrieve consolidated health passport metadata.
 */
export const getHealthPassportData = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('-password -refreshTokens');
    const score = await HealthScore.findOne({ userId }) || {};
    const assessments = await Assessment.find({ userId }).sort({ createdAt: -1 });
    
    // Get unique latest assessment per conditionType
    const uniqueAssessments = [];
    const seen = new Set();
    assessments.forEach(a => {
      if (!seen.has(a.conditionType)) {
        seen.add(a.conditionType);
        uniqueAssessments.push(a);
      }
    });

    const symptoms = await SymptomLog.find({ userId }).sort({ date: -1 }).limit(10);
    const reports = await Report.find({ userId }).sort({ uploadedAt: -1 });

    res.status(200).json(
      successResponse('Health passport data compiled.', {
        user,
        score,
        assessments: uniqueAssessments,
        symptoms: symptoms.flatMap(s => s.symptoms),
        reports
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Download Health Passport A4 PDF.
 */
export const downloadHealthPassportPDF = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('-password -refreshTokens');
    const score = await HealthScore.findOne({ userId }) || {};
    const assessments = await Assessment.find({ userId }).sort({ createdAt: -1 });
    
    // Filter to unique latest assessment
    const uniqueAssessments = [];
    const seen = new Set();
    assessments.forEach(a => {
      if (!seen.has(a.conditionType)) {
        seen.add(a.conditionType);
        uniqueAssessments.push(a);
      }
    });

    const symptomsLog = await SymptomLog.find({ userId }).sort({ date: -1 }).limit(10);
    const symptoms = symptomsLog.flatMap(s => s.symptoms);
    const reports = await Report.find({ userId }).sort({ uploadedAt: -1 });

    // Set PDF response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=health_passport_${userId}.pdf`);

    // Stream PDF directly to client response
    generateHealthPassportPDF(res, {
      user,
      score,
      assessments: uniqueAssessments,
      symptoms,
      reports,
      doctorNotes: assessments.map(a => a.doctorNotes).filter(Boolean).join('\n')
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Aggregate all dashboard widget data in a single API call.
 */
export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId).select('name email role avatar');
    const score = await HealthScore.findOne({ userId }) || {
      overallScore: 100,
      categoryScores: { hormonal: 100, reproductive: 100, metabolic: 100, mentalWellness: 100, lifestyle: 100 },
      riskFlags: [],
      trend: 'STABLE'
    };

    const assessments = await Assessment.find({ userId }).sort({ createdAt: -1 }).limit(6);
    
    const reports = await Report.find({ userId }).sort({ uploadedAt: -1 }).limit(3);
    
    const recentJournal = await HealthJournal.findOne({ userId }).sort({ date: -1 });
    
    const symptoms = await SymptomLog.find({ userId }).sort({ date: -1 }).limit(1);
    
    const unreadNotificationsCount = await Notification.countDocuments({ userId, read: false });

    const latestCycle = await CycleLog.findOne({ userId }).sort({ cycleStartDate: -1 });

    res.status(200).json(
      successResponse('Dashboard summary compiled successfully.', {
        user,
        score,
        assessments,
        recentReports: reports,
        recentJournal,
        recentSymptoms: symptoms.length > 0 ? symptoms[0].symptoms : [],
        unreadNotificationsCount,
        latestCycle
      })
    );
  } catch (err) {
    next(err);
  }
};
