import assert from 'assert';
import { predictCycleMetrics } from '../../client/src/utils/cyclePredictor.js';
import { CLINICAL_WEIGHT_MATRIX } from '../config/riskWeights.js';

console.log('\n==================================================');
console.log('   FEMWELL AI - CORE UNIT & INTEGRATION TESTS     ');
console.log('==================================================\n');

let passCount = 0;
let failCount = 0;

const test = (title, testFn) => {
  try {
    testFn();
    console.log(`[PASS] ${title}`);
    passCount++;
  } catch (err) {
    console.error(`[FAIL] ${title}`);
    console.error(err);
    failCount++;
  }
};

// ==========================================
// 1. CYCLE PREDICTOR TESTS
// ==========================================
test('CyclePredictor - Returns defaults for empty cycle history', () => {
  const result = predictCycleMetrics([]);
  assert.strictEqual(result.averageCycleLength, 28);
  assert.strictEqual(result.averagePeriodDuration, 5);
  assert.strictEqual(result.isIrregular, false);
  assert.strictEqual(result.currentPhase, 'Follicular Phase');
});

test('CyclePredictor - Computes correct average and regularity', () => {
  // 3 cycles: intervals are 28 days and 30 days. Average cycle length = 29 days.
  // durations: 5, 5, 5. Average = 5.
  const cycles = [
    { cycleStartDate: '2026-03-01', durationDays: 5 },
    { cycleStartDate: '2026-02-01', durationDays: 5 },
    { cycleStartDate: '2026-01-03', durationDays: 5 } // 29 days difference
  ];
  
  const result = predictCycleMetrics(cycles);
  assert.strictEqual(result.averagePeriodDuration, 5);
  assert.strictEqual(result.isIrregular, false); // Standard deviation is small
  assert.ok(result.averageCycleLength >= 28 && result.averageCycleLength <= 30);
});

test('CyclePredictor - Flags irregular cycle when standard deviation > 5 days', () => {
  // Highly irregular intervals: 20 days and 40 days
  const cycles = [
    { cycleStartDate: '2026-03-01', durationDays: 5 },
    { cycleStartDate: '2026-02-09', durationDays: 5 }, // 20 days diff
    { cycleStartDate: '2025-12-31', durationDays: 5 }  // 40 days diff
  ];

  const result = predictCycleMetrics(cycles);
  assert.strictEqual(result.isIrregular, true);
  assert.ok(result.regularityScore > 5);
});

// ==========================================
// 2. RISK WEIGHTS MATRIX TESTS
// ==========================================
test('RiskWeights - Verifies presence of clinically validated conditions', () => {
  assert.ok(CLINICAL_WEIGHT_MATRIX.PCOS);
  assert.ok(CLINICAL_WEIGHT_MATRIX.HYPOTHYROIDISM);
  assert.ok(CLINICAL_WEIGHT_MATRIX.UTERINE_FIBROIDS);
  assert.ok(CLINICAL_WEIGHT_MATRIX.ENDOMETRIOSIS);
  assert.ok(CLINICAL_WEIGHT_MATRIX.ENDOMETRIAL_CANCER);
});

test('RiskWeights - Validates symptom weight boundaries (1 to 10 scale)', () => {
  Object.keys(CLINICAL_WEIGHT_MATRIX).forEach(condition => {
    const data = CLINICAL_WEIGHT_MATRIX[condition];
    assert.ok(data.citation);
    data.symptoms.forEach(symptom => {
      assert.ok(symptom.id);
      assert.ok(symptom.label);
      assert.ok(symptom.weight >= 1 && symptom.weight <= 10, `${symptom.id} weight is out of clinical bounds.`);
    });
  });
});

// ==========================================
// SUMMARY
// ==========================================
console.log('\n==================================================');
console.log(` TESTS RUN COMPLETE: ${passCount} Passed, ${failCount} Failed.`);
console.log('==================================================\n');

if (failCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
