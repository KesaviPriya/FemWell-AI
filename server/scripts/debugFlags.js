import { check } from '../services/explainableAI/EmergencyFlagDetector.service.js';

const answers = [
  { questionId: 'heart_rate', questionText: 'Do you experience rapid heart rate?', answer: 'Yes, frequently / resting rate feels fast', weight: 8 },
  { questionId: 'heat_intolerance', questionText: 'Do you feel unusually hot?', answer: 'Yes, frequently and severely', weight: 7 }
];

console.log('Testing check function:');
const res = check('HYPERTHYROIDISM', answers);
console.log('Result:', JSON.stringify(res, null, 2));

// Debug individual steps
const flag = {
  symptoms: ['heart_rate', 'heat_intolerance']
};

flag.symptoms.forEach(symId => {
  const userAns = answers.find(a => a.questionId === symId);
  console.log(`symId: ${symId}, found: ${!!userAns}`);
  if (userAns) {
    const val = userAns.answer;
    const lower = String(val).toLowerCase();
    const isYes = lower === 'yes';
    const hasYesComma = lower.includes('yes,');
    const hasSevere = lower.includes('severe');
    const hasOften = lower.includes('often');
    const hasModerate = lower.includes('moderate');
    console.log(`  val: "${val}"`);
    console.log(`  isYes: ${isYes}, hasYesComma: ${hasYesComma}, hasSevere: ${hasSevere}, hasOften: ${hasOften}, hasModerate: ${hasModerate}`);
  }
});
