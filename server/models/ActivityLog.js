import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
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
    activityType: {
      type: String,
      enum: ['yoga', 'walking', 'cycling', 'swimming', 'strength', 'general'],
      required: true
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1
    },
    caloriesBurned: {
      type: Number,
      required: true,
      default: 0
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

activityLogSchema.index({ userId: 1, date: -1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
