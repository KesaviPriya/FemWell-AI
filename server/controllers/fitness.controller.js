import FitnessPlan from '../models/FitnessPlan.js';
import ActivityLog from '../models/ActivityLog.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

// MET coefficients for calorie calculations (kcal/min/kg, simplified to kcal/min assuming avg 60kg person)
const CALORIE_MET_MAP = {
  yoga: 4.0,
  walking: 4.5,
  cycling: 7.0,
  swimming: 8.0,
  strength: 5.5,
  general: 5.0
};

/**
 * Fetch the user's active fitness plan. If none exists, create a default one.
 */
export const getFitnessPlan = async (req, res, next) => {
  try {
    let plan = await FitnessPlan.findOne({ userId: req.user.id });

    if (!plan) {
      plan = await FitnessPlan.create({
        userId: req.user.id,
        planName: 'Endocrine Flow & Resistance Schedule',
        focusArea: 'PCOS & Metabolic Regulation',
        durationWeeks: 4,
        schedule: [
          {
            day: 'Monday',
            workoutName: 'Gentle Cardio & Resistance',
            durationMinutes: 30,
            difficulty: 'beginner',
            exercises: [
              { name: 'Brisk Warm-up Walk', setsReps: '5 minutes', isComplete: false },
              { name: 'Bodyweight Squats', setsReps: '3 sets of 12 reps', isComplete: false },
              { name: 'Wall Pushups', setsReps: '3 sets of 10 reps', isComplete: false }
            ]
          },
          {
            day: 'Tuesday',
            workoutName: 'Hormonal Alignment Yoga',
            durationMinutes: 20,
            difficulty: 'beginner',
            exercises: [
              { name: 'Butterfly Pose', setsReps: '5 minutes', isComplete: false },
              { name: 'Bridge Pose (Flow)', setsReps: '5 minutes', isComplete: false },
              { name: 'Legs Up the Wall', setsReps: '10 minutes', isComplete: false }
            ]
          },
          {
            day: 'Wednesday',
            workoutName: 'Active Recovery Walk',
            durationMinutes: 30,
            difficulty: 'beginner',
            exercises: [
              { name: 'Outdoor Brisk Walk', setsReps: '30 minutes', isComplete: false }
            ]
          },
          {
            day: 'Thursday',
            workoutName: 'Rest Day / Adrenal Recovery',
            durationMinutes: 0,
            difficulty: 'beginner',
            exercises: []
          },
          {
            day: 'Friday',
            workoutName: 'Lower Body Strength',
            durationMinutes: 35,
            difficulty: 'intermediate',
            exercises: [
              { name: 'Goblet Squats', setsReps: '3 sets of 10 reps', isComplete: false },
              { name: 'Glute Bridges', setsReps: '3 sets of 15 reps', isComplete: false }
            ]
          },
          {
            day: 'Saturday',
            workoutName: 'Adrenal Restorative Yoga',
            durationMinutes: 25,
            difficulty: 'beginner',
            exercises: [
              { name: 'Child\'s Pose', setsReps: '8 minutes', isComplete: false },
              { name: 'Reclined Bound Angle', setsReps: '10 minutes', isComplete: false }
            ]
          },
          {
            day: 'Sunday',
            workoutName: 'Rest & Stretch Day',
            durationMinutes: 15,
            difficulty: 'beginner',
            exercises: [
              { name: 'Cat-Cow stretch', setsReps: '5 minutes', isComplete: false }
            ]
          }
        ],
        aiGenerated: true
      });
    }

    res.status(200).json(successResponse('Fitness plan retrieved.', plan));
  } catch (err) {
    next(err);
  }
};

/**
 * Toggle the completion status of a specific exercise in the plan.
 */
export const toggleExerciseComplete = async (req, res, next) => {
  const { day, exerciseName } = req.body;

  if (!day || !exerciseName) {
    return res.status(400).json(
      errorResponse('Day and exerciseName are required.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  try {
    const plan = await FitnessPlan.findOne({ userId: req.user.id });
    if (!plan) {
      return res.status(404).json(
        errorResponse('No active fitness plan found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    const dayWorkout = plan.schedule.find(s => s.day.toLowerCase() === day.toLowerCase());
    if (!dayWorkout) {
      return res.status(400).json(
        errorResponse(`Workout schedule not found for day: ${day}`, ERROR_CODES.VALIDATION_ERROR)
      );
    }

    const exercise = dayWorkout.exercises.find(e => e.name === exerciseName);
    if (!exercise) {
      return res.status(400).json(
        errorResponse(`Exercise "${exerciseName}" not found in ${day}'s workout.`, ERROR_CODES.VALIDATION_ERROR)
      );
    }

    // Toggle the value
    exercise.isComplete = !exercise.isComplete;
    await plan.save();

    res.status(200).json(successResponse('Exercise status toggled successfully.', plan));
  } catch (err) {
    next(err);
  }
};

/**
 * Log a new activity.
 */
export const logActivity = async (req, res, next) => {
  const { activityType, durationMinutes, notes, caloriesBurned: userCal } = req.body;

  if (!activityType || !durationMinutes) {
    return res.status(400).json(
      errorResponse('activityType and durationMinutes are required.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  if (!CALORIE_MET_MAP[activityType]) {
    return res.status(400).json(
      errorResponse('Invalid activityType specified.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  try {
    // Calculate calories if not manually supplied
    const calculatedCal = Math.round(durationMinutes * CALORIE_MET_MAP[activityType]);
    const finalCalories = userCal && typeof userCal === 'number' ? userCal : calculatedCal;

    const activity = await ActivityLog.create({
      userId: req.user.id,
      date: new Date(),
      activityType,
      durationMinutes,
      caloriesBurned: finalCalories,
      notes: notes || ''
    });

    logger.info(`Activity logged: ${activityType} for ${durationMinutes} mins by user ${req.user.id}`);
    res.status(201).json(successResponse('Activity logged successfully.', activity));
  } catch (err) {
    next(err);
  }
};

/**
 * Get user's activity log history.
 */
export const getActivityHistory = async (req, res, next) => {
  const limit = parseInt(req.query.limit) || 15;

  try {
    const logs = await ActivityLog.find({ userId: req.user.id })
      .sort({ date: -1 })
      .limit(limit);

    res.status(200).json(successResponse('Activity history logs loaded.', logs));
  } catch (err) {
    next(err);
  }
};

/**
 * Get monthly activity heatmap data points (e.g. past 30-90 days).
 */
export const getActivityHeatmap = async (req, res, next) => {
  const daysAgo = parseInt(req.query.days) || 30;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysAgo);
  startDate.setHours(0, 0, 0, 0);

  try {
    const logs = await ActivityLog.find({
      userId: req.user.id,
      date: { $gte: startDate }
    });

    // Group logs by YYYY-MM-DD
    const heatmap = {};
    logs.forEach(log => {
      const dateStr = log.date.toISOString().split('T')[0];
      if (!heatmap[dateStr]) {
        heatmap[dateStr] = {
          count: 0,
          duration: 0,
          calories: 0
        };
      }
      heatmap[dateStr].count += 1;
      heatmap[dateStr].duration += log.durationMinutes;
      heatmap[dateStr].calories += log.caloriesBurned;
    });

    // Convert to flat array of key-values
    const formattedHeatmap = Object.keys(heatmap).map(date => ({
      date,
      count: heatmap[date].count,
      duration: heatmap[date].duration,
      calories: heatmap[date].calories
    }));

    res.status(200).json(successResponse('Activity heatmap analytics loaded.', formattedHeatmap));
  } catch (err) {
    next(err);
  }
};
