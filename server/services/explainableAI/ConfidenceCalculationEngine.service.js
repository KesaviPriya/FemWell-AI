/**
 * Completeness Confidence Calculator.
 * Evaluates whether all key questions were answered, deducting weight for missing fields.
 */
export const calculateConfidence = (conditionType, answers, questionBankForCondition) => {
  let confidenceScore = 1.0;
  const reasons = [];

  if (!questionBankForCondition || questionBankForCondition.length === 0) {
    return { confidenceScore: 0.85, reason: 'Calculated using standard baseline confidence.' };
  }

  // 1. Evaluate general completion percentage
  const answeredIds = new Set(answers.map(a => a.questionId));
  const totalQuestions = questionBankForCondition.length;
  let unansweredCount = 0;

  questionBankForCondition.forEach(q => {
    if (!answeredIds.has(q.id)) {
      unansweredCount++;
    } else {
      const userAns = answers.find(a => a.questionId === q.id);
      if (userAns.answer === undefined || userAns.answer === null || userAns.answer === '') {
        unansweredCount++;
      }
    }
  });

  if (unansweredCount > 0) {
    const missingPct = unansweredCount / totalQuestions;
    const penalty = Math.min(missingPct * 0.4, 0.4); // Max 40% reduction for unanswered questions
    confidenceScore -= penalty;
    reasons.push(`${unansweredCount} out of ${totalQuestions} questions were unanswered, reducing confidence by ${Math.round(penalty * 100)}%`);
  }

  // 2. Evaluate key specific categories (BMI and Family History)
  const answersToCheck = answers.filter(a => a.answer !== null && a.answer !== undefined && a.answer !== '');

  const hasBmiAnswer = answersToCheck.some(a => {
    const id = a.questionId.toLowerCase();
    const text = a.questionText.toLowerCase();
    return id.includes('weight') || id.includes('bmi') || id.includes('obesity') || text.includes('weight') || text.includes('bmi') || text.includes('obesity');
  });

  if (!hasBmiAnswer) {
    confidenceScore -= 0.15;
    reasons.push('Weight/BMI metrics were not provided, reducing confidence by 15%');
  }

  const hasFamilyHistoryAnswer = answersToCheck.some(a => {
    const id = a.questionId.toLowerCase();
    const text = a.questionText.toLowerCase();
    return id.includes('family') || text.includes('family history') || text.includes('relative');
  });

  if (!hasFamilyHistoryAnswer) {
    confidenceScore -= 0.15;
    reasons.push('Family history details were not provided, reducing confidence by 15%');
  }

  // 3. Keep within standard 0.1 to 1.0 range
  confidenceScore = Math.max(0.1, Math.min(1.0, confidenceScore));
  confidenceScore = Math.round(confidenceScore * 100) / 100;

  const reason = reasons.length > 0
    ? reasons.join('. ') + '.'
    : 'All relevant symptoms, lifestyle, BMI, and family history metrics were fully provided.';

  return {
    confidenceScore,
    reason
  };
};

export default {
  calculateConfidence
};
