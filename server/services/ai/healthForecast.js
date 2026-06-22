import { AI_CONFIG } from '../../config/openai.js';
import logger from '../../utils/logger.js';

/**
 * Generate a 3-month health forecast based on logging records.
 * @param {object} historyPayload - Consolidated tracker history logs.
 * @returns {Promise<object>} Forecast summary, trajectory, and timelines.
 */
export const generateHealthForecast = async (historyPayload) => {
  const { assessments = [], symptoms = [], cycles = [], mood = [] } = historyPayload;

  const systemPrompt = `You are an expert endocrine and cycle forecasting system for FemWell AI.
Analyze the user's historical trends and project a 3-month preventive health forecast.

User History summary:
- Assessments completed: ${assessments.length}
- Symptom logs count: ${symptoms.length}
- Cycle entries: ${cycles.length}
- Mood entries: ${mood.length}

Output a valid JSON block containing:
{
  "summary": string (100-word overview of predicted path),
  "predictedSymptomPatterns": string[] (likely symptoms to prepare for),
  "riskTrajectory": [
    { "condition": string, "trend": "STABLE" | "IMPROVING" | "INCREASING", "reason": string }
  ],
  "interventions": [
    { "timeline": "Month 1" | "Month 2" | "Month 3", "action": string, "rationale": string }
  ]
}

CRITICAL: Return ONLY JSON. Never diagnose. Keep recommendations focused on preventive measures.`;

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
          response_format: { type: 'json_object' },
          temperature: 0.3
        })
      });

      if (response.ok) {
        const json = await response.json();
        return JSON.parse(json.choices[0].message.content);
      }
    } catch (err) {
      logger.error('[HealthForecast] OpenAI query error:', err.message);
    }
  }

  // Local fallback
  logger.warn('[HealthForecast] Cloud AI services offline. Serving local forecast projections.');
  return {
    summary: 'Based on your recent logging inputs, your hormonal health and menstrual cycle trends are projected to remain stable, provided active lifestyle adjustments are sustained. Consistent logging will refine these predictions.',
    predictedSymptomPatterns: [
      'Possible mild mood swings in the luteal phase of your upcoming cycles.',
      'Fluctuations in fatigue levels depending on stress and physical exertion cycles.'
    ],
    riskTrajectory: assessments.map((a) => ({
      condition: a.conditionType,
      trend: a.riskLevel === 'HIGH' || a.riskLevel === 'CRITICAL' ? 'INCREASING' : 'STABLE',
      reason: `Historical risk screening calculated a ${a.riskLevel} level.`
    })),
    interventions: [
      {
        timeline: 'Month 1',
        action: 'Maintain a comprehensive daily log of food, activity, and cycle symptoms.',
        rationale: 'Establishes a solid baseline for symptom tracking and cycle regularity.'
      },
      {
        timeline: 'Month 2',
        action: 'Initiate 30-minute moderate cardiovascular sessions, three times weekly.',
        rationale: 'Supports healthy endocrine function and metabolic baseline levels.'
      },
      {
        timeline: 'Month 3',
        action: 'Perform a comprehensive medical health review with your clinical care doctor.',
        rationale: 'Ensures clinical alignment and coordinates screening results with diagnostic panels.'
      }
    ]
  };
};

export default generateHealthForecast;
