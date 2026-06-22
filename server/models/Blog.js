import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true
    },
    excerpt: {
      type: String,
      required: [true, 'Blog excerpt is required']
    },
    content: {
      type: String,
      required: [true, 'Blog content is required']
    },
    category: {
      type: String,
      enum: ['PCOS', 'PCOD', 'THYROID', 'FIBROIDS', 'ENDOMETRIAL', 'GENERAL'],
      required: true,
      index: true
    },
    coverImageUrl: {
      type: String,
      default: ''
    },
    tags: {
      type: [String],
      default: []
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true
    },
    readTimeMinutes: {
      type: Number,
      default: 5
    },
    views: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
