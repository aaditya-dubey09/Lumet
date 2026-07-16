import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.utility.js';
import {
    commentOnBlogService,
    deleteCommentService,
    addReplyToCommentService,
    updateReplyService,
    deleteReplyService,
    getCommentRepliesService,
    likeCommentService,
    likeReplyService,
    getCommentsByBlogService,
    updateCommentService,
} from '../services/comments.service.js';

export const getCommentsByBlog = asyncHandler(async (req: Request, res: Response) => {
    const { comments } = await getCommentsByBlogService(String(req.params.blogId));

    return res.status(200).json({
        success: true,
        comments,
    });
});

export const commentOnBlog = asyncHandler(async (req: Request, res: Response) => {
    const { message, comment } = await commentOnBlogService(req.userId!, String(req.params.blogId), req.body.text);

    return res.status(201).json({
        success: true,
        message,
        comment
    })
});

export const updateComment = asyncHandler(async (req: Request, res: Response) => {
    const { message, comment } = await updateCommentService(String(req.params.commentId), req.body.text);

    return res.status(200).json({
        success: true,
        message,
        comment
    });
});

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
    const { message } = await deleteCommentService(String(req.params.blogId), String(req.params.commentId));
    return res.status(200).json({
        success: true,
        message
    });
});

export const addReplyToComment = asyncHandler(async (req: Request, res: Response) => {
    const { message, reply } = await addReplyToCommentService(req.userId!, String(req.params.blogId), String(req.params.commentId), req.body.text);

    return res.status(201).json({
        success: true,
        message,
        reply
    })
});

export const updateReply = asyncHandler(async (req: Request, res: Response) => {
    const { message, reply } = await updateReplyService( String(req.params.commentId), String(req.params.replyId), req.body.text);

    return res.status(201).json({
        success: true,
        message,
        reply
    })
});

export const deleteReply = asyncHandler(async (req: Request, res: Response) => {
    const { message } = await deleteReplyService(String(req.params.commentId), String(req.params.replyId));

    return res.status(200).json({
        success: true,
        message
    });
});

export const getCommentReplies = asyncHandler(async (req: Request, res: Response) => {
    const { replies } = await getCommentRepliesService(String(req.params.commentId));

    return res.status(200).json({
        success: true,
        replies,
    });
});

export const likeComment = asyncHandler(async (req: Request, res: Response) => {
    const { message, like } = await likeCommentService(req.userId!, String(req.params.commentId));

    return res.status(200).json({
        success: true,
        message,
        like,
    });
});

export const likeReply = asyncHandler(async (req: Request, res: Response) => {
    const { success, message, like } = await likeReplyService(req.userId!, String(req.params.replyId));

    return res.status(200).json({
        success,
        message,
        like,
    });
});
