import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionId: {
    type: String,
    required: true
  },
  questionText: {
    type: String,
    required: true
  },
  answer: {
    type: mongoose.Schema.Types.Mixed, // Can be String, Number, or Array
    required: true
  },
  weight: {
    type: Number,
    default: 1
  }
});

const featureImportanceSchema = new mongoose.Schema({
  factor: {
    type: String,
    required: true
  },
  contribution: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  direction: {
    type: String,
    enum: ['increases_risk', 'decreases_risk'],
    default: 'increases_risk'
  },
  description: {
    type: String,
    default: ''
  }
});

const assessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    conditionType: {
      type: String,
      enum: [
        'PCOS',
        'PCOD',
        'HYPOTHYROIDISM',
        'HYPERTHYROIDISM',
        'UTERINE_FIBROIDS',
        'ENDOMETRIOSIS',
        'ENDOMETRIAL_CANCER',
        'cervical',
        'endometrial',
        'CERVICAL',
        'ENDOMETRIAL',
        'GENERAL'
      ],
      required: true,
      index: true
    },
    answers: [answerSchema],
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    riskLevel: {
      type: String,
      enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'],
      required: true,
      index: true
    },
    symptoms: {
      type: [String],
      default: []
    },
    triggerFactors: {
      type: [String],
      default: []
    },
    aiExplanation: {
      type: String,
      default: ''
    },
    aiRecommendations: {
      type: [String],
      default: []
    },
    featureImportance: [featureImportanceSchema],
    confidence: {
      type: Number,
      default: 1.0,
      min: 0,
      max: 1
    },
    breakdown: {
      symptomContribution: { type: Number, default: 0 },
      lifestyleContribution: { type: Number, default: 0 },
      familyHistoryContribution: { type: Number, default: 0 },
      bmiContribution: { type: Number, default: 0 },
      ageContribution: { type: Number, default: 0 }
    },
    emergencyFlag: {
      triggered: { type: Boolean, default: false },
      message: { type: String, default: '' },
      severity: { type: String, enum: ['none', 'moderate', 'critical'], default: 'none' }
    },
    citation: {
      type: String,
      default: ''
    },
    totalPossiblePoints: {
      type: Number,
      default: 0
    },
    totalEarnedPoints: {
      type: Number,
      default: 0
    },
    modelVersion: {
      type: String,
      default: '1.0.0'
    },
    reviewedByDoctor: {
      type: Boolean,
      default: false
    },
    doctorNotes: {
      type: String,
      default: ''
    },
    sharedWithDoctor: {
      type: Boolean,
      default: false
    },
    reportUrl: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Indexes for fast querying
assessmentSchema.index({ userId: 1, conditionType: 1 });
assessmentSchema.index({ userId: 1, riskLevel: 1 });

const Assessment = mongoose.model('Assessment', assessmentSchema);
export default Assessment;
