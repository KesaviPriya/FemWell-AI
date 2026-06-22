import HealthScore from '../../models/HealthScore.js';
import logger from '../../utils/logger.js';

/**
 * Calculate the overall Health Score and category-specific scores.
 * Runs 100% locally using Mongoose database records.
 * @param {string} userId - User identifier.
 * @param {object} healthData - Packaged user records.
 * @returns {Promise<object>} Calculated HealthScore model payload.
 */
export const calculateUserHealthScore = async (userId, healthData) => {
  const { assessments = [], symptoms = [], cycles = [], mood = [], reports = [], userProfile = {} } = healthData;

  logger.info(`[HealthScore] Re-calculating score for user: ${userId}`);

  // Base Scores start at 100
  let hormonal = 100;
  let reproductive = 100;
  let metabolic = 100;
  let mentalWellness = 100;
  let lifestyle = 100;

  const riskFlags = [];
  const strengths = ['Active participant in personal wellness screening'];

  // 1. Evaluate Assessments
  assessments.forEach((ass) => {
    const deduct = ass.riskScore * 0.4; // Deduct up to 40 points per condition based on risk score
    
    if (['PCOS', 'PCOD', 'HYPOTHYROIDISM', 'HYPERTHYROIDISM'].includes(ass.conditionType)) {
      hormonal -= deduct;
    }
    if (['PCOS', 'PCOD', 'ENDOMETRIOSIS', 'UTERINE_FIBROIDS', 'ENDOMETRIAL_CANCER'].includes(ass.conditionType)) {
      reproductive -= deduct;
    }
    if (['PCOS', 'PCOD', 'HYPOTHYROIDISM', 'HYPERTHYROIDISM', 'ENDOMETRIAL_CANCER'].includes(ass.conditionType)) {
      metabolic -= deduct;
    }

    if (ass.riskLevel === 'HIGH' || ass.riskLevel === 'CRITICAL') {
      riskFlags.push(`Elevated risk for ${ass.conditionType} (${ass.riskLevel})`);
    }
  });

  // 2. Evaluate Cycles
  if (cycles.length > 0) {
    const lastCycle = cycles[0];
    if (!lastCycle.isRegular) {
      reproductive -= 15;
      riskFlags.push('Menstrual cycle irregularity detected');
    } else {
      strengths.push('Regular menstrual cycle');
    }
    if (lastCycle.flowIntensity === 'HEAVY' || lastCycle.flowIntensity === 'VERY_HEAVY') {
      reproductive -= 10;
      riskFlags.push('Heavy menstrual bleeding (menorrhagia) logged');
    }
  }

  // 3. Evaluate BMI & Weight
  if (userProfile.weight && userProfile.height) {
    const heightInM = userProfile.height / 100;
    const bmi = userProfile.weight / (heightInM * heightInM);
    if (bmi > 25.0) {
      metabolic -= 15;
      lifestyle -= 10;
      riskFlags.push(`High BMI (${bmi.toFixed(1)})`);
    } else if (bmi < 18.5) {
      metabolic -= 10;
      riskFlags.push(`Low BMI (${bmi.toFixed(1)})`);
    } else {
      strengths.push('Healthy BMI range');
    }
  }

  // 4. Evaluate Symptoms
  if (symptoms.length > 0) {
    const recentSymptoms = symptoms.slice(0, 5);
    const avgSeverity = recentSymptoms.reduce((acc, curr) => acc + (curr.severity || 5), 0) / recentSymptoms.length;
    hormonal -= avgSeverity * 2;
    reproductive -= avgSeverity * 1.5;

    if (avgSeverity > 6) {
      riskFlags.push('Severe hormonal physical symptoms reported recently');
    }
  }

  // 5. Evaluate Mood
  if (mood.length > 0) {
    const recentMoods = mood.slice(0, 5);
    const avgMoodScore = recentMoods.reduce((acc, curr) => acc + (curr.moodScore || 5), 0) / recentMoods.length;
    // Map mood (which is 1-10) to score
    mentalWellness = avgMoodScore * 10;
    
    if (avgMoodScore <= 4.0) {
      riskFlags.push('Low emotional wellness index logged');
    } else if (avgMoodScore >= 8.0) {
      strengths.push('High mood and energy levels');
    }
  }

  // 6. Evaluate Reports
  reports.forEach((rep) => {
    if (rep.flaggedParameters && rep.flaggedParameters.length > 0) {
      hormonal -= rep.flaggedParameters.length * 5;
      metabolic -= rep.flaggedParameters.length * 5;
      riskFlags.push(`Lab report contains ${rep.flaggedParameters.length} abnormal values`);
    }
  });

  // Clamp category scores between 0 and 100
  hormonal = Math.min(Math.max(Math.round(hormonal), 0), 100);
  reproductive = Math.min(Math.max(Math.round(reproductive), 0), 100);
  metabolic = Math.min(Math.max(Math.round(metabolic), 0), 100);
  mentalWellness = Math.min(Math.max(Math.round(mentalWellness), 0), 100);
  lifestyle = Math.min(Math.max(Math.round(lifestyle), 0), 100);

  // Overall Score is a weighted average
  const overallScore = Math.round(
    (hormonal * 0.25) +
    (reproductive * 0.25) +
    (metabolic * 0.20) +
    (mentalWellness * 0.15) +
    (lifestyle * 0.15)
  );

  // Load previous calculation to determine trend
  let trend = 'STABLE';
  const existingScore = await HealthScore.findOne({ userId });
  if (existingScore) {
    if (overallScore > existingScore.overallScore) {
      trend = 'IMPROVING';
    } else if (overallScore < existingScore.overallScore) {
      trend = 'DECLINING';
    }
  }

  const resultPayload = {
    userId,
    overallScore,
    categoryScores: {
      hormonal,
      reproductive,
      metabolic,
      mentalWellness,
      lifestyle
    },
    riskFlags: riskFlags.slice(0, 3), // Top 3 warnings
    trend,
    lastCalculated: new Date()
  };

  // Update or Create
  if (existingScore) {
    existingScore.overallScore = overallScore;
    existingScore.categoryScores = resultPayload.categoryScores;
    existingScore.riskFlags = resultPayload.riskFlags;
    existingScore.trend = trend;
    existingScore.lastCalculated = resultPayload.lastCalculated;
    
    // Add to history
    existingScore.history.push({
      date: new Date(),
      score: overallScore,
      categoryScores: resultPayload.categoryScores
    });
    
    // Limit history array to last 12 entries
    if (existingScore.history.length > 12) {
      existingScore.history.shift();
    }
    
    await existingScore.save();
    return existingScore;
  } else {
    const newScore = new HealthScore({
      ...resultPayload,
      history: [{
        date: new Date(),
        score: overallScore,
        categoryScores: resultPayload.categoryScores
      }]
    });
    await newScore.save();
    return newScore;
  }
};

export default calculateUserHealthScore;
