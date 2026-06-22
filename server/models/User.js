import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
    password: {
      type: String,
      required: function() {
        return !this.googleId; // Only required if not OAuth user
      }
    },
    googleId: {
      type: String,
      index: true
    },
    avatar: {
      type: String,
      default: ''
    },
    dateOfBirth: {
      type: Date
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''],
      default: ''
    },
    weight: {
      type: Number, // in kg
      default: 0
    },
    height: {
      type: Number, // in cm
      default: 0
    },
    role: {
      type: String,
      enum: ['user', 'doctor', 'admin'],
      default: 'user'
    },
    isEmailVerified: {
      type: Boolean,
      default: false
    },
    emailVerificationToken: String,
    passwordResetToken: String,
    passwordResetExpiry: Date,
    refreshTokens: [String],
    lastLogin: Date,
    isActive: {
      type: Boolean,
      default: true
    },
    linkedDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DoctorProfile'
    },
    healthScore: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HealthScore'
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Email indexing for uniqueness
userSchema.index({ email: 1 }, { unique: true });

// Virtual for Age calculation
userSchema.virtual('age').get(function () {
  if (!this.dateOfBirth) return 0;
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

// Virtual for BMI calculation
userSchema.virtual('BMI').get(function () {
  if (!this.weight || !this.height) return 0;
  const heightInMeters = this.height / 100;
  const bmi = this.weight / (heightInMeters * heightInMeters);
  return parseFloat(bmi.toFixed(1));
});

// Pre-save password hashing
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password helper
userSchema.methods.comparePassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
