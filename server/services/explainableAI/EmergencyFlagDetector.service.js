import RED_FLAGS_CONFIG from '../../config/redFlags.js';

/**
 * Checks patient answers against red-flag combinations.
 * @param {string} conditionType - PCOS, HYPOTHYROIDISM, etc.
 * @param {Array<object>} answers - User answers
 * @returns {object} Emergency trigger details
 */
export const check = (conditionType, answers) => {
  const upperCondition = (conditionType || '').toUpperCase();
  const configList = RED_FLAGS_CONFIG[upperCondition] || RED_FLAGS_CONFIG[upperCondition.toLowerCase()] || [];

  for (const flag of configList) {
    // Check if every symptom in the flag list is present and triggered
    const allMet = flag.symptoms.every((symId) => {
      const userAns = answers.find((a) => a.questionId === symId);
      if (!userAns) return false;

      const val = userAns.answer;
      if (typeof val === 'boolean') return val;
      if (typeof val === 'number') return val >= 7; // slider threshold
      if (typeof val === 'string') {
        const lower = val.toLowerCase();
        return (
          lower === 'yes' ||
          lower.includes('yes') ||
          lower.includes('always') ||
          lower.includes('severe') ||
          lower.includes('often') ||
          lower.includes('frequent') ||
          lower.includes('constant') ||
          lower.includes('moderate') ||
          lower.includes('difficulty') ||
          lower.includes('abnormal') ||
          lower.includes('active bleeding') ||
          lower.includes('recurrent spotting')
        );
      }
      if (Array.isArray(val)) return val.length > 0;
      return false;
    });

    if (allMet) {
      return {
        triggered: true,
        message: flag.message,
        severity: flag.severity || 'critical'
      };
    }
  }

  return {
    triggered: false,
    message: '',
    severity: 'none'
  };
};

export default {
  check
};
