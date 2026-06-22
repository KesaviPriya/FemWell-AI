import { AI_CONFIG } from '../../config/openai.js';
import logger from '../../utils/logger.js';

/**
 * Analyze free-form symptom descriptions submitted by a user.
 * @param {string} symptomText - Free-form text describing discomfort.
 * @returns {Promise<object>} Parsed symptoms, associated conditions, and recommendation markers.
 */
export const analyzeSymptoms = async (symptomText) => {
  const systemPrompt = `You are a clinical screening assistant for FemWell AI.
Analyze the following free-form description of physical symptoms:
"${symptomText}"

Output a valid JSON block containing:
{
  "identifiedSymptoms": string[] (normalized names of symptoms identified),
  "potentialConditions": [
    { "condition": "PCOS" | "PCOD" | "HYPOTHYROIDISM" | "HYPERTHYROIDISM" | "UTERINE_FIBROIDS" | "ENDOMETRIOSIS" | "ENDOMETRIAL_CANCER", "probability": "LOW" | "MODERATE" | "HIGH", "reason": string }
  ],
  "recommendedScreens": string[] (assessment screening tools they should complete on the app),
  "isUrgent": boolean,
  "guidance": string (general educational tips)
}

CRITICAL: Keep the output strictly as a JSON block. Never diagnose; present educational screenings. Include our standard medical disclaimer inside guidance.`;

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
      logger.error('[SymptomAnalyzer] OpenAI query error:', err.message);
    }
  }

  // Local fallback
  logger.warn('[SymptomAnalyzer] Cloud AI services unavailable. Running regex matches.');
  const text = symptomText.toLowerCase();

  const identified = [];
  const potential = [];
  const screens = [];
  let isUrgent = false;

  if (text.includes('period') || text.includes('cycle') || text.includes('irregular') || text.includes('missed')) {
    identified.push('Irregular menstruation');
    potential.push({
      condition: 'PCOS',
      probability: 'MODERATE',
      reason: 'Irregular cycles and menstrual variations correlate highly with ovulatory dysfunction.'
    });
    screens.push('PCOS');
  }

  if (text.includes('fatigue') || text.includes('cold') || text.includes('tired') || text.includes('sluggish')) {
    identified.push('Fatigue');
    potential.push({
      condition: 'HYPOTHYROIDISM',
      probability: 'MODERATE',
      reason: 'Generalized sluggishness, low energy, and metabolic slowness indicate primary thyroid underactivity.'
    });
    screens.push('HYPOTHYROIDISM');
  }

  if (text.includes('pain') || text.includes('cramp') || text.includes('pelvic')) {
    identified.push('Pelvic pain');
    potential.push({
      condition: 'ENDOMETRIOSIS',
      probability: 'MODERATE',
      reason: 'Chronic pelvic discomfort and painful cycles are primary symptoms of ectopic endometrial tissue.'
    });
    screens.push('ENDOMETRIOSIS');
  }

  if (text.includes('bleed') || text.includes('heavy') || text.includes('clot')) {
    identified.push('Heavy bleeding');
    potential.push({
      condition: 'UTERINE_FIBROIDS',
      probability: 'MODERATE',
      reason: 'Excessive menstrual flow and pelvic pressure may suggest fibroid formations.'
    });
    screens.push('UTERINE_FIBROIDS');
  }

  if (text.includes('postmenopausal') || text.includes('spotting') || (text.includes('bleed') && text.includes('old'))) {
    identified.push('Abnormal vaginal spotting');
    potential.push({
      condition: 'ENDOMETRIAL_CANCER',
      probability: 'HIGH',
      reason: 'Postmenopausal or unexplained spotting warrants immediate assessment.'
    });
    isUrgent = true;
    screens.push('ENDOMETRIAL_CANCER');
  }

  if (identified.length === 0) {
    identified.push('General discomfort');
    screens.push('GENERAL');
  }

  return {
    identifiedSymptoms: identified,
    potentialConditions: potential,
    recommendedScreens: screens,
    isUrgent,
    guidance: 'Symptoms analyzed reflect menstrual, endocrine, or pelvic variations. Please complete the recommended screening questions on the dashboard. Note that FemWell AI is a screening tool, not a medical diagnosis.'
  };
};

export default analyzeSymptoms;
