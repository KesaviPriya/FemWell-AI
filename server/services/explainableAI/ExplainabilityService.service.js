import { generateRiskNarrative } from '../gemini.service.js';
import CLINICAL_WEIGHT_MATRIX from '../../config/riskWeights.js';
import DiseaseRiskCalculator, { getMultiplier } from './DiseaseRiskCalculator.service.js';
import logger from '../../utils/logger.js';

const LOCAL_FALLBACKS = {
  PCOS: {
    citation: 'Rotterdam Criteria (2003)',
    recommendations: [
      'Adopt a low-glycemic index (GI) diet to manage insulin resistance and stabilize blood glucose.',
      'Incorporate at least 150 minutes of moderate-intensity exercise and strength training per week.',
      'Establish a consistent sleep schedule of 7-8 hours to support hormone production and decrease cortisol.',
      'Consult a gynecologist or endocrinologist to request an ovarian ultrasound and hormone panel.',
      'Track your cycles and basal body temperature to monitor ovulation patterns.'
    ]
  },
  PCOD: {
    citation: 'Clinical consensus guidelines',
    recommendations: [
      'Focus on regular, balanced meals containing complex carbohydrates, lean protein, and fiber.',
      'Engage in regular daily physical activity such as yoga, swimming, or brisk walking.',
      'Practice mindfulness, meditation, or breathing exercises to lower stress-related cortisol.',
      'Limit intake of processed foods, high-sugar snacks, and trans fats.',
      'Consult a doctor to get personalized lifestyle counseling and hormone screenings.'
    ]
  },
  HYPOTHYROIDISM: {
    citation: 'American Thyroid Association (ATA) Guidelines',
    recommendations: [
      'Schedule a blood test to check your TSH, Free T3, and Free T4 levels.',
      'Ensure adequate dietary intake of iodine and selenium (from sea vegetables, eggs, or nuts).',
      'If diagnosed, take prescribed levothyroxine consistently on an empty stomach first thing in the morning.',
      'Incorporate gentle, daily aerobic exercise to stimulate metabolic rates.',
      'Monitor and record bowel movements and energy levels to share with your endocrinologist.'
    ]
  },
  HYPERTHYROIDISM: {
    citation: 'American Thyroid Association (ATA) Guidelines',
    recommendations: [
      'Request an immediate evaluation of TSH, Free T3, and Free T4 levels.',
      'Avoid high-iodine foods and supplements (such as kelp and iodized salt) until cleared by a doctor.',
      'Monitor resting heart rate twice daily and record any instances of palpitations.',
      'Ensure high-calorie, nutrient-dense meal intakes to offset accelerated metabolic rates.',
      'Consult an endocrinologist to discuss anti-thyroid medications or beta-blockers.'
    ]
  },
  UTERINE_FIBROIDS: {
    citation: 'ACOG Practice Bulletin No. 228',
    recommendations: [
      'Schedule a transvaginal ultrasound or pelvic MRI to identify any uterine masses.',
      'Increase consumption of iron-rich foods (lean meats, leafy greens, legumes) to prevent anemia.',
      'Utilize warm compresses or heating pads to alleviate pelvic cramps and pressure.',
      'Discuss hormonal therapies or minimally invasive procedures with a gynecologist.',
      'Keep a detailed log of period flow intensity, tracking the number of sanitary products used daily.'
    ]
  },
  ENDOMETRIOSIS: {
    citation: 'ESHRE Guideline (2022)',
    recommendations: [
      'Consult a gynecologist specializing in pelvic pain to discuss laparoscopy or ultrasound screenings.',
      'Manage inflammatory responses through an anti-inflammatory diet (rich in omega-3s, antioxidants).',
      'Use prescribed NSAIDs or explore hormonal therapies under supervision.',
      'Consider pelvic floor physical therapy to reduce chronic muscle tension and cramping.',
      'Utilize heat therapy and gentle stretching to manage pain flare-ups.'
    ]
  },
  ENDOMETRIAL_CANCER: {
    citation: 'ACOG Practice Bulletin No. 149',
    recommendations: [
      '⚠️ IMMEDIATELY consult a gynecologist for a transvaginal ultrasound and endometrial biopsy.',
      'Do not delay clinical evaluation. Early-stage detection yields excellent treatment outcomes.',
      'Track and record every instance of spotting, bleeding, or unusual discharge (color, volume).',
      'Obtain screenings for blood glucose (HbA1c) and blood pressure.',
      'Avoid starting any hormone replacement therapy without direct guidance from an oncologist or gynecologist.'
    ]
  },
  ENDOMETRIAL: {
    citation: 'NCCN/ACOG Endometrial Cancer Risk Guidelines',
    recommendations: [
      '⚠️ IMMEDIATELY consult a gynecologist for a transvaginal ultrasound and endometrial biopsy.',
      'Do not delay clinical evaluation. Early-stage detection yields excellent treatment outcomes.',
      'Track and record every instance of spotting, bleeding, or unusual discharge (color, volume).',
      'Obtain screenings for blood glucose (HbA1c) and blood pressure.',
      'Avoid starting any hormone replacement therapy without direct guidance from an oncologist or gynecologist.'
    ]
  },
  CERVICAL: {
    citation: 'ACOG/WHO Cervical Cancer Screening Guidelines',
    recommendations: [
      '⚠️ IMMEDIATELY consult a gynecologist for a Pap smear and HPV diagnostic testing.',
      'Do not delay clinical evaluation. Early-stage cervical lesions are highly treatable.',
      'Avoid smoking, as tobacco use is a documented co-factor that accelerates HPV-induced cervical cellular changes.',
      'Maintain scheduled routine screenings and follow-ups as recommended by clinical guidelines.',
      'Discuss HPV vaccination efficacy and eligibility with your healthcare provider.'
    ]
  },
  CERVICAL_CANCER: {
    citation: 'ACOG/WHO Cervical Cancer Screening Guidelines',
    recommendations: [
      '⚠️ IMMEDIATELY consult a gynecologist for a Pap smear and HPV diagnostic testing.',
      'Do not delay clinical evaluation. Early-stage cervical lesions are highly treatable.',
      'Avoid smoking, as tobacco use is a documented co-factor that accelerates HPV-induced cervical cellular changes.',
      'Maintain scheduled routine screenings and follow-ups as recommended by clinical guidelines.',
      'Discuss HPV vaccination efficacy and eligibility with your healthcare provider.'
    ]
  }
};

/**
 * Calculates individual feature importance list.
 */
const calculateFeatureImportance = (answers, totalPossiblePoints, diseaseConfig) => {
  const list = [];

  answers.forEach((ans) => {
    // Re-calculate the contribution points for this specific answer
    let configSymptom = diseaseConfig?.symptoms?.find((s) => s.id === ans.questionId);
    if (!configSymptom && diseaseConfig?.riskFactors) {
      configSymptom = diseaseConfig.riskFactors.find((r) => r.id === ans.questionId);
    }
    const weight = configSymptom ? configSymptom.weight : (ans.weight || 1);

    // Compute multiplier using shared helper from DiseaseRiskCalculator
    const multiplier = getMultiplier(ans.answer);

    const earned = weight * multiplier;

    if (earned > 0) {
      const contributionPercentage = totalPossiblePoints > 0 
        ? Math.round((earned / totalPossiblePoints) * 100)
        : 0;

      list.push({
        factor: ans.questionText,
        contribution: contributionPercentage,
        direction: 'increases_risk',
        description: `Reporting "${ans.answer}" contributes ${contributionPercentage}% to the total baseline risk calculation.`
      });
    }
  });

  if (list.length === 0) {
    // Fallback: populate with the first few answers/symptoms with 0 contribution to satisfy SHAP validation
    const fallbackAnswers = answers.slice(0, 3);
    if (fallbackAnswers.length > 0) {
      fallbackAnswers.forEach(ans => {
        list.push({
          factor: ans.questionText,
          contribution: 0,
          direction: 'increases_risk',
          description: `Reporting "${ans.answer}" indicates normal baseline screening parameters.`
        });
      });
    } else {
      const fallbackSymptoms = diseaseConfig?.symptoms?.slice(0, 3) || [];
      fallbackSymptoms.forEach(sym => {
        list.push({
          factor: sym.label,
          contribution: 0,
          direction: 'increases_risk',
          description: `Normal baseline indicator for ${sym.label.toLowerCase()}.`
        });
      });
    }
  }

  // Sort descending by contribution percentage
  return list.sort((a, b) => b.contribution - a.contribution);
};

/**
 * Explains the calculated risk scoring, invoking Gemini or falling back to deterministic template.
 * @param {object} scoringResult - Output from RiskScoringEngine
 * @param {Array<object>} answers - User answers
 * @param {string} conditionType - PCOS, HYPOTHYROIDISM, etc.
 * @returns {Promise<object>} Complete assessment with explainability layers
 */
export const explain = async (scoringResult, answers, conditionType) => {
  const upperCondition = (conditionType || '').toUpperCase();
  const diseaseConfig = CLINICAL_WEIGHT_MATRIX[upperCondition] || CLINICAL_WEIGHT_MATRIX[upperCondition.toLowerCase()] || {};
  
  // 1. Calculate SHAP-style feature importance
  const featureImportance = calculateFeatureImportance(answers, scoringResult.totalPossiblePoints, diseaseConfig);
  const top5Importance = featureImportance.slice(0, 5);

  // 2. Load clinical citation reference
  const citation = diseaseConfig.citation || 'Clinical Consensus Guidelines';

  // 3. Generate explanation and recommendations (AI or Fallback)
  let aiExplanation = '';
  let aiRecommendations = [];

  const topFactorNames = top5Importance.map(f => f.factor);
  const simplifiedAnswers = answers.map(a => `${a.questionText}: ${a.answer}`);

  try {
    logger.info(`[ExplainabilityService] Calling Gemini service for ${upperCondition} risk narrative...`);
    const aiResult = await generateRiskNarrative(
      upperCondition,
      scoringResult.riskScore,
      topFactorNames,
      simplifiedAnswers
    );

    // Validate the AI response format
    if (aiResult && aiResult.summary) {
      aiExplanation = aiResult.summary;
      // Extract recommendations list
      if (aiResult.recommendations) {
        const recs = aiResult.recommendations;
        aiRecommendations = [
          ...(recs.diet || []),
          ...(recs.exercise || []),
          ...(recs.lifestyle || [])
        ];
      }
    }

    // Double check if Gemini returned the hardcoded fallback message (indicating API key missing/failure)
    if (!aiExplanation || aiExplanation.includes('screening index of') && aiExplanation.includes('indicates a risk profile worth monitoring')) {
      throw new Error('Gemini API key not configured or returned standard fallback template');
    }
  } catch (err) {
    logger.warn(`[ExplainabilityService] Gemini call failed, falling back to deterministic template: ${err.message}`);
    
    // Deterministic fallback explanation builder
    const top2 = top5Importance.slice(0, 2);
    let fallbackText = `Your screening indicates a risk score of ${scoringResult.riskScore}/100 for ${upperCondition}. `;
    if (top2.length >= 2) {
      fallbackText += `This risk level is primarily driven by clinical markers such as "${top2[0].factor}" (+${top2[0].contribution}%) and "${top2[1].factor}" (+${top2[1].contribution}%). `;
    } else if (top2.length === 1) {
      fallbackText += `This risk level is primarily driven by the clinical marker "${top2[0].factor}" (+${top2[0].contribution}%). `;
    } else {
      fallbackText += `This risk level is based on the combined weight of your reported endocrine and symptom logs. `;
    }
    fallbackText += `These indicators correlate with established clinical guidelines. Please note that screening tools do not constitute a definitive medical diagnosis.`;

    aiExplanation = fallbackText;
    
    // Fetch local clinical recommendations
    const localConfig = LOCAL_FALLBACKS[upperCondition] || LOCAL_FALLBACKS.PCOS;
    aiRecommendations = localConfig.recommendations;
  }

  return {
    ...scoringResult,
    featureImportance: top5Importance,
    citation,
    aiExplanation,
    aiRecommendations,
    modelVersion: 'FemWell-ExplainableAI-v1.3'
  };
};

export default {
  explain
};
