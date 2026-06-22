import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: [
        'ASSESSMENT_COMPLETED',
        'REPORT_ANALYZED',
        'HIGH_RISK_DETECTED',
        'DOCTOR_REVIEWED',
        'CYCLE_PREDICTION',
        'HEALTH_SCORE_UPDATE',
        'GENERAL'
      ],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    read: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

notificationSchema.index({ userId: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
