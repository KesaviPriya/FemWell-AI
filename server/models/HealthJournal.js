import mongoose from 'mongoose';

const healthJournalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    date: {
      type: Date,
      required: true,
      default: Date.now
    },
    entry: {
      type: String,
      required: [true, 'Journal entry content is required']
    },
    tags: {
      type: [String],
      enum: ['symptoms', 'mood', 'diet', 'exercise', 'medication', 'sleep', 'general'],
      default: ['general']
    },
    attachments: {
      type: [String],
      default: []
    },
    mood: {
      type: Number, // 1 to 10 scale
      min: 1,
      max: 10,
      default: 5
    },
    energyLevel: {
      type: Number, // 1 to 10 scale
      min: 1,
      max: 10,
      default: 5
    },
    sleepHours: {
      type: Number,
      default: 0
    },
    waterIntake: {
      type: Number, // in ml
      default: 0
    },
    aiSummary: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Compound index for getting user entries by date
healthJournalSchema.index({ userId: 1, date: -1 });

const HealthJournal = mongoose.model('HealthJournal', healthJournalSchema);
export default HealthJournal;
