import { AI_CONFIG } from '../../config/openai.js';
import logger from '../../utils/logger.js';

/**
 * Generate highly personalized recommendations based on the user's complete profile.
 * @param {object} userState - Consolidated user health states.
 * @returns {Promise<Array<string>>} List of recommended tasks or habits.
 */
export const getPersonalizedRecommendations = async (userState) => {
  const { assessments = [], symptoms = [], cycleRegular = true, bmi = 22 } = userState;

  const activeRisksText = assessments
    .map((a) => `- ${a.conditionType}: ${a.riskLevel} risk (Score: ${a.riskScore}/100)`)
    .join('\n');

  const symptomsText = symptoms.map((s) => s.name).join(', ');

  const systemPrompt = `You are a personalized wellness advisor for FemWell AI.
Analyze the user's current health markers and generate 5 to 7 prioritized, practical recommendations.

Current User Profile:
- Active Assessments:
${activeRisksText || 'No completed assessments'}
- Active Symptoms: ${symptomsText || 'None logged recently'}
- Cycle Regularity: ${cycleRegular ? 'Regular' : 'Irregular'}
- Body Mass Index (BMI): ${bmi}

Output a valid JSON block containing:
{
  "recommendations": string[] (each item must be a specific, detailed action item about diet, exercise, medical testing, or sleep)
}

CRITICAL: Return ONLY raw JSON without code blocks or markdown.`;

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
          temperature: 0.4
        })
      });

      if (response.ok) {
        const json = await response.json();
        const parsed = JSON.parse(json.choices[0].message.content);
        return parsed.recommendations;
      }
    } catch (err) {
      logger.error('[RecommendationEngine] OpenAI query error:', err.message);
    }
  }

  // Local rule-based recommendations fallback
  logger.warn('[RecommendationEngine] Cloud AI service offline. Serving templated guidelines.');
  const list = [
    'Monitor menstrual cycle start dates and duration using the Cycle Tracker calendar.',
    'Keep your daily log updated with any cycle cramps, emotional mood variations, or energy fluctuations.',
    'Ensure you complete a full hormone panel test and share results with a certified doctor.'
  ];

  // Specific risk triggers
  const highRisk = assessments.find((a) => a.riskLevel === 'HIGH' || a.riskLevel === 'CRITICAL');
  if (highRisk) {
    list.unshift(`⚠️ Schedule an appointment with a gynecologist to evaluate your ${highRisk.conditionType} screening score.`);
    if (highRisk.conditionType === 'PCOS' || highRisk.conditionType === 'PCOD') {
      list.push('Prioritize a low-glycemic meal plan containing fiber, lean protein, and leafy greens to balance blood sugar.');
      list.push('Incorporate 30 minutes of strength training exercises to increase insulin receptivity.');
    } else if (highRisk.conditionType.includes('THYROID')) {
      list.push('Request lab screenings to verify TSH, Free T3, and Free T4 levels.');
    }
  }

  if (bmi > 25) {
    list.push('Optimize daily fiber intake and reduce processed refined sugars to help control body mass.');
  }

  if (list.length < 5) {
    list.push('Target 7.5 to 8.5 hours of high-quality sleep nightly to control biological stress hormone spikes.');
    list.push('Drink at least 2.5 liters of water daily to maintain cellular hydration.');
  }

  return list;
};

export default getPersonalizedRecommendations;
