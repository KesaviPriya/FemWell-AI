import runRiskAssessment from '../services/ai/riskEngine.js';
import logger from '../utils/logger.js';

const mockAnswers = {
  PCOS: [
    { questionId: 'cycle_regularity', questionText: 'How regular are your menstrual cycles?', answer: 'Highly Irregular / Absent', weight: 9 },
    { questionId: 'hirsutism', questionText: 'Do you experience excess hair growth?', answer: 'Moderate / Severe', weight: 8 }
  ],
  PCOD: [
    { questionId: 'cycle_delay', questionText: 'Do your periods typically get delayed?', answer: 'Occasionally delayed by 3–7 days', weight: 8 }
  ],
  HYPOTHYROIDISM: [
    { questionId: 'fatigue_level', questionText: 'Rate your typical daily fatigue level:', answer: 8, weight: 8 }
  ],
  HYPERTHYROIDISM: [
    { questionId: 'heart_rate', questionText: 'Do you experience a rapid heart rate?', answer: 'Yes, frequently', weight: 8 }
  ],
  UTERINE_FIBROIDS: [
    { questionId: 'heavy_bleeding_fib', questionText: 'Do you experience heavy bleeding?', answer: 'Yes, extremely heavy flow', weight: 9 }
  ],
  ENDOMETRIOSIS: [
    { questionId: 'dysmenorrhea_score', questionText: 'Rate your pain during periods:', answer: 9, weight: 10 }
  ],
  cervical: [
    { questionId: 'abnormal_bleeding', questionText: 'Do you experience abnormal vaginal bleeding?', answer: 'Yes, frequent or heavy bleeding', weight: 25 },
    { questionId: 'hpv_positive', questionText: 'Have you ever tested positive for High-Risk HPV?', answer: 'Yes, currently positive', weight: 35 }
  ],
  endometrial: [
    { questionId: 'postmenopausal_bleeding', questionText: 'Have you experienced postmenopausal bleeding?', answer: 'Yes, active bleeding or recurrent spotting', weight: 30 }
  ]
};

const runTests = async () => {
  logger.info('Starting dry-run validation check for all 8 risk engines...');
  
  let passedCount = 0;
  const conditions = Object.keys(mockAnswers);

  for (const cond of conditions) {
    console.log(`\n[TEST] Running ${cond} Risk Engine...`);
    try {
      const result = await runRiskAssessment(cond, mockAnswers[cond]);
      
      console.log(`  Score: ${result.riskScore} | Level: ${result.riskLevel} | Provider: ${result.provider}`);
      console.log(`  Explanation: ${result.aiExplanation.slice(0, 120)}...`);
      console.log(`  Factors: ${result.triggerFactors.join(', ')}`);
      console.log(`  Recommendations: ${result.aiRecommendations.length} generated ✅`);
      
      // Basic Schema validations
      const hasValidScore = typeof result.riskScore === 'number' && result.riskScore >= 0 && result.riskScore <= 100;
      const hasValidLevel = ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'].includes(result.riskLevel);
      const hasValidRecs = Array.isArray(result.aiRecommendations) && result.aiRecommendations.length >= 3;
      const hasValidSHAP = Array.isArray(result.featureImportance) && result.featureImportance.length >= 1;

      if (hasValidScore && hasValidLevel && hasValidRecs && hasValidSHAP) {
        passedCount++;
        console.log(`  -> ${cond} assessment engine check PASSED ✅`);
      } else {
        logger.error(`  -> ${cond} schema check failed:`, { hasValidScore, hasValidLevel, hasValidRecs, hasValidSHAP });
      }
    } catch (error) {
      logger.error(`  -> ${cond} execution threw error:`, error.message);
    }
  }

  console.log('\n================================================================');
  console.log(`[SUMMARY] ${passedCount}/${conditions.length} assessment engines passed checks.`);
  console.log('================================================================\n');

  process.exit(passedCount === conditions.length ? 0 : 1);
};

runTests();
