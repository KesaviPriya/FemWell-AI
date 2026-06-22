import MoodLog from '../models/MoodLog.js';
import User from '../models/User.js';
import Assessment from '../models/Assessment.js';
import CycleLog from '../models/CycleLog.js';
import SymptomLog from '../models/SymptomLog.js';
import Report from '../models/Report.js';
import calculateUserHealthScore from '../services/ai/healthScoreCalculator.js';
import { AI_CONFIG } from '../../server/config/openai.js';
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
 * Log daily mood details.
 */
export const logMood = async (req, res, next) => {
  const { date, mood, moodScore, emotions, notes } = req.body;
  const userId = req.user.id;

  try {
    const searchDate = date ? new Date(date) : new Date();
    searchDate.setHours(0, 0, 0, 0);
    const endDate = new Date(searchDate);
    endDate.setDate(endDate.getDate() + 1);

    let log = await MoodLog.findOne({
      userId,
      date: { $gte: searchDate, $lt: endDate }
    });

    if (log) {
      log.mood = mood;
      log.moodScore = moodScore;
      if (emotions) log.emotions = emotions;
      if (notes) log.notes = notes;
      await log.save();
    } else {
      log = await MoodLog.create({
        userId,
        date: searchDate,
        mood,
        moodScore,
        emotions: emotions || [],
        notes: notes || ''
      });
    }

    // Recalculate Health Score
    const historyPayload = await compileHistoryPayload(userId);
    await calculateUserHealthScore(userId, historyPayload);

    res.status(200).json(successResponse('Mood details logged successfully.', log));
  } catch (err) {
    next(err);
  }
};

/**
 * Get mood logs history.
 */
export const getMoodHistory = async (req, res, next) => {
  try {
    const history = await MoodLog.find({ userId: req.user.id }).sort({ date: -1 });
    res.status(200).json(successResponse('Mood history retrieved.', history));
  } catch (err) {
    next(err);
  }
};

/**
 * Detect AI emotional/mood cycles.
 */
export const getMoodPatterns = async (req, res, next) => {
  const userId = req.user.id;

  try {
    const logs = await MoodLog.find({ userId }).sort({ date: -1 }).limit(15);
    
    if (logs.length < 3) {
      return res.status(200).json(
        successResponse('Insufficient logs to detect emotional cycles. Log at least 3 days.', {
          pattern: 'No pattern detected yet (requires more entries).'
        })
      );
    }

    const moodSummary = logs
      .map((l) => `${l.date.toLocaleDateString()}: Mood: ${l.mood} (Score: ${l.moodScore}/10, Emotions: ${l.emotions.join(', ')})`)
      .join('\n');

    const systemPrompt = `You are a clinical psychology and endocrine cycle analyst for FemWell AI.
Analyze the following patient mood logs for cyclic emotional variations (e.g. changes corresponding to menstrual phases):

${moodSummary}

Provide a short summary (100 words) identifying any cyclic changes, fluctuations, or trends. Keep it preventive and educational.`;

    if (AI_CONFIG.openaiKey) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${AI_CONFIG.openaiKey}`
          },
          body: JSON.stringify({
            model: AI_CONFIG.openaiModel,
            messages: [{ role: 'user', content: systemPrompt }],
            temperature: 0.3
          })
        });

        if (response.ok) {
          const json = await response.json();
          return res.status(200).json(
            successResponse('AI mood pattern analysis completed.', {
              pattern: json.choices[0].message.content.trim()
            })
          );
        }
      } catch (err) {
        logger.error('[MoodPatterns] AI query error:', err.message);
      }
    }

    // Local Pattern Parser Fallback
    logger.info('[MoodPatterns] AI key missing. Processing local mood trends.');
    const lowCount = logs.filter((l) => l.mood === 'LOW' || l.mood === 'TERRIBLE' || l.moodScore <= 4).length;
    const highCount = logs.filter((l) => l.mood === 'GREAT' || l.mood === 'GOOD' || l.moodScore >= 8).length;

    let localPattern = 'Your emotional trends reflect general stability. ';
    if (lowCount > logs.length * 0.4) {
      localPattern = 'Analysis indicates a high frequency of lower mood days recently. Consider tracking stress triggers and ensuring adequate rest.';
    } else if (highCount > logs.length * 0.6) {
      localPattern = 'Your logs show a highly positive, stable emotional baseline recently. Continue maintaining your active wellness habits!';
    }

    res.status(200).json(
      successResponse('Local mood pattern analysis completed.', { pattern: localPattern })
    );
  } catch (err) {
    next(err);
  }
};
