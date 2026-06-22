import { AI_CONFIG } from '../../config/openai.js';
import logger from '../../utils/logger.js';

/**
 * Generate a deep explainability breakdown for a completed assessment.
 * @param {object} assessment - Database assessment object.
 * @returns {Promise<object>} Deep explainability text and visualization metrics.
 */
export const generateDeepExplanation = async (assessment) => {
  const { conditionType, riskScore, riskLevel, answers, featureImportance } = assessment;

  const contributionsText = featureImportance
    .map((f) => `- ${f.factor}: contributes ${f.contribution}% to risk (${f.direction.replace('_', ' ')})`)
    .join('\n');

  const systemPrompt = `You are an expert clinical explanation engine for FemWell AI.
The patient completed a preventive health screening for ${conditionType}.
The calculated score is ${riskScore}/100, placing them in the ${riskLevel} risk bracket.

SHAP Feature Contributions:
${contributionsText}

Write a detailed, empathetic, plain-language explainability breakdown (150-200 words).
Explain in simple terms:
1. Why their specific answers led to this risk score.
2. How the feature contributions explain the result.
3. What they should keep in mind when sharing this with their physician.

CRITICAL DISCLAIMER REQUIREMENT: Include the medical screening educational disclaimer.`;

  // Try OpenAI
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
        return {
          explanation: json.choices[0].message.content,
          visualizationData: featureImportance
        };
      }
    } catch (err) {
      logger.error('[ExplainabilityEngine] OpenAI request failed:', err.message);
    }
  }

  // Local fallback
  logger.warn('[ExplainabilityEngine] Cloud AI services offline. Using local template logic.');

  const localText = `Your screening score of ${riskScore}/100 indicates a ${riskLevel} risk level for ${conditionType}. 
Analysis of your inputs indicates that key risk drivers include ${featureImportance.map(f => f.factor).join(', ')}. 
Specifically, these features contributed to the overall risk evaluation. 
Please share this report with your gynecologist. This is an educational screening assessment, not a clinical diagnosis.`;

  return {
    explanation: localText,
    visualizationData: featureImportance
  };
};

export default generateDeepExplanation;
