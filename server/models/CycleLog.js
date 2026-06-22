import mongoose from 'mongoose';

const cycleLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    cycleStartDate: {
      type: Date,
      required: true
    },
    cycleEndDate: {
      type: Date
    },
    cycleLengthDays: {
      type: Number,
      default: 28 // Default cycle length
    },
    periodDuration: {
      type: Number, // Number of days of flow
      required: true,
      min: 1
    },
    flowIntensity: {
      type: String,
      enum: ['LIGHT', 'MODERATE', 'HEAVY', 'VERY_HEAVY'],
      default: 'MODERATE'
    },
    symptoms: {
      type: [String],
      default: []
    },
    notes: {
      type: String,
      default: ''
    },
    isRegular: {
      type: Boolean,
      default: true
    },
    predictedNextDate: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

cycleLogSchema.index({ userId: 1, cycleStartDate: -1 });

const CycleLog = mongoose.model('CycleLog', cycleLogSchema);
export default CycleLog;
