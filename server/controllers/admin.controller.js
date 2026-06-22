import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Assessment from '../models/Assessment.js';
import Report from '../models/Report.js';
import mongoose from 'mongoose';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

/**
 * Fetch all platform users (paginated).
 */
export const getUsers = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 15;
  const skip = (page - 1) * limit;
  const roleFilter = req.query.role || null;

  try {
    const query = {};
    if (roleFilter) query.role = roleFilter;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password -refreshTokens')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json(
      successResponse('User management list retrieved.', users, {
        page,
        limit,
        total
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Modify user role (user, doctor, admin).
 */
export const changeUserRole = async (req, res, next) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['user', 'doctor', 'admin'].includes(role)) {
    return res.status(400).json(
      errorResponse('Invalid role specified.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json(errorResponse('User not found.', ERROR_CODES.USER_NOT_FOUND));
    }

    user.role = role;
    await user.save();

    // If changing to doctor, initialize doctor profile if not exists
    if (role === 'doctor') {
      const existing = await DoctorProfile.findOne({ userId: id });
      if (!existing) {
        await DoctorProfile.create({
          userId: id,
          specialization: 'General Gynecology',
          licenseNumber: `PENDING-${id.slice(-6).toUpperCase()}`,
          hospital: 'Pending Setup',
          yearsOfExperience: 0
        });
      }
    }

    res.status(200).json(successResponse(`User role changed to ${role} successfully.`, user));
  } catch (err) {
    next(err);
  }
};

/**
 * Soft deactivate a user account.
 */
export const deactivateUser = async (req, res, next) => {
  const { id } = req.params;

  try {
    const user = await User.findByIdAndUpdate(id, { isActive: false, refreshTokens: [] }, { new: true });
    if (!user) {
      return res.status(404).json(errorResponse('User not found.', ERROR_CODES.USER_NOT_FOUND));
    }
    res.status(200).json(successResponse('User account deactivated successfully.', user));
  } catch (err) {
    next(err);
  }
};

/**
 * Get pending doctor accounts.
 */
export const getPendingDoctors = async (req, res, next) => {
  try {
    const pending = await DoctorProfile.find({ isVerified: false }).populate(
      'userId',
      'name email avatar'
    );
    res.status(200).json(successResponse('Pending doctor accounts retrieved.', pending));
  } catch (err) {
    next(err);
  }
};

/**
 * Verify a doctor profile.
 */
export const verifyDoctor = async (req, res, next) => {
  const { id } = req.params; // ID of the DoctorProfile

  try {
    const profile = await DoctorProfile.findById(id);
    if (!profile) {
      return res.status(404).json(
        errorResponse('Doctor profile not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    profile.isVerified = true;
    await profile.save();

    // Ensure the associated user has the doctor role
    await User.findByIdAndUpdate(profile.userId, { role: 'doctor' });

    res.status(200).json(successResponse('Doctor account verified successfully.', profile));
  } catch (err) {
    next(err);
  }
};

/**
 * List all critical risk assessments.
 */
export const getCriticalAssessments = async (req, res, next) => {
  try {
    const critical = await Assessment.find({ riskLevel: 'CRITICAL' })
      .populate('userId', 'name email avatar')
      .sort({ createdAt: -1 });

    res.status(200).json(successResponse('Critical risk alerts retrieved.', critical));
  } catch (err) {
    next(err);
  }
};

/**
 * Get service connectivity metrics (System health).
 */
export const getSystemStatus = async (req, res, next) => {
  const status = {
    database: mongoose.connection.readyState === 1 ? 'CONNECTED' : 'DISCONNECTED',
    openai: !!process.env.OPENAI_API_KEY,
    gemini: !!process.env.GEMINI_API_KEY,
    pinecone: !!process.env.PINECONE_API_KEY,
    cloudinary: !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY),
    emailSMTP: !!(process.env.EMAIL_USER && process.env.EMAIL_PASSWORD),
    uptime: process.uptime()
  };
  res.status(200).json(successResponse('System service status retrieved.', status));
};

/**
 * Aggregate platform-wide statistics.
 */
export const getPlatformAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAssessments = await Assessment.countDocuments();
    const totalReports = await Report.countDocuments();

    // Risk Level distribution across platform
    const riskDistribution = await Assessment.aggregate([
      {
        $group: {
          _id: '$riskLevel',
          count: { $sum: 1 }
        }
      }
    ]);

    // Format risk distribution
    const formattedRiskDist = {
      LOW: 0,
      MODERATE: 0,
      HIGH: 0,
      CRITICAL: 0
    };
    riskDistribution.forEach((item) => {
      if (item._id in formattedRiskDist) {
        formattedRiskDist[item._id] = item.count;
      }
    });

    // Registrations timeline (past 30 days)
    const registrationsTimeline = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json(
      successResponse('Platform-wide analytical statistics loaded.', {
        totalUsers,
        totalAssessments,
        totalReports,
        riskDistribution: formattedRiskDist,
        registrationsTimeline
      })
    );
  } catch (err) {
    next(err);
  }
};
