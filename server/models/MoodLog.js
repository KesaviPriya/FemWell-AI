import mongoose from 'mongoose';

const moodLogSchema = new mongoose.Schema(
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
    mood: {
      type: String,
      enum: ['GREAT', 'GOOD', 'OKAY', 'LOW', 'TERRIBLE'],
      required: true
    },
    moodScore: {
      type: Number,
      required: true,
      min: 1,
      max: 10
    },
    emotions: {
      type: [String], // e.g. ["anxious", "calm", "irritable", "happy"]
      default: []
    },
    notes: {
      type: String,
      default: ''
    },
    aiPattern: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

moodLogSchema.index({ userId: 1, date: -1 });

const MoodLog = mongoose.model('MoodLog', moodLogSchema);
export default MoodLog;
