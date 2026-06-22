import SymptomLog from '../models/SymptomLog.js';
import User from '../models/User.js';
import Assessment from '../models/Assessment.js';
import CycleLog from '../models/CycleLog.js';
import MoodLog from '../models/MoodLog.js';
import Report from '../models/Report.js';
import calculateUserHealthScore from '../services/ai/healthScoreCalculator.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

// Pre-defined symptom library
const SYMPTOM_LIBRARY = [
  'Irregular periods',
  'Heavy menstrual bleeding',
  'Spotting between periods',
  'Pelvic cramps / pain',
  'Abdominal bloating',
  'Chronic fatigue',
  'Hair thinning / loss',
  'Severe acne',
  'Unexplained weight gain',
  'Unexplained weight loss',
  'Mood swings / Anxiety',
  'Hot flashes',
  'Cold intolerance',
  'Constipation',
  'Brain fog',
  'Insomnia'
];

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
 * Log daily symptoms (create or update for date).
 */
export const logSymptoms = async (req, res, next) => {
  const { date, symptoms, bodyArea, triggers } = req.body;
  const userId = req.user.id;

  try {
    const searchDate = date ? new Date(date) : new Date();
    // Normalize date to start of day
    searchDate.setHours(0, 0, 0, 0);
    const endDate = new Date(searchDate);
    endDate.setDate(endDate.getDate() + 1);

    let log = await SymptomLog.findOne({
      userId,
      date: { $gte: searchDate, $lt: endDate }
    });

    if (log) {
      log.symptoms = symptoms || [];
      if (bodyArea) log.bodyArea = bodyArea;
      if (triggers) log.triggers = triggers;
      await log.save();
    } else {
      log = await SymptomLog.create({
        userId,
        date: searchDate,
        symptoms: symptoms || [],
        bodyArea: bodyArea || [],
        triggers: triggers || []
      });
    }

    // Update Health Score
    const historyPayload = await compileHistoryPayload(userId);
    await calculateUserHealthScore(userId, historyPayload);

    res.status(200).json(successResponse('Symptom log updated successfully.', log));
  } catch (err) {
    next(err);
  }
};

/**
 * Get symptom logs history list.
 */
export const getSymptomHistory = async (req, res, next) => {
  try {
    const history = await SymptomLog.find({ userId: req.user.id }).sort({ date: -1 });
    res.status(200).json(successResponse('Symptom logs history retrieved.', history));
  } catch (err) {
    next(err);
  }
};

/**
 * Get symptom library.
 */
export const getSymptomLibrary = async (req, res, next) => {
  res.status(200).json(successResponse('Symptom library retrieved.', SYMPTOM_LIBRARY));
};

/**
 * Compile analytical trends on symptoms.
 */
export const getSymptomTrends = async (req, res, next) => {
  try {
    const logs = await SymptomLog.find({ userId: req.user.id }).sort({ date: 1 });
    
    // Calculate occurrences and average severities per symptom
    const symptomMetrics = {};
    logs.forEach((log) => {
      log.symptoms.forEach((sym) => {
        if (!symptomMetrics[sym.name]) {
          symptomMetrics[sym.name] = { count: 0, totalSeverity: 0 };
        }
        symptomMetrics[sym.name].count += 1;
        symptomMetrics[sym.name].totalSeverity += sym.severity;
      });
    });

    const trends = Object.entries(symptomMetrics).map(([name, data]) => ({
      name,
      count: data.count,
      averageSeverity: parseFloat((data.totalSeverity / data.count).toFixed(1))
    }));

    // Sort by count descending
    trends.sort((a, b) => b.count - a.count);

    res.status(200).json(successResponse('Symptom trends aggregated.', trends));
  } catch (err) {
    next(err);
  }
};
