import express from 'express';
import { authenticateUser } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
    addReplyToComment,
    commentOnBlog,
    updateComment,
    deleteComment,
    deleteReply,
    getCommentsByBlog,
    getCommentReplies,
    likeComment,
    likeReply,
    updateReply,
} from '../controllers/comments.controller.js';
import { CommentTextSchema, ReplyTextSchema } from '../validators/comments.validator.js';

const router = express.Router();

// Comments crud
router.post('/blogs/:blogId/comments', authenticateUser, validate(CommentTextSchema), commentOnBlog);
router.get('/blogs/:blogId/comments', getCommentsByBlog);
router.put('/blogs/:blogId/comments/:commentId', authenticateUser, validate(CommentTextSchema), updateComment);
router.delete('/blogs/:blogId/comments/:commentId', authenticateUser, deleteComment);

// Replies crud
router.post('/blogs/:blogId/comments/:commentId/replies', authenticateUser, validate(ReplyTextSchema), addReplyToComment);
router.get('/blogs/:blogId/comments/:commentId/replies', getCommentReplies);
router.put('/blogs/:blogId/comments/:commentId/replies/:replyId', authenticateUser, validate(ReplyTextSchema), updateReply);
router.delete('/blogs/:blogId/comments/:commentId/replies/:replyId', authenticateUser, deleteReply);

// Likes
router.post('/blogs/:blogId/comments/:commentId/like', authenticateUser, likeComment);
router.post('/blogs/:blogId/comments/:commentId/replies/:replyId/like', authenticateUser, likeReply);

export default router;