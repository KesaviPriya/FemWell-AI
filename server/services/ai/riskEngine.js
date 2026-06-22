import RiskScoringEngine from '../explainableAI/RiskScoringEngine.service.js';
import EmergencyFlagDetector from '../explainableAI/EmergencyFlagDetector.service.js';
import ExplainabilityService from '../explainableAI/ExplainabilityService.service.js';

/**
 * Run Multi-Disease Risk Engine (Delegated to modular Explainable AI Services).
 * Supports full backward compatibility for existing tests and scripts.
 * @param {string} conditionType - PCOS, PCOD, etc.
 * @param {Array} answers - List of user answers.
 * @param {string} [userId] - Optional user context.
 * @returns {Promise<object>} Standardized Assessment output.
 */
export const runRiskAssessment = async (conditionType, answers, userId = null) => {
  const scoringResult = await RiskScoringEngine.calculateRisk(conditionType, answers, userId);
  const emergencyResult = EmergencyFlagDetector.check(conditionType, answers);
  const result = await ExplainabilityService.explain(scoringResult, answers, conditionType);

  return {
    ...result,
    triggerFactors: result.featureImportance.map((f) => f.factor),
    emergencyFlag: emergencyResult,
    provider: result.modelVersion
  };
};

export default runRiskAssessment;
