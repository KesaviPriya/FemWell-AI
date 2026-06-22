import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { submitAssessment } from '../controllers/assessment.controller.js';
import User from '../models/User.js';
import Assessment from '../models/Assessment.js';

dotenv.config();

// Mock express response/next
const mockRes = () => {
  const res = {};
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.body = data;
    return res;
  };
  return res;
};

const mockNext = (err) => {
  if (err) {
    console.error('Controller next() error callback:', err);
  }
};

const run = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/femwell';
    await mongoose.connect(dbUri);
    console.log('Connected to MongoDB.');

    // Fetch the test user from seed data
    const user = await User.findOne({});
    if (!user) {
      console.error('No users found in database to run assessment.');
      return;
    }
    console.log(`Using real user ID: ${user._id} (${user.email})`);

    // 1. Submit PCOS Assessment
    const pcosReq = {
      user: { id: user._id.toString() },
      body: {
        conditionType: 'PCOS',
        answers: [
          { questionId: 'cycle_regularity', questionText: 'How regular are your menstrual cycles?', answer: 'Highly Irregular / Absent', weight: 9 },
          { questionId: 'hirsutism', questionText: 'Do you experience excess hair growth on your face, chest, or stomach?', answer: 'Moderate / Severe', weight: 8 },
          { questionId: 'acne', questionText: 'How would you describe your current acne symptoms?', answer: 'Severe, cystic, or resistant to standard treatment', weight: 7 },
          { questionId: 'weight_gain', questionText: 'Have you experienced unexplained weight gain or difficulty losing weight?', answer: 'Yes, rapid gain and extremely difficult to lose', weight: 8 },
          { questionId: 'family_history', questionText: 'Is there a family history of PCOS, type 2 diabetes, or hormonal issues in your immediate relatives?', answer: 'Yes, multiple relatives', weight: 7 }
        ]
      }
    };

    const pcosRes = mockRes();
    await submitAssessment(pcosReq, pcosRes, mockNext);
    console.log('\nPCOS Submission Status:', pcosRes.statusCode);
    
    // 2. Submit Hypothyroidism Assessment
    const hypoReq = {
      user: { id: user._id.toString() },
      body: {
        conditionType: 'HYPOTHYROIDISM',
        answers: [
          { questionId: 'fatigue_level', questionText: 'Rate your typical daily fatigue and energy levels on a scale of 1 to 10:', answer: 9, weight: 8 },
          { questionId: 'cold_intolerance', questionText: 'Do you feel unusually cold, or have a lower tolerance to cold temperatures than people around you?', answer: 'Yes, frequently and severely', weight: 7 },
          { questionId: 'weight_variation', questionText: 'Have you experienced unexplained changes in your weight recently?', answer: 'Weight gain (despite normal diet)', weight: 8 },
          { questionId: 'family_thyroid', questionText: 'Is there a history of thyroid diseases or autoimmune disorders in your family?', answer: 'Yes, multiple relatives', weight: 6 }
        ]
      }
    };

    const hypoRes = mockRes();
    await submitAssessment(hypoReq, hypoRes, mockNext);
    console.log('\nHypothyroidism Submission Status:', hypoRes.statusCode);

    // Retrieve the newly created records from MongoDB
    const pcosDoc = await Assessment.findOne({ conditionType: 'PCOS', userId: user._id }).sort({ createdAt: -1 });
    const hypoDoc = await Assessment.findOne({ conditionType: 'HYPOTHYROIDISM', userId: user._id }).sort({ createdAt: -1 });

    console.log('\n======================================');
    console.log('SAVED PCOS ASSESSMENT DOCUMENT:');
    console.log('======================================');
    console.log(JSON.stringify(pcosDoc, null, 2));

    console.log('\n======================================');
    console.log('SAVED HYPOTHYROIDISM ASSESSMENT DOCUMENT:');
    console.log('======================================');
    console.log(JSON.stringify(hypoDoc, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
};

run();
