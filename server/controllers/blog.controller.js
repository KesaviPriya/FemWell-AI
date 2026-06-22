import Blog from '../models/Blog.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

/**
 * Fetch all blogs with optional category filter and pagination.
 */
export const getBlogs = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  const { category, tag, all } = req.query;

  try {
    const query = {};
    
    // Only admins/doctors can view drafts if 'all' is requested
    if (all === 'true' && req.user && ['admin', 'doctor'].includes(req.user.role)) {
      // no isPublished filter
    } else {
      query.isPublished = true;
    }

    if (category && category !== 'ALL') {
      query.category = category;
    }

    if (tag) {
      query.tags = tag;
    }

    const total = await Blog.countDocuments(query);
    const blogs = await Blog.find(query)
      .populate('authorId', 'name avatar role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json(
      successResponse('Blogs retrieved successfully.', blogs, {
        page,
        limit,
        total
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Fetch a single blog by slug and increment view count.
 */
export const getBlogBySlug = async (req, res, next) => {
  const { slug } = req.params;

  try {
    const blog = await Blog.findOne({ slug }).populate('authorId', 'name avatar role');
    if (!blog) {
      return res.status(404).json(
        errorResponse('Blog post not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    // Increment views
    blog.views = (blog.views || 0) + 1;
    await blog.save();

    res.status(200).json(successResponse('Blog post retrieved.', blog));
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new blog post.
 */
export const createBlog = async (req, res, next) => {
  const { title, slug, excerpt, content, category, coverImageUrl, tags, isPublished, readTimeMinutes } = req.body;

  try {
    // Basic slug unique check
    const existing = await Blog.findOne({ slug });
    if (existing) {
      return res.status(400).json(
        errorResponse('A blog post with this slug already exists.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    const blog = await Blog.create({
      authorId: req.user.id,
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      excerpt,
      content,
      category,
      coverImageUrl,
      tags: tags || [],
      isPublished: isPublished || false,
      readTimeMinutes: readTimeMinutes || 5
    });

    logger.info(`Blog post created: ${blog.title} by ${req.user.id}`);
    res.status(201).json(successResponse('Blog post created successfully.', blog));
  } catch (err) {
    next(err);
  }
};

/**
 * Update a blog post.
 */
export const updateBlog = async (req, res, next) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    let blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json(
        errorResponse('Blog post not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    // Only author, admin, or doctor can update
    if (blog.authorId.toString() !== req.user.id && !['admin', 'doctor'].includes(req.user.role)) {
      return res.status(403).json(
        errorResponse('You do not have permission to update this post.', ERROR_CODES.AUTH_FORBIDDEN)
      );
    }

    // Slug unique check if updated
    if (updates.slug && updates.slug !== blog.slug) {
      const existing = await Blog.findOne({ slug: updates.slug });
      if (existing) {
        return res.status(400).json(
          errorResponse('A blog post with this slug already exists.', ERROR_CODES.VALIDATION_ERROR)
        );
      }
    }

    blog = await Blog.findByIdAndUpdate(id, updates, { new: true });
    logger.info(`Blog post updated: ${blog.title}`);
    res.status(200).json(successResponse('Blog post updated successfully.', blog));
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a blog post.
 */
export const deleteBlog = async (req, res, next) => {
  const { id } = req.params;

  try {
    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json(
        errorResponse('Blog post not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    // Only author, admin, or doctor can delete
    if (blog.authorId.toString() !== req.user.id && !['admin', 'doctor'].includes(req.user.role)) {
      return res.status(403).json(
        errorResponse('You do not have permission to delete this post.', ERROR_CODES.AUTH_FORBIDDEN)
      );
    }

    await Blog.findByIdAndDelete(id);
    logger.info(`Blog post deleted: ${blog.title}`);
    res.status(200).json(successResponse('Blog post deleted successfully.', { id }));
  } catch (err) {
    next(err);
  }
};
