import { callGemini } from '../gemini.service.js';
import logger from '../../utils/logger.js';

export const HormonalReportAnalyzer = {
  /**
   * Analyze hormonal panel (LH, FSH, AMH, Testosterone, etc.) and return AI interpretation.
   * @param {Array<object>} extractedValues - [{ testName, value, unit, referenceRange, isAbnormal, flagDirection }]
   * @returns {Promise<object>} { aiInterpretation, aiInsights, relatedConditions }
   */
  async analyze(extractedValues) {
    logger.info('[HormonalReportAnalyzer] Analyzing hormonal values...');

    const lh = extractedValues.find(v => v.testName === 'LH');
    const fsh = extractedValues.find(v => v.testName === 'FSH');
    const ratio = extractedValues.find(v => v.testName === 'LH/FSH Ratio');
    const testosterone = extractedValues.find(v => v.testName === 'Testosterone') || extractedValues.find(v => v.testName === 'Testosterone (Total)');
    const amh = extractedValues.find(v => v.testName === 'AMH');

    // Determine clinical indicators
    let isPcosRisk = false;
    const indicators = [];

    if (ratio && parseFloat(ratio.value) > 2.0) {
      isPcosRisk = true;
      indicators.push('Elevated LH/FSH Ratio (> 2.0)');
    }
    if (testosterone && testosterone.flagDirection === 'high') {
      isPcosRisk = true;
      indicators.push('Elevated Total Testosterone');
    }
    if (amh && amh.flagDirection === 'high') {
      isPcosRisk = true;
      indicators.push('Elevated Anti-Müllerian Hormone (AMH)');
    }

    const pattern = isPcosRisk 
      ? `Hormonal profile consistent with hyperandrogenism/PCOS markers (${indicators.join(', ')})`
      : 'Normal Hormonal Profile';

    const relatedConditions = isPcosRisk ? ['PCOS', 'Hormonal Imbalance'] : ['Hormonal Imbalance'];

    // 2. Try Gemini analysis
    try {
      const prompt = `
You are a specialist in gynecological endocrinology.
Analyze these hormone panel values:
${JSON.stringify(extractedValues)}

Identified Clinical Pattern: ${pattern}

Format the response strictly as a JSON object matching this schema:
{
  "interpretation": "A 100-word patient-friendly clinical interpretation of these results. Explain LH/FSH ratio, Testosterone, and AMH findings. Cite the Rotterdam Criteria. Do not diagnose directly.",
  "insights": [
    "Insight bullet 1: explaining LH/FSH ratio significance or hormonal balance",
    "Insight bullet 2: explaining androgen/Testosterone or AMH levels implication",
    "Insight bullet 3: recommended next clinical steps (e.g. pelvic ultrasound, symptoms tracking)"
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
      logger.error('[HormonalReportAnalyzer] Gemini call failed, using deterministic template fallback:', err.message);
    }

    // 3. Fallback Template
    return this.buildFallback(extractedValues, pattern, relatedConditions, isPcosRisk);
  },

  /**
   * Helper to build a deterministic clinical fallback.
   */
  buildFallback(values, pattern, relatedConditions, isPcosRisk) {
    const lh = values.find(v => v.testName === 'LH');
    const fsh = values.find(v => v.testName === 'FSH');
    const ratio = values.find(v => v.testName === 'LH/FSH Ratio');
    const testosterone = values.find(v => v.testName === 'Testosterone') || values.find(v => v.testName === 'Testosterone (Total)');
    const amh = values.find(v => v.testName === 'AMH');

    let interpretation = `Your hormonal panel report shows a ${isPcosRisk ? 'pattern of hormonal markers that can be seen in reproductive disorders' : 'stable hormonal profile'}. `;
    const insights = [];

    if (lh && fsh) {
      interpretation += `LH was ${lh.value} ${lh.unit} and FSH was ${fsh.value} ${fsh.unit}. `;
      if (ratio) {
        interpretation += `This yields an LH/FSH ratio of ${ratio.value}. `;
        if (parseFloat(ratio.value) > 2.0) {
          insights.push(`An LH/FSH ratio of ${ratio.value} is elevated (normal: < 2.0), which is a common signature in PCOS related to irregular follicular development.`);
        } else {
          insights.push(`The LH/FSH ratio is ${ratio.value}, representing balanced gonadotropin secretion.`);
        }
      }
    }

    if (testosterone) {
      interpretation += `Testosterone is measured at ${testosterone.value} ${testosterone.unit} (normal: ${testosterone.referenceRange}). `;
      if (testosterone.flagDirection === 'high') {
        insights.push(`Elevated testosterone levels (${testosterone.value} ${testosterone.unit}) indicate biochemical hyperandrogenism.`);
      }
    }

    if (amh) {
      interpretation += `AMH is ${amh.value} ${amh.unit} (normal: ${amh.referenceRange}). `;
      if (amh.flagDirection === 'high') {
        insights.push(`High AMH (${amh.value} ${amh.unit}) is frequently associated with an increased count of antral follicles (polycystic ovaries).`);
      }
    }

    interpretation += 'In accordance with the Rotterdam Criteria, these hormonal indicators must be combined with clinical symptoms (such as irregular cycles or hirsutism) and/or a pelvic ultrasound for a diagnostic assessment. We recommend consulting a gynecologist or clinical endocrinologist for a full review.';
    insights.push('Consult a gynecologist to correlate these values with clinical symptoms.');
    insights.push('Consider combining these lab results with a pelvic ultrasound to evaluate antral follicle count.');

    return {
      aiInterpretation: interpretation,
      aiInsights: insights,
      relatedConditions
    };
  }
};

export default HormonalReportAnalyzer;
