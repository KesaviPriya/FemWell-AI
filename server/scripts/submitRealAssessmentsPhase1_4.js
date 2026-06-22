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
    console.log(`Using real user ID: ${user._id}`);

    // 1. Submit Cervical assessment (ACOG/WHO symptoms & riskFactors)
    const cervicalReq = {
      user: { id: user._id.toString() },
      body: {
        conditionType: 'cervical',
        answers: [
          { questionId: 'abnormal_bleeding', questionText: 'Do you experience abnormal vaginal bleeding?', answer: 'Yes, frequent or heavy bleeding', weight: 25 },
          { questionId: 'hpv_positive', questionText: 'Have you ever tested positive for High-Risk HPV?', answer: 'Yes, currently positive', weight: 35 },
          { questionId: 'no_recent_screening', questionText: 'How long since your last Pap smear?', answer: 'More than 5 years ago / Never screened', weight: 20 }
        ]
      }
    };

    const cervicalRes = mockRes();
    await submitAssessment(cervicalReq, cervicalRes, (err) => console.error(err));
    console.log('Cervical Submission Status:', cervicalRes.statusCode);

    // 2. Submit Endometrial assessment (NCCN/ACOG symptoms & riskFactors)
    const endometrialReq = {
      user: { id: user._id.toString() },
      body: {
        conditionType: 'endometrial',
        answers: [
          { questionId: 'postmenopausal_bleeding', questionText: 'Have you experienced postmenopausal bleeding?', answer: 'Yes, active bleeding or recurrent spotting', weight: 30 },
          { questionId: 'obesity', questionText: 'Obesity (BMI > 30)?', answer: 'Yes, obese', weight: 20 }
        ]
      }
    };

    const endometrialRes = mockRes();
    await submitAssessment(endometrialReq, endometrialRes, (err) => console.error(err));
    console.log('Endometrial Submission Status:', endometrialRes.statusCode);

    // Dump documents
    const cervicalDoc = await Assessment.findOne({ conditionType: 'cervical', userId: user._id }).sort({ createdAt: -1 });
    const endometrialDoc = await Assessment.findOne({ conditionType: 'endometrial', userId: user._id }).sort({ createdAt: -1 });

    console.log('\n======================================');
    console.log('SAVED CERVICAL ASSESSMENT DOCUMENT:');
    console.log('======================================');
    console.log(JSON.stringify(cervicalDoc, null, 2));

    console.log('\n======================================');
    console.log('SAVED ENDOMETRIAL ASSESSMENT DOCUMENT:');
    console.log('======================================');
    console.log(JSON.stringify(endometrialDoc, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
};

run();
