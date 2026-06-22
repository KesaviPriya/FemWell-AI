/**
 * Pure JavaScript Cycle Prediction Utility.
 * Evaluates menstrual cycle parameters, predicts future dates,
 * calculates regularity via standard deviation, and identifies cycle phases.
 */

/**
 * Calculates standard deviation of an array of numbers.
 * @param {Array<number>} values 
 * @returns {number} Standard Deviation
 */
const calculateStandardDeviation = (values) => {
  if (values.length <= 1) return 0;
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const squareDiffs = values.map((val) => Math.pow(val - mean, 2));
  const avgSquareDiff = squareDiffs.reduce((sum, val) => sum + val, 0) / (values.length - 1);
  return Math.sqrt(avgSquareDiff);
};

/**
 * Predicts cycle metrics based on history.
 * @param {Array<object>} cycles - List of cycles sorted by date (newest first).
 * @returns {object} Calculated metrics.
 */
export const predictCycleMetrics = (cycles = []) => {
  // Default values for standard cycles
  const defaultCycleLength = 28;
  const defaultPeriodDuration = 5;

  if (!cycles || cycles.length === 0) {
    const today = new Date();
    const nextPeriod = new Date(today);
    nextPeriod.setDate(today.getDate() + defaultCycleLength);
    
    const fertileStart = new Date(nextPeriod);
    fertileStart.setDate(nextPeriod.getDate() - 14 - 3); // 14 days before period (ovulation) - 3 days
    const fertileEnd = new Date(nextPeriod);
    fertileEnd.setDate(nextPeriod.getDate() - 14 + 2); // 14 days before period + 2 days

    return {
      averageCycleLength: defaultCycleLength,
      averagePeriodDuration: defaultPeriodDuration,
      regularityScore: 0, // 0 standard deviation = highly regular
      isIrregular: false,
      nextPeriodDate: nextPeriod.toISOString().split('T')[0],
      fertileWindow: {
        start: fertileStart.toISOString().split('T')[0],
        end: fertileEnd.toISOString().split('T')[0],
        ovulation: new Date(nextPeriod.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      },
      currentPhase: 'Follicular Phase',
      daysUntilNextPeriod: defaultCycleLength
    };
  }

  // Calculate average duration and intervals
  const periodDurations = cycles.map((c) => c.durationDays || defaultPeriodDuration);
  const averagePeriodDuration = Math.round(
    periodDurations.reduce((sum, d) => sum + d, 0) / periodDurations.length
  );

  // Cycle lengths represent intervals between start dates
  const cycleIntervals = [];
  for (let i = 0; i < cycles.length - 1; i++) {
    const startCurr = new Date(cycles[i].cycleStartDate);
    const startPrev = new Date(cycles[i + 1].cycleStartDate);
    const diffDays = Math.round((startCurr - startPrev) / (1000 * 60 * 60 * 24));
    
    // Validate cycle length falls within clinical boundaries (e.g. 15-45 days) to exclude outliers
    if (diffDays >= 15 && diffDays <= 45) {
      cycleIntervals.push(diffDays);
    }
  }

  const averageCycleLength = cycleIntervals.length > 0
    ? Math.round(cycleIntervals.reduce((sum, len) => sum + len, 0) / cycleIntervals.length)
    : defaultCycleLength;

  const stdDev = calculateStandardDeviation(cycleIntervals);
  const isIrregular = stdDev > 5; // Irregular cycle threshold (Standard Deviation > 5 days)

  // Next period date prediction
  const latestCycle = cycles[0];
  const latestStartDate = new Date(latestCycle.cycleStartDate);
  
  const nextPeriod = new Date(latestStartDate);
  nextPeriod.setDate(latestStartDate.getDate() + averageCycleLength);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cleanNextPeriod = new Date(nextPeriod);
  cleanNextPeriod.setHours(0, 0, 0, 0);

  let daysUntilNextPeriod = Math.ceil((cleanNextPeriod - today) / (1000 * 60 * 60 * 24));
  
  // If next period has already passed, shift to next cycle prediction
  if (daysUntilNextPeriod < 0) {
    const cyclesPassed = Math.ceil(Math.abs(daysUntilNextPeriod) / averageCycleLength);
    nextPeriod.setDate(nextPeriod.getDate() + (cyclesPassed * averageCycleLength));
    cleanNextPeriod.setTime(nextPeriod.getTime());
    cleanNextPeriod.setHours(0, 0, 0, 0);
    daysUntilNextPeriod = Math.ceil((cleanNextPeriod - today) / (1000 * 60 * 60 * 24));
  }

  // Fertile Window: Ovulation is approx. 14 days before next period start.
  // Fertile window extends 5 days before ovulation to 1 day after.
  const ovulationDate = new Date(nextPeriod);
  ovulationDate.setDate(nextPeriod.getDate() - 14);

  const fertileStart = new Date(ovulationDate);
  fertileStart.setDate(ovulationDate.getDate() - 5);

  const fertileEnd = new Date(ovulationDate);
  fertileEnd.setDate(ovulationDate.getDate() + 1);

  // Current Phase Detection based on latest start date
  const timeSinceLatestStart = Math.abs(today - latestStartDate);
  const daysSinceLatestStart = Math.ceil(timeSinceLatestStart / (1000 * 60 * 60 * 24));
  const currentDayInCycle = daysSinceLatestStart % averageCycleLength || 1;

  let currentPhase = 'Follicular Phase';
  if (currentDayInCycle <= averagePeriodDuration) {
    currentPhase = 'Menstrual Phase';
  } else if (currentDayInCycle <= averageCycleLength - 14 - 3) {
    currentPhase = 'Follicular Phase';
  } else if (currentDayInCycle <= averageCycleLength - 14 + 2) {
    currentPhase = 'Ovulatory Phase';
  } else {
    currentPhase = 'Luteal Phase';
  }

  return {
    averageCycleLength,
    averagePeriodDuration,
    regularityScore: parseFloat(stdDev.toFixed(2)),
    isIrregular,
    nextPeriodDate: nextPeriod.toISOString().split('T')[0],
    fertileWindow: {
      start: fertileStart.toISOString().split('T')[0],
      end: fertileEnd.toISOString().split('T')[0],
      ovulation: ovulationDate.toISOString().split('T')[0]
    },
    currentPhase,
    daysUntilNextPeriod
  };
};
