import mongoose from 'mongoose';

const consultationNoteSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DoctorProfile',
      required: true
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assessment'
    },
    date: {
      type: Date,
      default: Date.now
    },
    clinicalNotes: {
      type: String,
      required: [true, 'Clinical notes are required']
    },
    diagnosis: {
      type: String,
      default: '',
      help: 'Disclaimer: Educational and screening context only'
    },
    recommendations: {
      type: [String],
      default: []
    },
    followUpDate: {
      type: Date
    },
    attachments: {
      type: [String],
      default: []
    },
    isPrivate: {
      type: Boolean,
      default: false // If true, only visible to the writing doctor, else shared with patient
    }
  },
  {
    timestamps: true
  }
);

const ConsultationNote = mongoose.model('ConsultationNote', consultationNoteSchema);
export default ConsultationNote;
