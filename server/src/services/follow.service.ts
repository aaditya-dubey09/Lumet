import { Request, Response } from 'express';
import { BookmarkList } from '../models/interaction.model.js';
import Follow from '../models/follow.models.js';
import { Like } from '../models/interaction.model.js';
import Blog from '../models/blogs.model.js';
import User from '../models/user.model.js';
import { sendNotificationToUser } from './notification.service.js';

export const getBookmarksService = async (userId: string) => {
    if (!userId) {
        return {
            success: false,
            message: 'Unauthorized',
        };
    }

    const bookmarks = await BookmarkList.find({ user: userId }).populate('blogs').sort({ createdAt: -1 });

    return {
        success: true,
        bookmarks: bookmarks ?? null,
    };
};

// add bookmark service
export const addBookmarkService = async (userId: string, blogId: string) => {
    if (!userId) {
        return {
            success: false,
            message: 'Unauthorized',
        };
    }

    const bookmarkList = await BookmarkList.findOneAndUpdate(
        { user: userId, listName: 'Reading List' },
        {
            $setOnInsert: { user: userId, listName: 'Reading List' },
            $addToSet: { blogs: blogId },
        },
        { new: true, upsert: true }
    ).populate('blogs');

    return {
        success: true,
        message: 'Blog bookmarked successfully',
        bookmarks: bookmarkList,
    };
};

// remove bookmark service
export const removeBookmarkService = async (userId: string, blogId: string) => {
    if (!userId) {
        return {
            success: false,
            message: 'Unauthorized',
        };
    }

    const bookmarkLists = await BookmarkList.find({ user: userId });

    await Promise.all(
        bookmarkLists.map((bookmarkList) =>
            BookmarkList.findByIdAndUpdate(bookmarkList._id, { $pull: { blogs: blogId } }, { new: true })
        )
    );

    const updatedLists = await BookmarkList.find({ user: userId }).populate('blogs').sort({ createdAt: -1 });

    return {
        success: true,
        bookmarks: updatedLists,
    };
};

export const getBookmarkListsService = async (userId: string) => {
    if (!userId) {
        return { success: false, message: 'Unauthorized' };
    }

    const lists = await BookmarkList.find({ user: userId }).populate('blogs').sort({ createdAt: -1 });

    return {
        success: true,
        lists,
    };
};

export const createBookmarkListService = async (userId: string, listName: string) => {
    if (!userId) {
        return { success: false, message: 'Unauthorized' };
    }

    const cleanName = listName.trim();
    if (!cleanName) {
        return { success: false, message: 'List name is required' };
    }

    const list = await BookmarkList.create({ user: userId, listName: cleanName, blogs: [] });
    return { success: true, list };
};

export const addBookmarkToListService = async (userId: string, listId: string, blogId: string) => {
    const list = await BookmarkList.findOneAndUpdate(
        { _id: listId, user: userId },
        { $addToSet: { blogs: blogId } },
        { new: true }
    ).populate('blogs');

    if (!list) {
        return { success: false, message: 'Bookmark list not found' };
    }

    return { success: true, list };
};

export const removeBookmarkFromListService = async (userId: string, listId: string, blogId: string) => {
    const list = await BookmarkList.findOneAndUpdate(
        { _id: listId, user: userId },
        { $pull: { blogs: blogId } },
        { new: true }
    ).populate('blogs');

    if (!list) {
        return { success: false, message: 'Bookmark list not found' };
    }

    return { success: true, list };
};

// get following service
export const getFollowingService = async (userId: string) => {
    if (!userId) {
        return {
            success: false,
            message: 'Unauthorized',
        };
    }

    const following = await Follow.find({ followerId: userId }).populate('followingId');

    return {
        success: true,
        following,
    };
};

// follow user service
export const followUserService = async (userId: string, followingId: string) => {
    if (!userId) {
        return {
            success: false,
            message: 'Unauthorized',
        };
    }

    if (userId === followingId) {
        return {
            success: false,
            message: 'You cannot follow yourself',
        };
    }

    const existingFollow = await Follow.findOne({ followerId: userId, followingId: followingId });
    if (existingFollow) {
        return {
            success: true,
            message: 'User already followed',
            follow: existingFollow,
        };
    }

    const follow = await Follow.create({
        followerId: userId,
        followingId: followingId,
        status: 'accepted',
    });

    const follower = await User.findById(userId).select('fullName username');
    const followerName = follower?.fullName || follower?.username || 'Someone';

    await sendNotificationToUser({
        userId: followingId,
        title: 'New follower',
        body: `${followerName} started following you.`,
        preferenceKey: 'follows',
        data: {
            type: 'follows',
            userId,
        },
    });

    return {
        success: true,
        message: 'User followed successfully',
        follow,
    };
};

// unfollow user service
export const unfollowUserService = async (userId: string, followingId: string) => {
    if (!userId) {
        return {
            success: false,
            message: 'Unauthorized',
        };
    }

    await Follow.findOneAndDelete({ followerId: userId, followingId: followingId });

    return {
        success: true,
        message: 'User unfollowed successfully',
    };
};

// like blog service
export const likeBlogService = async (userId: string, blogId: string) => {
    if (!userId) {
        return {
            success: false,
            message: 'Unauthorized',
        };
    }

    const existingLike = await Like.findOne({ user: userId, blog: blogId });
    if (existingLike) {
        return {
            success: true,
            message: 'Blog already liked',
            like: existingLike,
        };
    }

    const like = await Like.create({ user: userId, blog: blogId });

    const blog = await Blog.findById(blogId).select('author title');
    if (blog && String(blog.author) !== userId) {
        const actor = await User.findById(userId).select('fullName username');
        const actorName = actor?.fullName || actor?.username || 'Someone';

        await sendNotificationToUser({
            userId: String(blog.author),
            title: 'New like',
            body: `${actorName} liked your blog.`,
            preferenceKey: 'likes',
            data: {
                type: 'likes',
                blogId,
            },
        });
    }

    return {
        success: true,
        message: 'Blog liked successfully',
        like,
    };
};

// get blog likes service
export const getBlogLikesService = async (blogId: string) => {
    const likes = await Like.find({ blog: blogId }).populate('user', 'fullName username avatar');

    return {
        success: true,
        likes,
        count: likes.length,
    };
};