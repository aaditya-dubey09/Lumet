import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.utility.js';
import {
    addBookmarkService,
    addBookmarkToListService,
    createBookmarkListService,
    getBookmarkListsService,
    getBookmarksService,
    getBlogLikesService,
    removeBookmarkService,
    removeBookmarkFromListService,
    followUserService,
    getFollowingService,
    unfollowUserService,
    likeBlogService,
} from '../services/follow.service.js';

export const getBookmarks = asyncHandler(async (req: Request, res: Response) => {
    const { success, bookmarks } = await getBookmarksService(req.userId!);

    return res.status(200).json({
        success,
        bookmarks,
    });
});

export const getBookmarkLists = asyncHandler(async (req: Request, res: Response) => {
    const { success, lists } = await getBookmarkListsService(req.userId!);

    return res.status(200).json({
        success,
        lists,
    });
});

export const createBookmarkList = asyncHandler(async (req: Request, res: Response) => {
    const { success, message, list } = await createBookmarkListService(req.userId!, String(req.body.listName ?? ''));

    return res.status(success ? 201 : 400).json({
        success,
        message,
        list,
    });
});

export const addBookmark = asyncHandler(async (req: Request, res: Response) => {
    const { success, message, bookmarks } = await addBookmarkService(req.userId!, String(req.params.blogId));

    return res.status(200).json({
        success,
        message,
        bookmarks
    });
});

export const removeBookmark = asyncHandler(async (req: Request, res: Response) => {
    const { success, message, bookmarks } = await removeBookmarkService(req.userId!, String(req.params.blogId));

    return res.status(200).json({
        success,
        message,
        bookmarks
    });
});

export const addBookmarkToList = asyncHandler(async (req: Request, res: Response) => {
    const { success, message, list } = await addBookmarkToListService(req.userId!, String(req.params.listId), String(req.params.blogId));

    return res.status(success ? 200 : 404).json({
        success,
        message,
        list,
    });
});

export const removeBookmarkFromList = asyncHandler(async (req: Request, res: Response) => {
    const { success, message, list } = await removeBookmarkFromListService(req.userId!, String(req.params.listId), String(req.params.blogId));

    return res.status(success ? 200 : 404).json({
        success,
        message,
        list,
    });
});

export const getFollowing = asyncHandler(async (req: Request, res: Response) => {
    const { success, following } = await getFollowingService(req.userId!);

    return res.status(200).json({
        success,
        following,
    });
});

export const followUser = asyncHandler(async (req: Request, res: Response) => {
    const { success, message, follow } = await followUserService(req.userId!, String(req.params.userId));

    return res.status(200).json({
        success,
        message,
        follow,
    });
});

export const unfollowUser = asyncHandler(async (req: Request, res: Response) => {
    const { success, message } = await unfollowUserService(req.userId!, String(req.params.userId));

    return res.status(200).json({
        success,
        message,
    });
});

export const likeBlog = asyncHandler(async (req: Request, res: Response) => {
    const { success, message, like } = await likeBlogService(req.userId!, String(req.params.id));

    return res.status(200).json({
        success,
        message,
        like,
    });
});

export const getBlogLikes = asyncHandler(async (req: Request, res: Response) => {
    const { success, likes, count } = await getBlogLikesService(String(req.params.id));

    return res.status(200).json({
        success,
        likes,
        count,
    });
});
