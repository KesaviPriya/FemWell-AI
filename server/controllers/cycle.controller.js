import CycleLog from '../models/CycleLog.js';
import User from '../models/User.js';
import Assessment from '../models/Assessment.js';
import SymptomLog from '../models/SymptomLog.js';
import MoodLog from '../models/MoodLog.js';
import Report from '../models/Report.js';
import calculateUserHealthScore from '../services/ai/healthScoreCalculator.js';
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
 * Create or log a menstrual cycle entry.
 */
export const logCycle = async (req, res, next) => {
  const { cycleStartDate, cycleEndDate, periodDuration, flowIntensity, symptoms, notes, isRegular } = req.body;
  const userId = req.user.id;

  try {
    const startDate = new Date(cycleStartDate);
    
    // Calculate average cycle length from previous logs to predict next date
    const previousLogs = await CycleLog.find({ userId }).sort({ cycleStartDate: -1 }).limit(3);
    
    let avgLength = 28;
    if (previousLogs.length >= 2) {
      let totalLength = 0;
      for (let i = 0; i < previousLogs.length - 1; i++) {
        const diffMs = previousLogs[i].cycleStartDate.getTime() - previousLogs[i + 1].cycleStartDate.getTime();
        totalLength += Math.round(diffMs / (24 * 60 * 60 * 1000));
      }
      avgLength = Math.round(totalLength / (previousLogs.length - 1));
      // Clamp reasonable values
      if (avgLength < 21 || avgLength > 45) avgLength = 28;
    }

    const predictedNextDate = new Date(startDate.getTime() + avgLength * 24 * 60 * 60 * 1000);

    const log = await CycleLog.create({
      userId,
      cycleStartDate: startDate,
      cycleEndDate: cycleEndDate ? new Date(cycleEndDate) : undefined,
      cycleLengthDays: avgLength,
      periodDuration: periodDuration || 5,
      flowIntensity: flowIntensity || 'MODERATE',
      symptoms: symptoms || [],
      notes: notes || '',
      isRegular: isRegular !== undefined ? isRegular : true,
      predictedNextDate
    });

    // Update Health Score
    const historyPayload = await compileHistoryPayload(userId);
    await calculateUserHealthScore(userId, historyPayload);

    res.status(201).json(successResponse('Cycle logged successfully.', log));
  } catch (err) {
    next(err);
  }
};

/**
 * Retrieve all cycle entries.
 */
export const getCycleHistory = async (req, res, next) => {
  try {
    const history = await CycleLog.find({ userId: req.user.id }).sort({ cycleStartDate: -1 });
    res.status(200).json(successResponse('Cycle logs history retrieved.', history));
  } catch (err) {
    next(err);
  }
};

/**
 * Predict next cycle details and identify the current cycle phase.
 */
export const predictNextCycle = async (req, res, next) => {
  try {
    const latestLog = await CycleLog.findOne({ userId: req.user.id }).sort({ cycleStartDate: -1 });
    
    if (!latestLog) {
      return res.status(200).json(
        successResponse('No cycle history logged yet to calculate predictions.', {
          predictions: null,
          currentPhase: 'Unknown (Please log a period start date)'
        })
      );
    }

    const today = new Date();
    const lastStart = latestLog.cycleStartDate;
    const cycleLen = latestLog.cycleLengthDays || 28;
    const flowLen = latestLog.periodDuration || 5;

    // Calculate days elapsed since last cycle started
    const diffMs = today.getTime() - lastStart.getTime();
    const daysElapsed = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    
    // Cycle phase check
    const currentDayOfCycle = (daysElapsed >= 0) ? (daysElapsed % cycleLen) + 1 : 1;
    
    let currentPhase = 'Follicular Phase';
    if (currentDayOfCycle <= flowLen) {
      currentPhase = 'Menstrual Phase';
    } else if (currentDayOfCycle >= 13 && currentDayOfCycle <= 15) {
      currentPhase = 'Ovulation Phase';
    } else if (currentDayOfCycle > 15) {
      currentPhase = 'Luteal Phase';
    }

    const predictedDate = latestLog.predictedNextDate || new Date(lastStart.getTime() + cycleLen * 24 * 60 * 60 * 1000);
    const countdown = Math.max(0, Math.ceil((predictedDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)));

    res.status(200).json(
      successResponse('Cycle predictions computed.', {
        predictedNextDate: predictedDate,
        countdownDays: countdown,
        currentDayOfCycle,
        currentPhase
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Get cycle analytics (regularity, average lengths).
 */
export const getCycleAnalytics = async (req, res, next) => {
  try {
    const logs = await CycleLog.find({ userId: req.user.id }).sort({ cycleStartDate: -1 });
    
    if (logs.length === 0) {
      return res.status(200).json(
        successResponse('No cycle logs found for analytical calculations.', {
          averageCycleLength: 28,
          averagePeriodDuration: 5,
          regularityScore: 100,
          status: 'STABLE'
        })
      );
    }

    const avgDuration = Math.round(
      logs.reduce((acc, curr) => acc + curr.periodDuration, 0) / logs.length
    );

    const averageCycleLength = Math.round(
      logs.reduce((acc, curr) => acc + curr.cycleLengthDays, 0) / logs.length
    );

    // Calculate regularity ratio
    const regularLogsCount = logs.filter((l) => l.isRegular).length;
    const regularityScore = Math.round((regularLogsCount / logs.length) * 100);

    let status = 'STABLE';
    if (regularityScore < 60) {
      status = 'DECLINING';
    }

    res.status(200).json(
      successResponse('Cycle analytics aggregated.', {
        averageCycleLength,
        averagePeriodDuration: avgDuration,
        regularityScore,
        status
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a cycle entry.
 */
export const deleteCycleEntry = async (req, res, next) => {
  try {
    const log = await CycleLog.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!log) {
      return res.status(404).json(
        errorResponse('Cycle log not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }
    res.status(200).json(successResponse('Cycle log deleted successfully.'));
  } catch (err) {
    next(err);
  }
};
