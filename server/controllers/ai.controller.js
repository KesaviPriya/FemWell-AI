import User from '../models/User.js';
import Assessment from '../models/Assessment.js';
import Report from '../models/Report.js';
import SymptomLog from '../models/SymptomLog.js';
import CycleLog from '../models/CycleLog.js';
import MoodLog from '../models/MoodLog.js';
import HealthScore from '../models/HealthScore.js';

// Services
import { analyzeSymptoms } from '../services/ai/symptomAnalyzer.js';
import { getPersonalizedRecommendations } from '../services/ai/recommendationEngine.js';
import { generateHealthForecast } from '../services/ai/healthForecast.js';
import { generateDigitalTwin } from '../services/ai/digitalTwin.js';
import { generateDeepExplanation } from '../services/ai/explainabilityEngine.js';
import { retrieveAnswer } from '../services/rag/knowledgeRetriever.js';

import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

/**
 * Helper to compile user logs for Health Score updates.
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
 * Free-text symptom checking.
 */
export const checkSymptoms = async (req, res, next) => {
  const { symptomText } = req.body;
  if (!symptomText) {
    return res.status(400).json(
      errorResponse('Symptom text description is required.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  try {
    const analysis = await analyzeSymptoms(symptomText);
    res.status(200).json(successResponse('Symptom analysis completed.', analysis));
  } catch (err) {
    next(err);
  }
};

/**
 * Personalized recommendations.
 */
export const getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const history = await compileHistoryPayload(userId);
    const score = await HealthScore.findOne({ userId });

    const userState = {
      assessments: history.assessments,
      symptoms: history.symptoms,
      cycleRegular: history.cycles.length > 0 ? history.cycles[0].isRegular : true,
      bmi: history.userProfile.BMI || 22
    };

    const recommendations = await getPersonalizedRecommendations(userState);
    res.status(200).json(successResponse('Personalized recommendations loaded.', { recommendations }));
  } catch (err) {
    next(err);
  }
};

/**
 * 3-Month health forecast.
 */
export const getHealthForecast = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const history = await compileHistoryPayload(userId);
    const forecast = await generateHealthForecast(history);
    
    res.status(200).json(successResponse('Health forecast generated.', forecast));
  } catch (err) {
    next(err);
  }
};

/**
 * Generate/retrieve user's Digital Twin profile.
 */
export const getDigitalTwin = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    const score = await HealthScore.findOne({ userId }) || {};
    const history = await compileHistoryPayload(userId);

    const twinPayload = {
      user,
      score,
      assessments: history.assessments,
      symptoms: history.symptoms,
      cycles: history.cycles
    };

    const twin = await generateDigitalTwin(twinPayload);
    res.status(200).json(successResponse('Digital Twin profile compiled.', twin));
  } catch (err) {
    next(err);
  }
};

/**
 * Deep explainability for a specific assessment.
 */
export const explainAssessment = async (req, res, next) => {
  const { assessmentId } = req.params;

  try {
    const assessment = await Assessment.findOne({ _id: assessmentId, userId: req.user.id });
    if (!assessment) {
      return res.status(404).json(
        errorResponse('Assessment record not found.', ERROR_CODES.ASSESSMENT_NOT_FOUND)
      );
    }

    const explanation = await generateDeepExplanation(assessment);
    res.status(200).json(successResponse('Assessment explainability loaded.', explanation));
  } catch (err) {
    next(err);
  }
};

/**
 * RAG-powered medical literature search.
 */
export const researchSearch = async (req, res, next) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json(
      errorResponse('Search query is required.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  try {
    const ragResult = await retrieveAnswer(query);
    res.status(200).json(successResponse('RAG search completed.', ragResult));
  } catch (err) {
    next(err);
  }
};

/**
 * Plain-language explanation of a processed report.
 */
export const explainReport = async (req, res, next) => {
  const { reportId } = req.params;

  try {
    const report = await Report.findOne({ _id: reportId, userId: req.user.id });
    if (!report) {
      return res.status(404).json(
        errorResponse('Report record not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    res.status(200).json(
      successResponse('Report plain-language interpretation loaded.', {
        interpretation: report.aiInterpretation,
        insights: report.aiInsights,
        flaggedParameters: report.flaggedParameters
      })
    );
  } catch (err) {
    next(err);
  }
};
