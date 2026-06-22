import { Router } from 'express';
import {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog
} from '../controllers/blog.controller.js';
import requireAuth from '../middleware/auth.middleware.js';
import requireRole from '../middleware/role.middleware.js';

const router = Router();

// Public routes
router.get('/', getBlogs);
router.get('/:slug', getBlogBySlug);

// Protected routes (Admin / Doctor only)
router.post('/', requireAuth, requireRole('admin', 'doctor'), createBlog);
router.put('/:id', requireAuth, requireRole('admin', 'doctor'), updateBlog);
router.delete('/:id', requireAuth, requireRole('admin', 'doctor'), deleteBlog);

export default router;
