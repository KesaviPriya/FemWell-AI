import { callGemini } from '../gemini.service.js';
import logger from '../../utils/logger.js';

export const UltrasoundReportAnalyzer = {
  /**
   * Analyze ultrasound report findings and return AI interpretation.
   * @param {Array<object>} extractedValues - [{ testName, value, unit, referenceRange, isAbnormal, flagDirection }]
   * @returns {Promise<object>} { aiInterpretation, aiInsights, relatedConditions }
   */
  async analyze(extractedValues) {
    logger.info('[UltrasoundReportAnalyzer] Analyzing ultrasound findings...');

    const cysts = extractedValues.find(v => v.testName === 'Ovarian Cysts');
    const follicles = extractedValues.find(v => v.testName === 'Ovarian Follicle Count');
    const et = extractedValues.find(v => v.testName === 'Endometrial Thickness');
    const fibroids = extractedValues.find(v => v.testName === 'Uterine Fibroids');

    const relatedConditions = [];
    const findingsList = [];

    if (cysts && cysts.value === 'Present') {
      relatedConditions.push('PCOS', 'Ovarian Cysts');
      findingsList.push('Ovarian cysts detected');
    }
    if (follicles && parseFloat(follicles.value) >= 12) {
      if (!relatedConditions.includes('PCOS')) relatedConditions.push('PCOS');
      findingsList.push(`Antral follicle count of ${follicles.value} (Rotterdam threshold is >= 12 per ovary)`);
    }
    if (et && et.flagDirection === 'high') {
      relatedConditions.push('Uterine Fibroids', 'Endometrial Anomalies');
      findingsList.push(`Thickened endometrium at ${et.value} mm`);
    }
    if (fibroids && fibroids.value === 'Present') {
      if (!relatedConditions.includes('Uterine Fibroids')) relatedConditions.push('Uterine Fibroids');
      findingsList.push('Uterine fibroids detected');
    }

    if (relatedConditions.length === 0) {
      relatedConditions.push('Reproductive Health');
    }

    const pattern = findingsList.length > 0 
      ? `Ultrasound findings indicate: ${findingsList.join(', ')}`
      : 'Unremarkable Pelvic Ultrasound (Normal structures)';

    // 2. Try Gemini analysis
    try {
      const prompt = `
You are a specialist in gynecological radiology and ultrasound diagnostics.
Analyze these pelvic ultrasound findings:
${JSON.stringify(extractedValues)}

Identified Clinical Findings Pattern: ${pattern}

Format the response strictly as a JSON object matching this schema:
{
  "interpretation": "A 100-word patient-friendly clinical interpretation of these pelvic ultrasound findings. Mention cysts, follicle count (Rotterdam criteria), endometrial thickness, and uterine fibroid findings as applicable. Cite professional guidelines (Rotterdam, ACOG). Do not diagnose directly.",
  "insights": [
    "Insight bullet 1: explaining the ovarian findings (cysts or follicles) and their significance",
    "Insight bullet 2: explaining uterine or endometrial thickness findings and their significance",
    "Insight bullet 3: recommended clinical next steps (e.g. consult gynecologist, correlate with cycle phase, repeat ultrasound)"
  ]
}
`;

      const result = await callGemini(prompt, undefined, true);
      if (result && result.interpretation && Array.isArray(result.insights)) {
        return {
          aiInterpretation: result.interpretation,
          aiInsights: result.insights,
          relatedConditions
        };
      }
    } catch (err) {
      logger.error('[UltrasoundReportAnalyzer] Gemini call failed, using deterministic template fallback:', err.message);
    }

    // 3. Fallback Template
    return this.buildFallback(extractedValues, pattern, relatedConditions);
  },

  /**
   * Helper to build a deterministic clinical fallback.
   */
  buildFallback(values, pattern, relatedConditions) {
    const cysts = values.find(v => v.testName === 'Ovarian Cysts');
    const follicles = values.find(v => v.testName === 'Ovarian Follicle Count');
    const et = values.find(v => v.testName === 'Endometrial Thickness');
    const fibroids = values.find(v => v.testName === 'Uterine Fibroids');

    let interpretation = `Your pelvic ultrasound report shows ${cysts?.value === 'Present' || follicles?.isAbnormal || et?.isAbnormal || fibroids?.value === 'Present' ? 'findings that warrant clinical correlation' : 'normal reproductive structures'}. `;
    const insights = [];

    if (cysts) {
      interpretation += `Ovarian cysts: ${cysts.value}. `;
      if (cysts.value === 'Present') {
        insights.push('Fluid-filled sacs (cysts) are observed on the ovary. Most are functional, but clinical tracking is recommended.');
      }
    }

    if (follicles) {
      interpretation += `Follicle count: ${follicles.value} per ovary. `;
      if (parseFloat(follicles.value) >= 12) {
        insights.push(`An antral follicle count of ${follicles.value} per ovary meets the Rotterdam Criteria threshold (≥12 follicles of 2-9mm) typical of polycystic ovarian morphology.`);
      } else {
        insights.push(`Antral follicle count of ${follicles.value} is within normal parameters.`);
      }
    }

    if (et) {
      interpretation += `Endometrial thickness: ${et.value} mm. `;
      if (et.flagDirection === 'high') {
        insights.push(`Endometrial thickness of ${et.value} mm is slightly elevated (reference threshold ≤10 mm), which can vary depending on your menstrual cycle phase.`);
      }
    }

    if (fibroids) {
      interpretation += `Uterine fibroids: ${fibroids.value}. `;
      if (fibroids.value === 'Present') {
        insights.push('Uterine fibroids (non-cancerous muscular growths) were identified. Their impact depends on size and location.');
      }
    }

    interpretation += 'All structural findings should be discussed with your gynecologist to correlate with menstrual history, pelvic pain, or other symptoms.';
    insights.push('Schedule a follow-up consultation with your gynecologist to review these imaging findings.');
    insights.push('Correlate these imaging findings with cycle-specific symptom logs.');

    return {
      aiInterpretation: interpretation,
      aiInsights: insights,
      relatedConditions
    };
  }
};

export default UltrasoundReportAnalyzer;
