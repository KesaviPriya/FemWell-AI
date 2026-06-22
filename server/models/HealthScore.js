import mongoose from 'mongoose';

const categoryScoresSchema = new mongoose.Schema({
  hormonal: { type: Number, default: 100, min: 0, max: 100 },
  reproductive: { type: Number, default: 100, min: 0, max: 100 },
  metabolic: { type: Number, default: 100, min: 0, max: 100 },
  mentalWellness: { type: Number, default: 100, min: 0, max: 100 },
  lifestyle: { type: Number, default: 100, min: 0, max: 100 }
}, { _id: false });

const historyItemSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  score: { type: Number, required: true },
  categoryScores: { type: categoryScoresSchema, required: true }
}, { _id: false });

const healthScoreSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 100
    },
    categoryScores: {
      type: categoryScoresSchema,
      default: () => ({})
    },
    riskFlags: {
      type: [String],
      default: []
    },
    lastCalculated: {
      type: Date,
      default: Date.now
    },
    trend: {
      type: String,
      enum: ['IMPROVING', 'STABLE', 'DECLINING'],
      default: 'STABLE'
    },
    history: [historyItemSchema]
  },
  {
    timestamps: true
  }
);

const HealthScore = mongoose.model('HealthScore', healthScoreSchema);
export default HealthScore;
