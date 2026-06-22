import mongoose from 'mongoose';

const workoutScheduleSchema = new mongoose.Schema({
  day: { type: String, required: true }, // Monday - Sunday
  workoutName: { type: String, required: true },
  durationMinutes: { type: Number, required: true },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  exercises: [{
    name: { type: String, required: true },
    setsReps: { type: String, default: '3 sets of 10 reps' },
    imageUrl: { type: String, default: '' },
    isComplete: { type: Boolean, default: false }
  }]
}, { _id: false });

const fitnessPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    planName: {
      type: String,
      default: 'Personalized Movement Plan'
    },
    focusArea: {
      type: String,
      default: 'General Endocrine Support'
    },
    durationWeeks: {
      type: Number,
      default: 4
    },
    schedule: [workoutScheduleSchema],
    aiGenerated: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const FitnessPlan = mongoose.model('FitnessPlan', fitnessPlanSchema);
export default FitnessPlan;
export { workoutScheduleSchema };
