import express from 'express';
import { authenticateUser } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
    createBlog,
    deleteBlog,
    getAllBlogs,
    getBlogById,
    updateBlog,
    searchBlogs,
    incrementViewCount
} from '../controllers/blogs.controller.js';
import { CreateBlogSchema, UpdateBlogSchema } from '../validators/blog.validator.js';

const router = express.Router();

// blog routes
router.get('/', getAllBlogs);

// search and view count routes
router.get('/search', searchBlogs);
router.get('/:id/view-count', incrementViewCount)

router.get('/:id', getBlogById);
router.post('/create', authenticateUser, validate(CreateBlogSchema), createBlog);
router.put('/:id', authenticateUser, validate(UpdateBlogSchema), updateBlog);
router.delete('/:id', authenticateUser, deleteBlog);

export default router;