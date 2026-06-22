import mongoose from 'mongoose';

const doctorProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true
    },
    licenseNumber: {
      type: String,
      required: [true, 'License number is required'],
      unique: true,
      trim: true
    },
    hospital: {
      type: String,
      required: [true, 'Hospital/Clinic name is required'],
      trim: true
    },
    yearsOfExperience: {
      type: Number,
      required: [true, 'Years of experience is required'],
      min: 0
    },
    qualifications: {
      type: [String],
      default: []
    },
    bio: {
      type: String,
      default: ''
    },
    consultationFee: {
      type: Number,
      default: 0
    },
    patients: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        assignedAt: {
          type: Date,
          default: Date.now
        },
        notes: {
          type: String,
          default: ''
        }
      }
    ],
    isVerified: {
      type: Boolean,
      default: false
    },
    verificationDocUrl: {
      type: String,
      default: ''
    },
    averageRating: {
      type: Number,
      default: 5.0,
      min: 1,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const DoctorProfile = mongoose.model('DoctorProfile', doctorProfileSchema);
export default DoctorProfile;
