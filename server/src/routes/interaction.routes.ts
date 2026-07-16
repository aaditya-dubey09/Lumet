import express from 'express';
import { authenticateUser } from '../middleware/auth.middleware.js';
import {
    addBookmark,
    addBookmarkToList,
    followUser,
    createBookmarkList,
    getBookmarks,
    getFollowing,
    getBookmarkLists,
    getBlogLikes,
    removeBookmark,
    removeBookmarkFromList,
    unfollowUser,
    likeBlog,
} from '../controllers/interaction.controller.js';

const router = express.Router();

router.get('/bookmarks', authenticateUser, getBookmarks);
router.get('/bookmarks/lists', authenticateUser, getBookmarkLists);
router.post('/bookmarks/lists', authenticateUser, createBookmarkList);
router.post('/bookmarks/:blogId', authenticateUser, addBookmark);
router.delete('/bookmarks/:blogId', authenticateUser, removeBookmark);
router.post('/bookmarks/lists/:listId/blogs/:blogId', authenticateUser, addBookmarkToList);
router.delete('/bookmarks/lists/:listId/blogs/:blogId', authenticateUser, removeBookmarkFromList);

router.get('/following', authenticateUser, getFollowing);
router.post('/follow/:userId', authenticateUser, followUser);
router.delete('/follow/:userId', authenticateUser, unfollowUser);
router.put('/blogs/:id/like', authenticateUser, likeBlog);
router.get('/blogs/:id/likes', getBlogLikes);

export default router;