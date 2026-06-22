import { callGemini } from '../gemini.service.js';
import logger from '../../utils/logger.js';

export const ThyroidReportAnalyzer = {
  /**
   * Analyze thyroid panel and return AI interpretation and insights.
   * @param {Array<object>} extractedValues - [{ testName, value, unit, referenceRange, isAbnormal, flagDirection }]
   * @returns {Promise<object>} { aiInterpretation, aiInsights, relatedConditions }
   */
  async analyze(extractedValues) {
    logger.info('[ThyroidReportAnalyzer] Analyzing thyroid values...');

    const tsh = extractedValues.find(v => v.testName === 'TSH');
    const freeT4 = extractedValues.find(v => v.testName === 'Free T4') || extractedValues.find(v => v.testName === 'T4');
    const freeT3 = extractedValues.find(v => v.testName === 'Free T3') || extractedValues.find(v => v.testName === 'T3');

    // 1. Determine clinical pattern
    let pattern = 'Normal Thyroid Function';
    let isHypo = false;
    let isHyper = false;
    let isSubclinicalHypo = false;
    let isSubclinicalHyper = false;

    if (tsh) {
      const tshVal = parseFloat(tsh.value);
      const isTshHigh = tsh.flagDirection === 'high';
      const isTshLow = tsh.flagDirection === 'low';

      const t4Val = freeT4 ? parseFloat(freeT4.value) : null;
      const isT4Low = freeT4 ? freeT4.flagDirection === 'low' : false;
      const isT4High = freeT4 ? freeT4.flagDirection === 'high' : false;

      if (isTshHigh) {
        if (isT4Low) {
          pattern = 'Primary Hypothyroidism';
          isHypo = true;
        } else {
          pattern = 'Subclinical Hypothyroidism';
          isSubclinicalHypo = true;
        }
      } else if (isTshLow) {
        if (isT4High) {
          pattern = 'Primary Hyperthyroidism';
          isHyper = true;
        } else {
          pattern = 'Subclinical Hyperthyroidism';
          isSubclinicalHyper = true;
        }
      }
    }

    const relatedConditions = [];
    if (isHypo || isSubclinicalHypo) relatedConditions.push('Hypothyroidism');
    if (isHyper || isSubclinicalHyper) relatedConditions.push('Hyperthyroidism');
    if (relatedConditions.length === 0) relatedConditions.push('Thyroid Health');

    // 2. Try Gemini analysis
    try {
      const prompt = `
You are a clinical endocrinology specialist.
Analyze these thyroid panel lab values:
${JSON.stringify(extractedValues)}

Identified Clinical Pattern: ${pattern}

Format the response strictly as a JSON object matching this schema:
{
  "interpretation": "A 100-word patient-friendly clinical interpretation explaining what these results and the ${pattern} pattern mean. Cite the American Thyroid Association (ATA) Guidelines. Do not diagnose directly.",
  "insights": [
    "Insight bullet 1: explaining TSH level implication",
    "Insight bullet 2: explaining thyroid hormone levels implication",
    "Insight bullet 3: recommended clinical next steps (e.g. consult endocrinologist, antibody testing)"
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
      logger.error('[ThyroidReportAnalyzer] Gemini call failed, using deterministic template fallback:', err.message);
    }

    // 3. Deterministic Fallback Template
    return this.buildFallback(extractedValues, pattern, relatedConditions);
  },

  /**
   * Helper to build a deterministic clinical fallback.
   */
  buildFallback(values, pattern, relatedConditions) {
    const tsh = values.find(v => v.testName === 'TSH');
    const freeT4 = values.find(v => v.testName === 'Free T4') || values.find(v => v.testName === 'T4');
    
    let interpretation = `Your thyroid panel report indicates a profile consistent with ${pattern}. `;
    const insights = [];

    if (tsh) {
      interpretation += `TSH was measured at ${tsh.value} ${tsh.unit} (normal: ${tsh.referenceRange}). `;
      if (tsh.flagDirection === 'high') {
        insights.push(`TSH is elevated at ${tsh.value} ${tsh.unit}, signaling that the pituitary gland is stimulating the thyroid to produce more hormones.`);
      } else if (tsh.flagDirection === 'low') {
        insights.push(`TSH is suppressed at ${tsh.value} ${tsh.unit}, which may indicate thyroid overactivity.`);
      } else {
        insights.push(`TSH is within the normal physiological range (${tsh.value} ${tsh.unit}).`);
      }
    }

    if (freeT4) {
      interpretation += `Free T4 was measured at ${freeT4.value} ${freeT4.unit} (normal: ${freeT4.referenceRange}). `;
      if (freeT4.flagDirection === 'low') {
        insights.push(`Free T4 hormone level is low, consistent with decreased thyroid output.`);
      } else if (freeT4.flagDirection === 'high') {
        insights.push(`Free T4 hormone level is elevated, consistent with excessive thyroid output.`);
      } else {
        insights.push(`Free T4 is normal at ${freeT4.value} ${freeT4.unit}, representing stable circulating hormone.`);
      }
    }

    interpretation += 'According to the American Thyroid Association (ATA) guidelines, these findings require clinical correlation. We recommend sharing these results with an endocrinologist to evaluate if treatment or antibody testing is indicated.';
    insights.push('Share this report with an endocrinologist or primary care physician.');
    insights.push('Consider tracking resting heart rate and temperature trends, which can correlate with thyroid status.');

    return {
      aiInterpretation: interpretation,
      aiInsights: insights,
      relatedConditions
    };
  }
};

export default ThyroidReportAnalyzer;
