import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Assessment from '../models/Assessment.js';
import Report from '../models/Report.js';
import HealthJournal from '../models/HealthJournal.js';
import SymptomLog from '../models/SymptomLog.js';
import MoodLog from '../models/MoodLog.js';
import CycleLog from '../models/CycleLog.js';
import HealthScore from '../models/HealthScore.js';
import logger from '../utils/logger.js';

dotenv.config();

const seedDemo = async () => {
  const resetMode = process.argv.includes('--reset');

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/femwell';
    await mongoose.connect(mongoUri);
    logger.info('Database connected successfully for seeding demo presentation accounts.');

    const emails = ['demo.user@femwell.ai', 'demo.doctor@femwell.ai', 'demo.admin@femwell.ai'];

    if (resetMode) {
      logger.info('Reset flag detected. Purging previous demo user data...');
      
      const users = await User.find({ email: { $in: emails } });
      const userIds = users.map((u) => u._id);

      await User.deleteMany({ email: { $in: emails } });
      await DoctorProfile.deleteMany({ userId: { $in: userIds } });
      await Assessment.deleteMany({ userId: { $in: userIds } });
      await Report.deleteMany({ userId: { $in: userIds } });
      await HealthJournal.deleteMany({ userId: { $in: userIds } });
      await SymptomLog.deleteMany({ userId: { $in: userIds } });
      await MoodLog.deleteMany({ userId: { $in: userIds } });
      await CycleLog.deleteMany({ userId: { $in: userIds } });
      await HealthScore.deleteMany({ userId: { $in: userIds } });

      logger.info('Previous demo accounts and associated history logs deleted.');
    }

    const existsCount = await User.countDocuments({ email: { $in: emails } });
    if (existsCount > 0) {
      logger.warn('Demo users already exist. Rerun with "--reset" flag to override.');
      process.exit(0);
    }

    // 1. Create Admin Account
    await User.create({
      name: 'Demo Admin',
      email: 'demo.admin@femwell.ai',
      password: 'Demo@FemWell123',
      role: 'admin',
      isEmailVerified: true
    });
    logger.info('Created Admin Account: demo.admin@femwell.ai');

    // 2. Create Doctor Account & Profile
    const doctorUser = await User.create({
      name: 'Dr. Jane Smith',
      email: 'demo.doctor@femwell.ai',
      password: 'Demo@FemWell123',
      role: 'doctor',
      isEmailVerified: true,
      avatar: ''
    });

    const doctorProfile = await DoctorProfile.create({
      userId: doctorUser._id,
      specialization: 'Gynecologist & Endocrinologist',
      licenseNumber: 'MCI-12345',
      hospital: 'FemWell Women Clinic',
      yearsOfExperience: 12,
      qualifications: ['MBBS', 'MD - Obstetrics & Gynecology'],
      bio: 'Specialist in hormonal disorders, reproductive health, and wellness coaching.',
      consultationFee: 500,
      isVerified: true
    });
    logger.info('Created Doctor Account & Profile: demo.doctor@femwell.ai');

    // 3. Create Patient User Account
    const user = await User.create({
      name: 'Sarah Connor',
      email: 'demo.user@femwell.ai',
      password: 'Demo@FemWell123',
      role: 'user',
      isEmailVerified: true,
      dateOfBirth: new Date('1998-04-15'), // Age 28 in 2026
      bloodGroup: 'O+',
      weight: 65,
      height: 162,
      linkedDoctor: doctorProfile._id
    });
    logger.info('Created User Account: demo.user@femwell.ai');

    // Link Patient to Doctor
    doctorProfile.patients.push({
      userId: user._id,
      notes: 'Initial checkup completed. Patient has PCOS symptoms.'
    });
    await doctorProfile.save();

    // 4. Pre-seed Patient Health Metrics
    // 2 Assessments (PCOS and Hypothyroidism)
    await Assessment.create({
      userId: user._id,
      conditionType: 'PCOS',
      answers: [
        { questionId: 'cycle_regularity', questionText: 'How regular are your menstrual cycles?', answer: 'Highly Irregular / Absent', weight: 9 },
        { questionId: 'hirsutism', questionText: 'Do you experience excess hair growth?', answer: 'Moderate / Severe', weight: 8 },
        { questionId: 'acne', questionText: 'How would you describe your current acne symptoms?', answer: 'Severe, cystic', weight: 7 },
        { questionId: 'weight_gain', questionText: 'Have you experienced unexplained weight gain?', answer: 'Yes, rapid gain', weight: 8 }
      ],
      riskScore: 68,
      riskLevel: 'HIGH',
      symptoms: ['Highly Irregular / Absent', 'Moderate / Severe excess hair', 'Severe, cystic acne', 'Yes, rapid weight gain'],
      triggerFactors: ['Menstrual Irregularity', 'Androgen Symptoms (Acne/Hirsutism)', 'Metabolic Markers / Weight Gain'],
      aiExplanation: 'Your symptoms reflect significant cycle delays and moderate clinical signs of androgen excess (cystic acne, hirsutism). This combination is highly indicative of Polycystic Ovary Syndrome (PCOS).',
      aiRecommendations: [
        'Adopt a low-glycemic index (GI) diet to manage insulin resistance.',
        'Perform at least 150 minutes of cardiovascular and resistance training weekly.',
        'Consult your linked doctor Dr. Jane Smith for an ovarian ultrasound and hormone checks.',
        'Track cycle regularity and symptoms daily.',
        'Establish a consistent sleep schedule to reduce biological stress.'
      ],
      featureImportance: [
        { factor: 'Menstrual Irregularity', contribution: 35, direction: 'increases_risk', description: 'Irregular cycles indicate anovulation.' },
        { factor: 'Androgen Excess', contribution: 33, direction: 'increases_risk', description: 'Acne and hair issues reflect elevated androgens.' }
      ],
      confidence: 0.9,
      modelVersion: 'Local-Rules-v1',
      sharedWithDoctor: true
    });

    await Assessment.create({
      userId: user._id,
      conditionType: 'HYPOTHYROIDISM',
      answers: [
        { questionId: 'fatigue_level', questionText: 'Rate your typical daily fatigue level:', answer: 6, weight: 8 },
        { questionId: 'cold_intolerance', questionText: 'Do you feel unusually cold?', answer: 'Sometimes / Mildly', weight: 7 }
      ],
      riskScore: 42,
      riskLevel: 'MODERATE',
      symptoms: ['Mild fatigue', 'Periodic cold sensitivity'],
      triggerFactors: ['Fatigue and sluggishness', 'Cold intolerance'],
      aiExplanation: 'Moderate fatigue and occasional sensitivity to cold suggest minor thyroid metabolic imbalances.',
      aiRecommendations: [
        'Request TSH, Free T3, and Free T4 blood checks.',
        'Maintain a daily log of temperature tolerance and bowel habits.'
      ],
      featureImportance: [
        { factor: 'Fatigue', contribution: 25, direction: 'increases_risk', description: 'Fatigue points to metabolic slowness.' }
      ],
      confidence: 0.85,
      modelVersion: 'Local-Rules-v1'
    });

    // 1 Report
    await Report.create({
      userId: user._id,
      reportType: 'BLOOD_TEST',
      fileUrl: '/uploads/sample_report.pdf',
      fileName: 'blood_test_june.pdf',
      fileType: 'application/pdf',
      fileSize: 45000,
      ocrRawText: 'TSH: 6.8 mIU/L [0.4-4.0] LH/FSH Ratio: 2.38 Fasting Glucose: 102 mg/dL',
      parsedValues: [
        { parameter: 'TSH', value: '6.8', unit: 'mIU/L', referenceRange: '0.4–4.0', status: 'HIGH' },
        { parameter: 'LH/FSH Ratio', value: '2.38', unit: '', referenceRange: '<2.0', status: 'HIGH' },
        { parameter: 'Fasting Glucose', value: '102', unit: 'mg/dL', referenceRange: '70–100', status: 'HIGH' },
        { parameter: 'Hemoglobin', value: '13.5', unit: 'g/dL', referenceRange: '12.0–16.0', status: 'NORMAL' }
      ],
      aiInterpretation: 'Thyroid panel shows elevated TSH (6.8 mIU/L), suggesting primary hypothyroidism. LH/FSH ratio is also elevated (2.38), confirming PCOS indications.',
      aiInsights: [
        'TSH is high (6.8 mIU/L) indicating thyroid underactivity.',
        'LH/FSH ratio (2.38) points to polycystic ovarian traits.',
        'Glucose is borderline high (102 mg/dL), implying early metabolic insulin resistance.'
      ],
      flaggedParameters: [
        { parameter: 'TSH', value: '6.8', concern: 'High TSH indicating hypothyroidism', recommendation: 'Consult your doctor.' },
        { parameter: 'LH/FSH Ratio', value: '2.38', concern: 'High LH/FSH ratio associated with PCOS', recommendation: 'Check ovarian health.' }
      ],
      relatedConditions: ['Hypothyroidism', 'PCOS']
    });

    // 5 Journal entries
    for (let i = 0; i < 5; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      await HealthJournal.create({
        userId: user._id,
        date,
        entry: `Day ${i + 1} of tracking. Felt okay overall. Sleep was decent. Trying to eat clean.`,
        tags: ['diet', 'sleep'],
        mood: 7 - (i % 3),
        energyLevel: 8 - (i % 2),
        sleepHours: 7.5,
        waterIntake: 2000,
        aiSummary: `User focused on diet and sleep monitoring with moderate mood (${7 - (i % 3)}) and energy.`
      });
    }

    // 10 Symptom logs
    for (let i = 0; i < 10; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      await SymptomLog.create({
        userId: user._id,
        date,
        symptoms: [
          { name: 'Fatigue', severity: 5 + (i % 3), duration: 'all day', notes: 'Felt tired' },
          { name: 'Acne', severity: 4, duration: 'persistent', notes: 'Jawline breakouts' }
        ],
        bodyArea: ['face'],
        triggers: ['stress']
      });
    }

    // 3 Mood logs
    for (let i = 0; i < 3; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const moods = ['GOOD', 'OKAY', 'GREAT'];
      await MoodLog.create({
        userId: user._id,
        date,
        mood: moods[i % 3],
        moodScore: 6 + i,
        emotions: ['calm', 'focused'],
        notes: 'Felt productive today.'
      });
    }

    // 2 Cycle logs
    const cycle1Start = new Date();
    cycle1Start.setDate(cycle1Start.getDate() - 32);
    await CycleLog.create({
      userId: user._id,
      cycleStartDate: cycle1Start,
      cycleEndDate: new Date(cycle1Start.getTime() + 5 * 24 * 60 * 60 * 1000),
      cycleLengthDays: 28,
      periodDuration: 5,
      flowIntensity: 'MODERATE',
      symptoms: ['cramps'],
      isRegular: true
    });

    const cycle2Start = new Date();
    cycle2Start.setDate(cycle2Start.getDate() - 5);
    await CycleLog.create({
      userId: user._id,
      cycleStartDate: cycle2Start,
      periodDuration: 6,
      flowIntensity: 'HEAVY',
      symptoms: ['cramps', 'fatigue'],
      isRegular: false,
      predictedNextDate: new Date(cycle2Start.getTime() + 35 * 24 * 60 * 60 * 1000)
    });

    // Save and link calculated Health Score
    const newHealthScore = await HealthScore.create({
      userId: user._id,
      overallScore: 61,
      categoryScores: {
        hormonal: 58,
        reproductive: 62,
        metabolic: 60,
        mentalWellness: 68,
        lifestyle: 65
      },
      riskFlags: ['Elevated risk for PCOS (HIGH)', 'Irregular menstrual cycle', 'Elevated TSH levels in lab report'],
      trend: 'STABLE',
      lastCalculated: new Date(),
      history: [
        {
          date: new Date(),
          score: 61,
          categoryScores: { hormonal: 58, reproductive: 62, metabolic: 60, mentalWellness: 68, lifestyle: 65 }
        }
      ]
    });

    user.healthScore = newHealthScore._id;
    await user.save();

    logger.info('Demo patient profile and all tracking history logs seeded successfully.');
    logger.info(`✅ Demo Accounts Ready:
      User:    demo.user@femwell.ai
      Doctor:  demo.doctor@femwell.ai
      Admin:   demo.admin@femwell.ai
      Password for all: Demo@FemWell123`);

    process.exit(0);
  } catch (error) {
    logger.error('Demo seeding crashed:', error.message);
    process.exit(1);
  }
};

seedDemo();
