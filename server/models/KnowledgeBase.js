import mongoose from 'mongoose';

const knowledgeBaseSchema = new mongoose.Schema(
  {
    conditionType: {
      type: String,
      enum: [
        'PCOS',
        'PCOD',
        'HYPOTHYROIDISM',
        'HYPERTHYROIDISM',
        'UTERINE_FIBROIDS',
        'ENDOMETRIOSIS',
        'ENDOMETRIAL_CANCER',
        'GENERAL'
      ],
      required: true,
      index: true
    },
    source: {
      type: String,
      default: 'FemWell AI Medical Knowledge'
    },
    chunkText: {
      type: String,
      required: true
    },
    topic: {
      type: String,
      required: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Search text index
knowledgeBaseSchema.index({ chunkText: 'text', topic: 'text' });

const KnowledgeBase = mongoose.model('KnowledgeBase', knowledgeBaseSchema);
export default KnowledgeBase;
