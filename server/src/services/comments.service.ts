import { formatComment, formatReply } from "../utils/format.utility.js";
import Blog from "../models/blogs.model.js";
import User from "../models/user.model.js";
import { Comment, LikeComment, LikeReply, Reply } from '../models/interaction.model.js';
import { getBlogSelector } from "../utils/general.utility.js";
import { sendNotificationToUser } from './notification.service.js';

export const getCommentsByBlogService = async (blogId: string) => {
    const blog = await Blog.findOne(getBlogSelector(String(blogId)) as any);

    if (!blog) {
        return { comments: [] };
    }

    const comments = await Comment.find({ blog: blog._id })
        .sort({ createdAt: 1 })
        .populate('commentedBy', 'fullName username avatar bio');

    return {
        comments: comments.map(formatComment),
    };
};

// comment on blog service
export const commentOnBlogService = async (userId: string, blogId: string, text: string) => {
    if (!userId) {
        return { success: false, message: 'Unauthorized' };
    }

    const blog = await Blog.findOne(getBlogSelector(String(blogId)) as any);

    if (!blog) {
        return { success: false, message: 'Blog not found' };
    }

    const comment = await Comment.create({
        blog: blog._id,
        text: text,
        commentedBy: userId,
    });

    const recipientId = String(blog.author);
    if (recipientId !== userId) {
        const actor = await User.findById(userId).select('fullName username');
        const actorName = actor?.fullName || actor?.username || 'Someone';

        await sendNotificationToUser({
            userId: recipientId,
            title: 'New comment',
            body: `${actorName} commented on your blog.`,
            preferenceKey: 'comments',
            data: {
                type: 'comments',
                blogId: String(blog._id),
            },
        });
    }

    return {
        message: 'Comment added successfully',
        comment: formatComment(comment)
    };
};

// update comment service
export const updateCommentService = async (commentId: string, text: string) => {
    const comment = await Comment.findById(commentId);

    if (!comment) {
        return { success: false, message: 'Comment not found' };
    }

    comment.text = text ?? comment.text;
    await comment.save();

    return {
        message: 'Comment updated successfully',
        comment: formatComment(comment)
    };
};

// delete comment service
export const deleteCommentService = async (blogId: string, commentId: string) => {
    const comment = await Comment.findOneAndDelete({
        blog: blogId,
        _id: commentId,
    });

    if (!comment) {
        return { success: false, message: 'Comment not found' };
    }

    await Promise.all([
        LikeComment.deleteMany({ comment: comment._id }),
        Reply.deleteMany({ comment: comment._id }),
    ]);

    return { message: 'Comment deleted successfully' };
};

// add reply to comment service
export const addReplyToCommentService = async (userId: string, blogId: string, commentId: string, text: string) => {
    if (!userId) {
        return { success: false, message: 'Unauthorized' };
    }

    const comment = await Comment.findOne({
        blog: blogId,
        _id: commentId,
    });

    if (!comment) {
        return { success: false, message: 'Comment not found' };
    }

    const reply = await Reply.create({
        comment: comment._id,
        text: text,
        repliedBy: userId,
    });

    return {
        message: 'Reply added successfully',
        reply: formatReply(reply)
    };
};

// update reply service
export const updateReplyService = async (replyId: string, commentId: string, text: string) => {
    const reply = await Reply.findOne({
        _id: replyId,
        comment: commentId,
    });

    if (!reply) {
        return { success: false, message: 'Reply not found' };
    }

    reply.text = text ?? reply.text;
    await reply.save();

    return {
        message: 'Reply updated successfully',
        reply: formatReply(reply)
    };
};

// delete reply service
export const deleteReplyService = async (replyId: string, commentId: string) => {
    const reply = await Reply.findOneAndDelete({
        _id: replyId,
        comment: commentId,
    });

    if (!reply) {
        return { success: false, message: 'Reply not found' };
    }

    await LikeReply.deleteMany({ reply: reply._id });

    return { message: 'Reply deleted successfully' };
};

// get comment replies service
export const getCommentRepliesService = async (commentId: string) => {
    const replies = await Reply.find({ comment: commentId }).sort({ createdAt: 1 });

    return { replies: replies.map(formatReply) };
};

// like comment service
export const likeCommentService = async (userId: string, commentId: string) => {
    if (!userId) {
        return { success: false, message: 'Unauthorized' };
    }

    const like = await LikeComment.findOneAndUpdate(
        { user: userId, comment: commentId },
        { user: userId, comment: commentId },
        { new: true, upsert: true }
    );

    return { success: true, message: 'Comment liked successfully', like };
};

// like reply service
export const likeReplyService = async (userId: string, replyId: string) => {
    if (!userId) {
        return { success: false, message: 'Unauthorized' };
    }

    const like = await LikeReply.findOneAndUpdate(
        { user: userId, reply: replyId },
        { user: userId, reply: replyId },
        { new: true, upsert: true }
    );

    return { success: true, message: 'Reply liked successfully', like };
};
