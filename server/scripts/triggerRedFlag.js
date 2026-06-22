import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { submitAssessment } from '../controllers/assessment.controller.js';
import User from '../models/User.js';
import Assessment from '../models/Assessment.js';

dotenv.config();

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

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/femwell');
    const user = await User.findOne({});
    
    // Hyperthyroidism answers triggering the red flag (heart_rate + heat_intolerance)
    const reqPayload = {
      user: { id: user._id.toString() },
      body: {
        conditionType: 'HYPERTHYROIDISM',
        answers: [
          { questionId: 'heart_rate', questionText: 'Do you experience rapid heart rate?', answer: 'Yes, frequently / resting rate feels fast', weight: 8 },
          { questionId: 'heat_intolerance', questionText: 'Do you feel unusually hot?', answer: 'Yes, frequently and severely', weight: 7 }
        ]
      }
    };

    const resObj = mockRes();
    await submitAssessment(reqPayload, resObj, (err) => console.error(err));

    const doc = await Assessment.findOne({ conditionType: 'HYPERTHYROIDISM', userId: user._id }).sort({ createdAt: -1 });
    console.log('Saved Emergency Assessment Document:', JSON.stringify(doc.emergencyFlag, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
};

run();
