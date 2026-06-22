import { AI_CONFIG } from '../../config/openai.js';
import logger from '../../utils/logger.js';

/**
 * Generate/update the User's Endocrine Digital Twin profile.
 * @param {object} twinPayload - Patient health variables.
 * @returns {Promise<object>} The Digital Twin profile object.
 */
export const generateDigitalTwin = async (twinPayload) => {
  const { user = {}, score = {}, assessments = [], symptoms = [], cycles = [] } = twinPayload;

  const assessmentsSummary = assessments
    .map((a) => `${a.conditionType}: ${a.riskLevel} (Score: ${a.riskScore}/100)`)
    .join(', ');

  const systemPrompt = `You are a molecular biochemistry and endocrine modeling assistant for FemWell AI.
Compile a detailed clinical "Digital Twin" summary modeling the user's biological health state.

User Profile:
- Name: ${user.name}
- Age: ${user.age}
- BMI: ${user.BMI}
- Health Score: ${score.overallScore || 'N/A'}/100
- Assessments: ${assessmentsSummary || 'None completed'}
- Symptoms logged count: ${symptoms.length}
- Cycles logged count: ${cycles.length}

Output a single valid JSON block containing:
{
  "riskProfileSummary": string (100-word biochemical summary),
  "hormonalPatternIndicators": {
    "estrogenStatus": "NORMAL" | "ESTROGEN_DOMINANCE" | "LOW_ESTROGEN",
    "androgenStatus": "NORMAL" | "ELEVATED_ANDROGENS",
    "thyroidStatus": "EUTHYROID" | "HYPOTHYROID_INDICATIONS" | "HYPERTHYROID_INDICATIONS",
    "insulinStatus": "INSULIN_SENSITIVE" | "INSULIN_RESISTANT_SUGGESTION"
  },
  "lifestyleFactorSummary": string (summary of sleep, exercise, and diet variables),
  "cycleHealthSummary": string (regularity, flow pattern overview),
  "predictedRiskTrajectory6Months": {
    "PCOS": "STABLE" | "IMPROVING" | "ESCALATING",
    "Thyroid": "STABLE" | "IMPROVING" | "ESCALATING",
    "PelvicPain": "STABLE" | "IMPROVING" | "ESCALATING"
  },
  "personalizedActionPlan": string[] (5 specific clinical steps)
}

CRITICAL: Return ONLY JSON. Maintain an educational preventive tone. Include a medical disclaimer.`;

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
      logger.error('[DigitalTwin] OpenAI query error:', err.message);
    }
  }

  // Local fallback
  logger.warn('[DigitalTwin] Cloud AI services offline. Serving local digital twin profile.');

  const hasHighAndrogen = assessments.some(
    (a) => (a.conditionType === 'PCOS' || a.conditionType === 'PCOD') && a.riskScore > 50
  );
  const hasHypo = assessments.some(
    (a) => a.conditionType === 'HYPOTHYROIDISM' && a.riskScore > 50
  );

  return {
    riskProfileSummary: `Biological twin model for ${user.name} indicates metabolic and endocrine pathways are stable, with secondary markers suggesting monitoring of ${hasHighAndrogen ? 'androgenic pathways' : 'general hormonal balance'}.`,
    hormonalPatternIndicators: {
      estrogenStatus: 'NORMAL',
      androgenStatus: hasHighAndrogen ? 'ELEVATED_ANDROGENS' : 'NORMAL',
      thyroidStatus: hasHypo ? 'HYPOTHYROID_INDICATIONS' : 'EUTHYROID',
      insulinStatus: hasHighAndrogen ? 'INSULIN_RESISTANT_SUGGESTION' : 'INSULIN_SENSITIVE'
    },
    lifestyleFactorSummary: 'Activity and stress markers suggest minor adaptations in physical load and meal timing would support cortisol stabilization.',
    cycleHealthSummary: cycles.length > 0 && !cycles[0].isRegular 
      ? 'Anovulatory cycles indicated by irregular spacing of menstrual logs.' 
      : 'Eumenorrheic cycle spacing indicated by recent entries.',
    predictedRiskTrajectory6Months: {
      PCOS: hasHighAndrogen ? 'ESCALATING' : 'STABLE',
      Thyroid: hasHypo ? 'ESCALATING' : 'STABLE',
      PelvicPain: 'STABLE'
    },
    personalizedActionPlan: [
      'Confirm physical markers via a formal biochemical serum screening panel.',
      'Transition to an anti-inflammatory nutrition regimen.',
      'Log menstrual flow details, pain indices, and fatigue variables daily.',
      'Engage in strength-building exercises to support muscle glycogen storage.',
      'Consult a primary gynecologist to coordinate clinical wellness goals.'
    ]
  };
};

export default generateDigitalTwin;
