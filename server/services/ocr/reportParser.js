import { AI_CONFIG } from '../../config/openai.js';
import logger from '../../utils/logger.js';

// Standard reference library for local fallback parsing
const LAB_REFERENCE_LIBRARY = [
  { name: 'TSH', min: 0.4, max: 4.0, unit: 'mIU/L', term: 'Thyroid Stimulating Hormone' },
  { name: 'Free T4', min: 0.8, max: 1.8, unit: 'ng/dL', term: 'Thyroxine' },
  { name: 'Free T3', min: 2.3, max: 4.2, unit: 'pg/mL', term: 'Triiodothyronine' },
  { name: 'Hemoglobin', min: 12.0, max: 16.0, unit: 'g/dL', term: 'Hemoglobin concentration' },
  { name: 'LH', min: 2.0, max: 15.0, unit: 'mIU/mL', term: 'Luteinizing Hormone' },
  { name: 'FSH', min: 3.0, max: 10.0, unit: 'mIU/mL', term: 'Follicle Stimulating Hormone' },
  { name: 'LH/FSH Ratio', min: 0.0, max: 2.0, unit: '', term: 'LH to FSH Ratio' },
  { name: 'Testosterone (Total)', min: 15, max: 70, unit: 'ng/dL', term: 'Total Testosterone' },
  { name: 'Testosterone', min: 15, max: 70, unit: 'ng/dL', term: 'Total Testosterone' },
  { name: 'DHEA-S', min: 45, max: 270, unit: 'µg/dL', term: 'Dehydroepiandrosterone Sulfate' },
  { name: 'Fasting Glucose', min: 70, max: 100, unit: 'mg/dL', term: 'Fasting Blood Glucose' },
  { name: 'HbA1c', min: 0.0, max: 5.7, unit: '%', term: 'Glycated Hemoglobin' },
  { name: 'HOMA-IR', min: 0.0, max: 2.5, unit: '', term: 'Insulin Resistance Index' },
  { name: 'Total Cholesterol', min: 0, max: 200, unit: 'mg/dL', term: 'Total Cholesterol' },
  { name: 'Triglycerides', min: 0, max: 150, unit: 'mg/dL', term: 'Triglycerides' },
  { name: 'HDL', min: 50, max: 150, unit: 'mg/dL', term: 'High Density Lipoprotein' },
  { name: 'LDL', min: 0, max: 100, unit: 'mg/dL', term: 'Low Density Lipoprotein' }
];

/**
 * Local parser utilizing regex matching.
 */
const runLocalRegexParser = (ocrText) => {
  logger.info('[ReportParser] OpenAI unavailable. Running local regex parser.');
  
  const parsedValues = [];
  const flaggedParameters = [];
  const relatedConditions = new Set();

  LAB_REFERENCE_LIBRARY.forEach((param) => {
    // Regex matching parameter name and trailing number (e.g. "TSH: 6.8" or "TSH 6.8")
    const regex = new RegExp(`(?:${param.name.replace('(', '\\(').replace(')', '\\)')})\\s*[:\\-\\s]\\s*([\\d\\.]+)`, 'i');
    const match = ocrText.match(regex);

    if (match) {
      const val = parseFloat(match[1]);
      let status = 'NORMAL';
      let concern = '';
      let recommendation = '';

      if (param.name === 'HDL') {
        // HDL is good cholesterol; lower is worse
        if (val < param.min) {
          status = 'LOW';
          concern = `Low HDL cholesterol (${val} ${param.unit}). HDL protects cardiac health.`;
          recommendation = 'Increase physical activity and consume healthy fats (nuts, seeds, olive oil).';
        }
      } else {
        if (val > param.max) {
          status = val > param.max * 1.5 ? 'CRITICAL' : 'HIGH';
          concern = `Elevated ${param.term || param.name} levels. Measured ${val} ${param.unit} (Normal range: ${param.min}-${param.max}).`;
          recommendation = `Consult your doctor. For high ${param.name}, review lifestyle, dietary, or medicinal adjustments.`;
        } else if (val < param.min) {
          status = 'LOW';
          concern = `Low ${param.term || param.name} levels. Measured ${val} ${param.unit} (Normal range: ${param.min}-${param.max}).`;
          recommendation = `Discuss low ${param.name} with your doctor to assess underlying deficiencies.`;
        }
      }

      const refRange = param.name === 'HDL' ? `>${param.min}` : (param.min === 0 ? `<${param.max}` : `${param.min}–${param.max}`);

      parsedValues.push({
        parameter: param.name,
        value: val.toString(),
        unit: param.unit,
        referenceRange: refRange,
        status
      });

      if (status !== 'NORMAL') {
        flaggedParameters.push({
          parameter: param.name,
          value: val.toString(),
          concern,
          recommendation
        });

        // Map parameters to conditions
        if (['TSH', 'Free T4', 'Free T3'].includes(param.name)) {
          relatedConditions.add('Thyroid Disorders');
        }
        if (['LH', 'FSH', 'LH/FSH Ratio', 'Testosterone', 'Testosterone (Total)', 'DHEA-S'].includes(param.name)) {
          relatedConditions.add('PCOS / Hormonal Imbalance');
        }
        if (['Fasting Glucose', 'HbA1c', 'HOMA-IR'].includes(param.name)) {
          relatedConditions.add('Metabolic Dysfunction / Insulin Resistance');
        }
      }
    }
  });

  // Compile a plain summary
  let aiInterpretation = 'Your blood test report has been analyzed. ';
  if (flaggedParameters.length > 0) {
    aiInterpretation += `We flagged ${flaggedParameters.length} values outside standard reference limits: ${flaggedParameters.map(f => f.parameter).join(', ')}. `;
    aiInterpretation += 'Please consult a clinician to evaluate these specific variations.';
  } else {
    aiInterpretation += 'All analyzed parameters are within standard reference ranges.';
  }

  const aiInsights = flaggedParameters.map((f) => f.concern);
  
  return {
    parsedValues,
    aiInterpretation,
    aiInsights,
    flaggedParameters,
    relatedConditions: Array.from(relatedConditions)
  };
};

/**
 * Parse OCR raw text to structured report summaries.
 * @param {string} ocrText - Cleaned report text.
 * @param {string} reportType - Type of report.
 * @returns {Promise<object>} Structured results.
 */
export const parseReportText = async (ocrText, reportType) => {
  const systemPrompt = `You are a clinical laboratory report interpreter for FemWell AI.
Analyze the following raw OCR text extracted from a ${reportType} report:
"${ocrText}"

You must output a single valid JSON block. Do NOT include markdown code blocks.
The JSON must follow this schema exactly:
{
  "parsedValues": [
    { "parameter": string, "value": string, "unit": string, "referenceRange": string, "status": "NORMAL" | "LOW" | "HIGH" | "CRITICAL" }
  ],
  "aiInterpretation": string (100-word plain-language summary of what the report means),
  "aiInsights": string[] (3-5 bullet points explaining key findings),
  "flaggedParameters": [
    { "parameter": string, "value": string, "concern": string, "recommendation": string }
  ],
  "relatedConditions": string[] (such as ["PCOS", "Hypothyroidism"])
}

CRITICAL: Review numerical values against reference ranges. If any values are out of bounds, flag them. Never provide a direct medical diagnosis. Always maintain educational preventive guidance.`;

  if (AI_CONFIG.openaiKey) {
    try {
      logger.info('[ReportParser] Initiating cloud OpenAI chat completion for report parsing.');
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
          temperature: 0.2
        })
      });

      if (response.ok) {
        const json = await response.json();
        return JSON.parse(json.choices[0].message.content);
      }
      logger.error(`[ReportParser] OpenAI API response failure. Status: ${response.status}`);
    } catch (err) {
      logger.error('[ReportParser] OpenAI report parsing crashed:', err.message);
    }
  }

  // Local parser fallback
  return runLocalRegexParser(ocrText);
};

export default parseReportText;
