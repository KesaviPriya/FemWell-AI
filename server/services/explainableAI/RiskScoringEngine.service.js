import CLINICAL_WEIGHT_MATRIX from '../../config/riskWeights.js';
import DiseaseRiskCalculator from './DiseaseRiskCalculator.service.js';
import ConfidenceCalculationEngine from './ConfidenceCalculationEngine.service.js';
import Report from '../../models/Report.js';
import logger from '../../utils/logger.js';

// Load question banks for completeness checks
import pcosQuestions from '../../data/questions/pcos.questions.js';
import pcodQuestions from '../../data/questions/pcod.questions.js';
import thyroidQuestions from '../../data/questions/thyroid.questions.js';
import fibroidsQuestions from '../../data/questions/fibroids.questions.js';
import endometriosisQuestions from '../../data/questions/endometriosis.questions.js';
import endometrialCancerQuestions from '../../data/questions/endometrialCancer.questions.js';
import cervicalQuestions from '../../data/questions/cervical.questions.js';

const QUESTION_BANK = {
  PCOS: pcosQuestions,
  PCOD: pcodQuestions,
  HYPOTHYROIDISM: thyroidQuestions,
  HYPERTHYROIDISM: thyroidQuestions,
  UTERINE_FIBROIDS: fibroidsQuestions,
  ENDOMETRIOSIS: endometriosisQuestions,
  ENDOMETRIAL_CANCER: endometrialCancerQuestions,
  CERVICAL: cervicalQuestions,
  cervical: cervicalQuestions,
  ENDOMETRIAL: endometrialCancerQuestions,
  endometrial: endometrialCancerQuestions
};

/**
 * Determine risk level based on normalized score and thresholds.
 */
const getRiskLevel = (score, thresholds) => {
  const t = thresholds || { LOW: 25, MODERATE: 50, HIGH: 75 };
  if (score <= t.LOW) return 'LOW';
  if (score <= t.MODERATE) return 'MODERATE';
  if (score <= t.HIGH) return 'HIGH';
  return 'CRITICAL';
};

/**
 * Helper to dynamically pull and integrate processed lab values.
 */
async function incorporateLabValues(conditionType, answers, userId) {
  const updatedAnswers = [...answers];

  if (conditionType === 'HYPOTHYROIDISM') {
    // Find latest processed thyroid panel
    const report = await Report.findOne({
      userId,
      reportType: 'THYROID_PANEL',
      processedAt: { $ne: null }
    }).sort({ processedAt: -1 });

    if (report && report.parsedValues) {
      const tsh = report.parsedValues.find(v => v.parameter === 'TSH');
      if (tsh) {
        const val = parseFloat(tsh.value);
        const isHigh = val > 4.5;
        const existingIdx = updatedAnswers.findIndex(a => a.questionId === 'tsh_levels');
        if (existingIdx !== -1) {
          updatedAnswers[existingIdx].answer = isHigh;
        } else {
          updatedAnswers.push({
            questionId: 'tsh_levels',
            questionText: 'Elevated TSH levels (> 4.5 mIU/L)',
            answer: isHigh,
            weight: 10
          });
        }
        logger.info(`[RiskScoringEngine] Incorporated TSH lab value: ${val} mIU/L (High TSH = ${isHigh})`);
      }
    }
  } else if (conditionType === 'PCOS') {
    // Find latest processed ultrasound or hormone panel
    const ultrasoundReport = await Report.findOne({
      userId,
      reportType: 'ULTRASOUND',
      processedAt: { $ne: null }
    }).sort({ processedAt: -1 });

    if (ultrasoundReport && ultrasoundReport.parsedValues) {
      const cysts = ultrasoundReport.parsedValues.find(v => v.parameter === 'Ovarian Cysts');
      const follicles = ultrasoundReport.parsedValues.find(v => v.parameter === 'Ovarian Follicle Count');
      
      const hasCysts = (cysts && cysts.value === 'Present') || (follicles && parseInt(follicles.value, 10) >= 12);
      
      const existingIdx = updatedAnswers.findIndex(a => a.questionId === 'ultrasound_cysts');
      if (existingIdx !== -1) {
        updatedAnswers[existingIdx].answer = hasCysts;
      } else {
        updatedAnswers.push({
          questionId: 'ultrasound_cysts',
          questionText: 'Ovarian Cysts on Ultrasound',
          answer: hasCysts,
          weight: 10
        });
      }
      logger.info(`[RiskScoringEngine] Incorporated Ultrasound cysts lab value: (Cysts/Follicles >= 12 = ${hasCysts})`);
    }

    const hormoneReport = await Report.findOne({
      userId,
      reportType: { $in: ['HORMONE_PANEL', 'PCOS_PANEL'] },
      processedAt: { $ne: null }
    }).sort({ processedAt: -1 });

    if (hormoneReport && hormoneReport.parsedValues) {
      const testosterone = hormoneReport.parsedValues.find(v => v.parameter === 'Testosterone');
      if (testosterone && testosterone.status === 'HIGH') {
        const existingIdx = updatedAnswers.findIndex(a => a.questionId === 'hirsutism');
        if (existingIdx !== -1) {
          updatedAnswers[existingIdx].answer = true;
        } else {
          updatedAnswers.push({
            questionId: 'hirsutism',
            questionText: 'Hirsutism (Excess facial/body hair)',
            answer: true,
            weight: 9
          });
        }
        logger.info('[RiskScoringEngine] Incorporated Testosterone lab value (HIGH), setting hyperandrogenism indicator to true');
      }
    }
  }

  return updatedAnswers;
}

/**
 * Run full risk score analysis.
 * @param {string} conditionType - e.g. PCOS, HYPOTHYROIDISM
 * @param {Array<object>} answers - Array of user answers
 * @param {string} [userId] - Optional User ID to cross-reference with medical reports
 * @returns {Promise<object>} Final compiled scoring and confidence metrics
 */
export const calculateRisk = async (conditionType, answers, userId = null) => {
  const upperCondition = (conditionType || '').toUpperCase();
  const diseaseConfig = CLINICAL_WEIGHT_MATRIX[upperCondition] || CLINICAL_WEIGHT_MATRIX[upperCondition.toLowerCase()] || {};
  const questionBank = QUESTION_BANK[upperCondition] || QUESTION_BANK[upperCondition.toLowerCase()] || [];

  let finalAnswers = [...answers];

  if (userId) {
    try {
      finalAnswers = await integrateLabData(upperCondition, finalAnswers, userId);
    } catch (err) {
      logger.error('[RiskScoringEngine] Error incorporating lab values:', err.message);
    }
  }

  // 1. Calculate raw breakdown points per category
  const breakdownPoints = DiseaseRiskCalculator.calculateRisk(diseaseConfig, finalAnswers);

  // 2. Compute total possible and earned points
  const totalEarnedPoints = 
    breakdownPoints.symptomContribution + 
    breakdownPoints.lifestyleContribution + 
    breakdownPoints.familyHistoryContribution + 
    breakdownPoints.bmiContribution + 
    breakdownPoints.ageContribution;

  const totalPossiblePoints = 
    breakdownPoints.symptomPossible + 
    breakdownPoints.lifestylePossible + 
    breakdownPoints.familyHistoryPossible + 
    breakdownPoints.bmiPossible + 
    breakdownPoints.agePossible;

  // 3. Normalize score (0-100)
  const normalizedScore = totalPossiblePoints > 0 
    ? Math.min(Math.max(Math.round((totalEarnedPoints / totalPossiblePoints) * 100), 0), 100)
    : 0;

  // 4. Map to clinical thresholds
  const riskLevel = getRiskLevel(normalizedScore, diseaseConfig.thresholds);

  // 5. Calculate data completeness confidence
  const { confidenceScore, reason: confidenceReason } = ConfidenceCalculationEngine.calculateConfidence(
    upperCondition,
    finalAnswers,
    questionBank
  );

  return {
    riskScore: normalizedScore,
    riskLevel,
    totalEarnedPoints: Math.round(totalEarnedPoints * 100) / 100,
    totalPossiblePoints: Math.round(totalPossiblePoints * 100) / 100,
    breakdown: {
      symptomContribution: breakdownPoints.symptomContribution,
      lifestyleContribution: breakdownPoints.lifestyleContribution,
      familyHistoryContribution: breakdownPoints.familyHistoryContribution,
      bmiContribution: breakdownPoints.bmiContribution,
      ageContribution: breakdownPoints.ageContribution
    },
    confidence: confidenceScore,
    confidenceReason
  };
};

// Map inner name to helper
const integrateLabData = incorporateLabValues;

export default {
  calculateRisk
};
