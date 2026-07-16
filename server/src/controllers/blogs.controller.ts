import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.utility.js';
import { createBlogService, deleteBlogService, getAllBlogsService, getBlogByIdService, searchBlogsService, updateBlogService, incrementViewCountService } from '../services/blog.service.js';

export const getAllBlogs = asyncHandler(async (_req: Request, res: Response) => {
    const blogs = await getAllBlogsService();

    return res.status(200).json({
        success: true,
        blogs,
    })
});

export const getBlogById = asyncHandler(async (req: Request, res: Response) => {
    const blog = await getBlogByIdService(String(req.params.id));

    return res.status(200).json({
        success: true,
        blog,
    });
});

export const createBlog = asyncHandler(async (req: Request, res: Response) => {
    const blog = await createBlogService(req.body, String(req.userId));

    return res.status(201).json({
        success: true,
        message: 'Blog created successfully',
        blog,
    });
});

export const updateBlog = asyncHandler(async (req: Request, res: Response) => {
    const blog = await updateBlogService(String(req.params.id), req.body, String(req.userId));

    return res.status(200).json({
        success: true,
        message: 'Blog updated successfully',
        blog,
    });
});

export const deleteBlog = asyncHandler(async (req: Request, res: Response) => {
    const { message } = await deleteBlogService(String(req.params.id), String(req.userId));

    return res.status(200).json({
        success: true,
        message,
    });
});

export const searchBlogs = asyncHandler(async (req: Request, res: Response) => {
    const blogs = await searchBlogsService(req.query.q as string);

    return res.status(200).json({
        success: true,
        blogs,
    });
});

export const incrementViewCount = asyncHandler(async (req: Request, res: Response) => {
    const blog = await incrementViewCountService(String(req.params.id));

    return res.status(200).json({
        success: true,
        blog,
    })
});