import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Report from '../models/Report.js';
import Assessment from '../models/Assessment.js';
import RiskScoringEngine from '../services/explainableAI/RiskScoringEngine.service.js';

dotenv.config();

const runTest = async () => {
  console.log('\n================================================================');
  console.log('[TEST] Starting Lab Report Cross-Reference Assessment Integration Test');
  console.log('================================================================\n');

  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/femwell');
    
    // 1. Fetch or create a test user
    let user = await User.findOne({ email: 'test_crossref@femwell.com' });
    if (!user) {
      user = await User.create({
        name: 'CrossRef Test Patient',
        email: 'test_crossref@femwell.com',
        password: 'password123',
        age: 28,
        weight: 60,
        isVerified: true
      });
      console.log(`Created new test user: ${user._id}`);
    } else {
      console.log(`Found existing test user: ${user._id}`);
    }

    const userId = user._id;

    // Clean up previous test runs
    await Report.deleteMany({ userId });
    await Assessment.deleteMany({ userId });

    // 2. Create a thyroid panel report showing HIGH TSH
    const thyroidReport = await Report.create({
      userId,
      reportType: 'THYROID_PANEL',
      fileName: 'thyroid_panel_test.pdf',
      fileUrl: 'https://cloudinary.com/dummy.pdf',
      ocrRawText: 'TSH: 7.2 mIU/L, Free T4: 0.75 ng/dL',
      parsedValues: [
        { parameter: 'TSH', value: '7.2', unit: 'mIU/L', referenceRange: '0.45 - 4.5', status: 'HIGH' },
        { parameter: 'Free T4', value: '0.75', unit: 'ng/dL', referenceRange: '0.8 - 1.8', status: 'LOW' }
      ],
      aiInterpretation: 'Thyroid profile suggests primary hypothyroidism with high TSH and low FT4.',
      flaggedParameters: [
        { parameter: 'TSH', value: '7.2', concern: 'Elevated TSH level', recommendation: 'Consult doctor' }
      ],
      processedAt: new Date()
    });
    console.log(`Created parsed thyroid panel report with TSH=7.2 mIU/L: ${thyroidReport._id}`);

    // 3. Submit a Hypothyroidism Assessment WITHOUT self-reported TSH
    // User only reports dry skin (weight: 6) and cold intolerance (weight: 8)
    const initialAnswers = [
      { questionId: 'dry_skin', questionText: 'Dry skin and brittle hair/nails', answer: true, weight: 6 },
      { questionId: 'cold_intolerance', questionText: 'Intolerance to cold temperatures', answer: true, weight: 8 },
      { questionId: 'tsh_levels', questionText: 'Elevated TSH levels (> 4.5 mIU/L)', answer: false, weight: 10 } // explicitly answered false/no
    ];

    console.log('\nRunning risk calculation WITHOUT cross-referencing (no userId)...');
    const resultWithoutRef = await RiskScoringEngine.calculateRisk('HYPOTHYROIDISM', initialAnswers, null);
    console.log(`Risk Score: ${resultWithoutRef.riskScore}/100`);
    console.log(`Symptom Contribution: ${resultWithoutRef.breakdown.symptomContribution} points`);
    console.log(`TSH Answer value in calculation: ${initialAnswers.find(a => a.questionId === 'tsh_levels').answer}`);

    console.log('\nRunning risk calculation WITH cross-referencing (passing userId)...');
    const resultWithRef = await RiskScoringEngine.calculateRisk('HYPOTHYROIDISM', initialAnswers, userId);
    console.log(`Risk Score: ${resultWithRef.riskScore}/100`);
    console.log(`Symptom Contribution: ${resultWithRef.breakdown.symptomContribution} points`);
    
    console.log('\nChecking if TSH points were successfully incorporated:');
    if (resultWithRef.riskScore > resultWithoutRef.riskScore) {
      console.log('\x1b[32m[PASS] Success! Risk score increased due to dynamic lab-value integration.\x1b[0m');
      console.log(`Score increase: ${resultWithoutRef.riskScore} -> ${resultWithRef.riskScore}`);
    } else {
      console.log('\x1b[31m[FAIL] Risk score did not increase after lab-value cross-referencing.\x1b[0m');
    }

    console.log('\n================================================================');
    console.log('[TEST] Verification complete.');
    console.log('================================================================\n');

  } catch (err) {
    console.error('[TEST] Verification script failed:', err);
  } finally {
    await mongoose.disconnect();
  }
};

runTest();
