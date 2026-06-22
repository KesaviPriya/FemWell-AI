import mongoose from 'mongoose';

const loggedSymptomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  severity: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  duration: {
    type: String, // e.g. "2 hours", "all day"
    default: ''
  },
  notes: {
    type: String,
    default: ''
  }
}, { _id: false });

const symptomLogSchema = new mongoose.Schema(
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
    symptoms: [loggedSymptomSchema],
    bodyArea: {
      type: [String], // e.g. ["pelvis", "abdomen", "face"]
      default: []
    },
    triggers: {
      type: [String], // e.g. ["caffeine", "stress", "dairy"]
      default: []
    }
  },
  {
    timestamps: true
  }
);

symptomLogSchema.index({ userId: 1, date: -1 });

const SymptomLog = mongoose.model('SymptomLog', symptomLogSchema);
export default SymptomLog;
export { loggedSymptomSchema };
