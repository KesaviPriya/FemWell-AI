import mongoose from 'mongoose';

const parsedValueSchema = new mongoose.Schema({
  parameter: {
    type: String,
    required: true
  },
  value: {
    type: String,
    required: true
  },
  unit: {
    type: String,
    default: ''
  },
  referenceRange: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['NORMAL', 'LOW', 'HIGH', 'CRITICAL'],
    default: 'NORMAL'
  }
});

const flaggedParameterSchema = new mongoose.Schema({
  parameter: {
    type: String,
    required: true
  },
  value: {
    type: String,
    required: true
  },
  concern: {
    type: String,
    required: true
  },
  recommendation: {
    type: String,
    default: ''
  }
});

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    reportType: {
      type: String,
      enum: [
        'BLOOD_TEST',
        'HORMONE_PANEL',
        'THYROID_PANEL',
        'ULTRASOUND',
        'PCOS_PANEL',
        'CBC',
        'LIPID_PROFILE',
        'OTHER'
      ],
      required: true,
      index: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      default: ''
    },
    fileSize: {
      type: Number,
      default: 0
    },
    ocrRawText: {
      type: String,
      default: ''
    },
    parsedValues: [parsedValueSchema],
    aiInterpretation: {
      type: String,
      default: ''
    },
    aiInsights: {
      type: [String],
      default: []
    },
    flaggedParameters: [flaggedParameterSchema],
    relatedConditions: {
      type: [String],
      default: []
    },
    reviewedByDoctor: {
      type: Boolean,
      default: false
    },
    doctorComments: {
      type: String,
      default: ''
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    processedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// Indexes
reportSchema.index({ userId: 1, reportType: 1 });

const Report = mongoose.model('Report', reportSchema);
export default Report;
