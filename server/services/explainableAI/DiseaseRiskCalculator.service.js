import CLINICAL_WEIGHT_MATRIX from '../../config/riskWeights.js';

/**
 * Classifies a question into one of the 5 main contributor categories:
 * symptoms, lifestyle, bmi, familyHistory, age.
 */
export const classifyQuestion = (questionId, questionText) => {
  const id = (questionId || '').toLowerCase();
  const text = (questionText || '').toLowerCase();

  // Age indicators
  if (id.includes('age') || text.includes('age ') || text.includes(' older') || text.includes('menopausal')) {
    return 'age';
  }
  // BMI / weight indicators
  if (id.includes('weight') || id.includes('bmi') || id.includes('obesity') || text.includes('weight') || text.includes('bmi') || text.includes('obesity')) {
    return 'bmi';
  }
  // Family history indicators
  if (id.includes('family') || text.includes('family history') || text.includes('relative')) {
    return 'familyHistory';
  }
  // Lifestyle indicators (diet, exercise, stress, sleep)
  if (
    id.includes('diet') || id.includes('exercise') || id.includes('stress') || id.includes('sleep') || id.includes('lifestyle') ||
    id.includes('caffeine') || id.includes('water') || id.includes('habit') || id.includes('food') ||
    text.includes('diet') || text.includes('exercise') || text.includes('stress') || text.includes('sleep') || text.includes('lifestyle') ||
    text.includes('caffeine') || text.includes('water') || text.includes('habit') || text.includes('food')
  ) {
    return 'lifestyle';
  }
  // Default fallback: symptom
  return 'symptoms';
};

/**
 * Computes multiplier based on answer value.
 */
export const getMultiplier = (answerVal) => {
  if (answerVal === undefined || answerVal === null) {
    return 0;
  }
  let multiplier = 0;
  if (typeof answerVal === 'boolean') {
    multiplier = answerVal ? 1.0 : 0.0;
  } else if (typeof answerVal === 'number') {
    // Assuming slider scales 1-10
    multiplier = answerVal / 10.0;
  } else if (typeof answerVal === 'string') {
    const lower = answerVal.toLowerCase();
    if (
      lower === 'yes' ||
      lower.includes('yes,') ||
      lower.includes('severe') ||
      lower.includes('always') ||
      lower.includes('constant') ||
      lower.includes('frequent') ||
      lower.includes('irregular') ||
      lower.includes('absent') ||
      lower.includes('active bleeding') ||
      lower.includes('obese') ||
      lower.includes('rapid') ||
      lower.includes('3 or more') ||
      lower.includes('more than') ||
      lower.includes('postmenopausal') ||
      lower.includes('weight gain') ||
      lower.includes('abnormal')
    ) {
      multiplier = 1.0;
    } else if (
      lower === 'sometimes' ||
      lower.includes('moderate') ||
      lower.includes('often') ||
      lower.includes('occasionally') ||
      lower.includes('gradual') ||
      lower.includes('1–2') ||
      lower.includes('overweight') ||
      lower.includes('weight loss') ||
      lower.includes('mild breakouts')
    ) {
      multiplier = 0.6;
    } else if (
      lower.includes('rarely') ||
      lower.includes('mild') ||
      lower.includes('borderline')
    ) {
      multiplier = 0.3;
    } else {
      multiplier = 0.0; // 'no', 'never', 'normal', etc.
    }
  } else if (Array.isArray(answerVal)) {
    multiplier = Math.min(answerVal.length / 3, 1.0);
  }
  return multiplier;
};

/**
 * Calculates raw points per contributor category based on user responses and weights.
 * @param {object} diseaseConfig - Single disease weight configuration
 * @param {Array<object>} userInputData - Array of { questionId, questionText, answer, weight }
 * @returns {object} Raw earned/possible points per category
 */
export const calculateRisk = (diseaseConfig, userInputData) => {
  const breakdown = {
    symptomContribution: 0,
    symptomPossible: 0,
    lifestyleContribution: 0,
    lifestylePossible: 0,
    familyHistoryContribution: 0,
    familyHistoryPossible: 0,
    bmiContribution: 0,
    bmiPossible: 0,
    ageContribution: 0,
    agePossible: 0
  };

  if (!userInputData || userInputData.length === 0) {
    return breakdown;
  }

  userInputData.forEach((ans) => {
    // 1. Classify category
    const category = classifyQuestion(ans.questionId, ans.questionText);

    // 2. Determine clinical weight override from config if present
    let configSymptom = diseaseConfig?.symptoms?.find((s) => s.id === ans.questionId);
    if (!configSymptom && diseaseConfig?.riskFactors) {
      configSymptom = diseaseConfig.riskFactors.find((r) => r.id === ans.questionId);
    }
    const weight = configSymptom ? configSymptom.weight : (ans.weight || 1);

    // 3. Compute multiplier based on answer value using shared helper
    const multiplier = getMultiplier(ans.answer);

    const earned = weight * multiplier;

    // 4. Accumulate into the category
    switch (category) {
      case 'age':
        breakdown.ageContribution += earned;
        breakdown.agePossible += weight;
        break;
      case 'bmi':
        breakdown.bmiContribution += earned;
        breakdown.bmiPossible += weight;
        break;
      case 'familyHistory':
        breakdown.familyHistoryContribution += earned;
        breakdown.familyHistoryPossible += weight;
        break;
      case 'lifestyle':
        breakdown.lifestyleContribution += earned;
        breakdown.lifestylePossible += weight;
        break;
      default:
        breakdown.symptomContribution += earned;
        breakdown.symptomPossible += weight;
        break;
    }
  });

  // Round values
  for (const key in breakdown) {
    breakdown[key] = Math.round(breakdown[key] * 100) / 100;
  }

  return breakdown;
};

export default {
  classifyQuestion,
  calculateRisk
};
