import LabValueExtractor from './LabValueExtractor.service.js';
import ThyroidReportAnalyzer from './ThyroidReportAnalyzer.service.js';
import HormonalReportAnalyzer from './HormonalReportAnalyzer.service.js';
import UltrasoundReportAnalyzer from './UltrasoundReportAnalyzer.service.js';
import { callGemini } from '../gemini.service.js';
import labReferenceRanges from '../../config/labReferenceRanges.js';
import logger from '../../utils/logger.js';

export const ReportIntelligenceOrchestrator = {
  /**
   * Check if the OCR text contains common clinical keywords to verify it is a valid medical report.
   */
  isValidMedicalReport(ocrText) {
    const text = (ocrText || '').toLowerCase();

    // Highly specific clinical terms - finding even 1 is sufficient
    const specificTerms = [
      'tsh', 'free t4', 'free t3', 'thyroxine', 'triiodothyronine', 'thyrotropin',
      'lh/fsh', 'amh', 'prolactin', 'estradiol', 'progesterone', 'endometrial thickness',
      'ultrasound findings', 'reference range', 'reference interval', 'antral follicle'
    ];

    for (const term of specificTerms) {
      const regex = new RegExp(`\\b${term.replace('(', '\\(').replace(')', '\\)')}\\b`, 'i');
      if (regex.test(text)) return true;
    }

    // General clinical terms - require at least 2 distinct matches
    const generalTerms = [
      'thyroid', 'lh', 'fsh', 'testosterone', 'ultrasound', 'ovary', 'ovarian',
      'uterus', 'uterine', 'cervix', 'cervical', 'endometrium', 'follicle',
      'cyst', 'cysts', 'fibroid', 'fibroids', 'hemoglobin', 'glucose', 'hba1c',
      'cholesterol', 'triglyceride', 'triglycerides', 'hdl', 'ldl', 'insulin',
      'cbc', 'lipid', 'lab', 'patient', 'clinic', 'specimen', 'serum', 'blood test'
    ];

    let matchCount = 0;
    for (const term of generalTerms) {
      const regex = new RegExp(`\\b${term}\\b`, 'i');
      if (regex.test(text)) {
        matchCount++;
        if (matchCount >= 2) return true;
      }
    }

    return false;
  },

  /**
   * Process a report document.
   * Extracts values, analyzes clinical patterns, generates AI interpretations,
   * and populates the schema fields.
   * @param {object} reportDoc - Mongoose Report document.
   * @returns {Promise<object>} The updated report document details.
   */
  async process(reportDoc) {
    const { ocrRawText, reportType } = reportDoc;
    logger.info(`[ReportIntelligenceOrchestrator] Processing report ${reportDoc._id} of type ${reportType}`);

    if (!ocrRawText || ocrRawText.trim().length === 0) {
      throw new Error('No raw OCR text available to analyze.');
    }

    if (!this.isValidMedicalReport(ocrRawText)) {
      throw new Error('Invalid document structure: The uploaded file does not appear to be a clinical lab sheet, blood test, or pelvic ultrasound report. Please upload a valid medical report.');
    }

    // 1. Extract lab values
    const extractedValues = LabValueExtractor.extractLabValues(ocrRawText, reportType);

    // Map extracted values to mongoose parsedValues schema structure
    const parsedValues = extractedValues.map(v => ({
      parameter: v.testName,
      value: v.value,
      unit: v.unit || '',
      referenceRange: v.referenceRange || '',
      status: v.isAbnormal 
        ? (v.flagDirection === 'high' ? 'HIGH' : 'LOW')
        : 'NORMAL'
    }));

    // 2. Select and run report-specific analyzer
    let analysisResult;
    const type = (reportType || '').toUpperCase();

    if (type === 'THYROID_PANEL') {
      analysisResult = await ThyroidReportAnalyzer.analyze(extractedValues);
    } else if (type === 'HORMONE_PANEL' || type === 'PCOS_PANEL') {
      analysisResult = await HormonalReportAnalyzer.analyze(extractedValues);
    } else if (type === 'ULTRASOUND') {
      analysisResult = await UltrasoundReportAnalyzer.analyze(extractedValues);
    } else {
      // General fall-back analyzer for other report types
      analysisResult = await this.runGenericAnalysis(extractedValues, reportType, ocrRawText);
    }

    // 3. Compile flagged parameters
    const flaggedParameters = [];
    extractedValues.forEach(v => {
      if (v.isAbnormal) {
        const rangeConfig = labReferenceRanges[v.testName];
        const concern = v.flagDirection === 'high'
          ? `Elevated ${v.testName} level. Measured ${v.value} ${v.unit || ''} (Normal range: ${v.referenceRange}).`
          : `Low ${v.testName} level. Measured ${v.value} ${v.unit || ''} (Normal range: ${v.referenceRange}).`;
        
        const recommendation = rangeConfig
          ? `Discuss this ${v.flagDirection} ${v.testName} result with your doctor to assess potential metabolic or clinical factors.`
          : `Consult your doctor regarding this out-of-range value.`;

        flaggedParameters.push({
          parameter: v.testName,
          value: v.value,
          concern,
          recommendation
        });
      }
    });

    // 4. Update and populate the report document fields
    reportDoc.parsedValues = parsedValues;
    reportDoc.aiInterpretation = analysisResult.aiInterpretation;
    reportDoc.aiInsights = analysisResult.aiInsights;
    reportDoc.flaggedParameters = flaggedParameters;
    reportDoc.relatedConditions = analysisResult.relatedConditions || [];
    reportDoc.processedAt = new Date();

    logger.info(`[ReportIntelligenceOrchestrator] Successfully processed report ${reportDoc._id}`);
    return reportDoc;
  },

  /**
   * Generic analyzer for other reports (CBC, BLOOD_TEST, etc.)
   */
  async runGenericAnalysis(extractedValues, reportType, ocrRawText) {
    logger.info(`[ReportIntelligenceOrchestrator] Running generic analyzer for report type: ${reportType}`);
    
    const relatedConditions = ['General Health'];
    
    // Check if any specific conditions can be inferred from values
    const hasThyroidValues = extractedValues.some(v => ['TSH', 'Free T4'].includes(v.testName));
    const hasPcosValues = extractedValues.some(v => ['LH', 'FSH', 'Testosterone', 'AMH'].includes(v.testName));
    
    if (hasThyroidValues) relatedConditions.push('Thyroid Health');
    if (hasPcosValues) relatedConditions.push('PCOS / Hormonal Imbalance');

    // Try Gemini first
    try {
      const prompt = `
You are an expert clinical pathologist.
Analyze this medical report (${reportType}) with raw text and extracted parameters:
Raw Text: "${ocrRawText.substring(0, 1000)}"
Extracted Parameters: ${JSON.stringify(extractedValues)}

Format the response strictly as a JSON object matching this schema:
{
  "interpretation": "A 100-word patient-friendly clinical interpretation of these results. Synthesize any flagged or abnormal parameters. Maintain supportive clinical tone. Do not diagnose directly.",
  "insights": [
    "Insight bullet 1: explaining key out-of-bounds metrics (or noting all are normal)",
    "Insight bullet 2: general implication of these readings",
    "Insight bullet 3: recommended next clinical steps"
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
      logger.error('[ReportIntelligenceOrchestrator] Gemini call failed for generic report. Using fallback:', err.message);
    }

    // Deterministic fallback for generic reports
    const abnormalList = extractedValues.filter(v => v.isAbnormal);
    let interpretation = `Your medical report of type ${reportType} has been analyzed. `;
    const insights = [];

    if (abnormalList.length > 0) {
      interpretation += `We detected ${abnormalList.length} parameter(s) outside standard clinical limits: ${abnormalList.map(a => a.testName).join(', ')}. `;
      abnormalList.forEach(a => {
        insights.push(`Abnormal ${a.testName} detected: ${a.value} ${a.unit || ''} is flagged as ${a.flagDirection}.`);
      });
      interpretation += 'Please present these values to your physician for diagnostic correlation.';
    } else {
      interpretation += 'All analyzed parameters are within normal clinical physiological reference ranges.';
      insights.push('All parameters matched against our reference database were within standard limits.');
    }

    insights.push('Keep this report saved in your medical records.');
    insights.push('Share this summary with your primary care provider at your next visit.');

    return {
      aiInterpretation: interpretation,
      aiInsights: insights,
      relatedConditions
    };
  }
};

export default ReportIntelligenceOrchestrator;
