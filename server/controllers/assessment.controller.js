import Assessment from '../models/Assessment.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import calculateUserHealthScore from '../services/ai/healthScoreCalculator.js';
import RiskScoringEngine from '../services/explainableAI/RiskScoringEngine.service.js';
import EmergencyFlagDetector from '../services/explainableAI/EmergencyFlagDetector.service.js';
import ExplainabilityService from '../services/explainableAI/ExplainabilityService.service.js';
import SymptomLog from '../models/SymptomLog.js';
import CycleLog from '../models/CycleLog.js';
import MoodLog from '../models/MoodLog.js';
import Report from '../models/Report.js';
import { sendEmail } from '../services/email/emailService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

// Load question banks
import pcosQuestions from '../data/questions/pcos.questions.js';
import pcodQuestions from '../data/questions/pcod.questions.js';
import thyroidQuestions from '../data/questions/thyroid.questions.js';
import fibroidsQuestions from '../data/questions/fibroids.questions.js';
import endometriosisQuestions from '../data/questions/endometriosis.questions.js';
import endometrialCancerQuestions from '../data/questions/endometrialCancer.questions.js';
import cervicalQuestions from '../data/questions/cervical.questions.js';

const QUESTION_BANK = {
  PCOS: pcosQuestions,
  PCOD: pcodQuestions,
  HYPOTHYROIDISM: thyroidQuestions,
  HYPERTHYROIDISM: thyroidQuestions,
  UTERINE_FIBROIDS: fibroidsQuestions,
  ENDOMETRIOSIS: endometriosisQuestions,
  ENDOMETRIAL_CANCER: endometrialCancerQuestions,
  CERVICAL: cervicalQuestions,
  CERVICAL_CANCER: cervicalQuestions,
  ENDOMETRIAL: endometrialCancerQuestions,
  GENERAL: pcosQuestions // Fallback general
};

/**
 * Fetch question sets by conditionType.
 */
export const getQuestions = async (req, res, next) => {
  const { conditionType } = req.params;
  const upper = conditionType.toUpperCase();

  const questions = QUESTION_BANK[upper];
  if (!questions) {
    return res.status(404).json(
      errorResponse('Condition question bank not found.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  res.status(200).json(successResponse('Questions retrieved.', questions));
};

/**
 * Helper to package full user history logs for Health Score recalculations.
 */
const compileHistoryPayload = async (userId) => {
  const user = await User.findById(userId);
  const assessments = await Assessment.find({ userId });
  const symptoms = await SymptomLog.find({ userId }).sort({ date: -1 }).limit(10);
  const cycles = await CycleLog.find({ userId }).sort({ cycleStartDate: -1 }).limit(5);
  const mood = await MoodLog.find({ userId }).sort({ date: -1 }).limit(10);
  const reports = await Report.find({ userId });

  return {
    assessments,
    symptoms: symptoms.flatMap((s) => s.symptoms),
    cycles,
    mood,
    reports,
    userProfile: user
  };
};

/**
 * Submit answers and run assessment calculation.
 */
export const submitAssessment = async (req, res, next) => {
  const { conditionType, answers } = req.body;
  const userId = req.user.id;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json(errorResponse('User not found.', ERROR_CODES.USER_NOT_FOUND));
    }

    logger.info(`[Assessment] Submitting ${conditionType} screening for user: ${userId}`);

    // Call modular explainable AI scoring pipeline
    const scoringResult = await RiskScoringEngine.calculateRisk(conditionType, answers, userId);
    const emergencyResult = EmergencyFlagDetector.check(conditionType, answers);
    const result = await ExplainabilityService.explain(scoringResult, answers, conditionType);

    const symptoms = answers
      .filter((a) => a.answer === true || a.answer === 'yes' || (typeof a.answer === 'number' && a.answer > 5))
      .map((a) => a.questionText.slice(0, 50));

    // Save to Database
    const assessment = await Assessment.create({
      userId,
      conditionType,
      answers,
      riskScore: result.riskScore,
      riskLevel: result.riskLevel,
      symptoms,
      triggerFactors: result.featureImportance.map((f) => f.factor),
      aiExplanation: result.aiExplanation,
      aiRecommendations: result.aiRecommendations,
      featureImportance: result.featureImportance,
      confidence: result.confidence,
      modelVersion: result.modelVersion,
      breakdown: result.breakdown,
      emergencyFlag: emergencyResult,
      citation: result.citation,
      totalPossiblePoints: result.totalPossiblePoints,
      totalEarnedPoints: result.totalEarnedPoints,
      sharedWithDoctor: !!user.linkedDoctor
    });

    // Create Notification
    await Notification.create({
      userId,
      type: 'ASSESSMENT_COMPLETED',
      message: `Your ${conditionType} risk screening is ready. Calculated level: ${result.riskLevel}.`
    });

    // Recalculate Health Score
    const historyPayload = await compileHistoryPayload(userId);
    const updatedScore = await calculateUserHealthScore(userId, historyPayload);
    
    // Link health score reference to User if needed
    if (!user.healthScore) {
      user.healthScore = updatedScore._id;
      await user.save();
    }

    // High risk notification & email alerts
    if (result.riskLevel === 'HIGH' || result.riskLevel === 'CRITICAL' || emergencyResult.triggered) {
      await Notification.create({
        userId,
        type: 'HIGH_RISK_DETECTED',
        message: emergencyResult.triggered
          ? `⚠️ Critical Warning: ${emergencyResult.message}`
          : `⚠️ High risk index detected for ${conditionType}. Consult your clinician.`
      });

      // Send email alert in background
      const url = `${process.env.CLIENT_URL || 'http://localhost:5173'}/assessment/result/${assessment._id}`;
      sendEmail({
        to: user.email,
        subject: emergencyResult.triggered
          ? `⚠️ Critical Health Alert: Action Required for ${conditionType}`
          : `⚠️ Health Alert: High Risk Detected for ${conditionType}`,
        templateName: 'highRiskAlert',
        replacements: { 
          condition: conditionType, 
          riskLevel: emergencyResult.triggered ? 'CRITICAL (EMERGENCY)' : result.riskLevel, 
          riskScore: result.riskScore.toString(), 
          url 
        }
      });
    }

    res.status(201).json(
      successResponse('Assessment processed and health score updated.', {
        assessment,
        healthScore: updatedScore.overallScore
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Get assessment screening history logs.
 */
export const getHistory = async (req, res, next) => {
  try {
    const history = await Assessment.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(successResponse('Assessment history retrieved.', history));
  } catch (err) {
    next(err);
  }
};

/**
 * Get single assessment by id.
 */
export const getAssessmentById = async (req, res, next) => {
  try {
    const assessment = await Assessment.findOne({ _id: req.params.id, userId: req.user.id });
    if (!assessment) {
      return res.status(404).json(
        errorResponse('Assessment record not found.', ERROR_CODES.ASSESSMENT_NOT_FOUND)
      );
    }
    res.status(200).json(successResponse('Assessment details retrieved.', assessment));
  } catch (err) {
    next(err);
  }
};

/**
 * Share assessment with linked doctor.
 */
export const shareWithDoctor = async (req, res, next) => {
  try {
    const assessment = await Assessment.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { sharedWithDoctor: true },
      { new: true }
    );

    if (!assessment) {
      return res.status(404).json(
        errorResponse('Assessment record not found.', ERROR_CODES.ASSESSMENT_NOT_FOUND)
      );
    }

    res.status(200).json(successResponse('Assessment shared with doctor successfully.', assessment));
  } catch (err) {
    next(err);
  }
};

/**
 * Get unique latest risk level per condition.
 */
export const getRiskSummary = async (req, res, next) => {
  try {
    const assessments = await Assessment.find({ userId: req.user.id }).sort({ createdAt: -1 });
    
    const latestRisks = {};
    const seen = new Set();

    assessments.forEach((a) => {
      if (!seen.has(a.conditionType)) {
        seen.add(a.conditionType);
        latestRisks[a.conditionType] = {
          riskScore: a.riskScore,
          riskLevel: a.riskLevel,
          date: a.createdAt
        };
      }
    });

    res.status(200).json(successResponse('Condition risk summaries compiled.', latestRisks));
  } catch (err) {
    next(err);
  }
};

/**
 * Get latest assessment for a condition.
 */
export const getLatestAssessment = async (req, res, next) => {
  const { conditionType } = req.params;
  try {
    const assessment = await Assessment.findOne({
      userId: req.user.id,
      conditionType: conditionType.toUpperCase()
    }).sort({ createdAt: -1 });

    if (!assessment) {
      return res.status(404).json(
        errorResponse('No assessment found for this condition.', ERROR_CODES.ASSESSMENT_NOT_FOUND)
      );
    }

    res.status(200).json(successResponse('Latest assessment retrieved.', assessment));
  } catch (err) {
    next(err);
  }
};
