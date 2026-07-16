import Blog from "../models/blogs.model.js";
import { Comment, Like } from "../models/interaction.model.js";
import Follow from '../models/follow.models.js';
import { getBlogSelector } from "../utils/general.utility.js";
import { createUniqueSlug, formatBlog } from "../utils/format.utility.js";
import { sendNotificationToUsers } from './notification.service.js';

// create blog service
export const createBlogService = async (blogData: any, userId: string) => {
    if (!userId) {
        throw { message: 'Unauthorized', statusCode: 401 };
    }

    const { title, content, summary, coverImage, status, category, tags } = blogData;
    const blog = await Blog.create({
        title,
        slug: await createUniqueSlug(title),
        content,
        summary,
        coverImage,
        author: userId,
        status: status ?? 'draft',
        category,
        tags: tags ?? [],
    });
    const populatedBlog = await Blog.findById(blog._id).populate({ path: 'author', select: 'fullName username avatar bio' });

    if (blog.status === 'published') {
        const followers = await Follow.find({
            followingId: userId,
            status: 'accepted',
        }).select('followerId');

        const followerIds = followers
            .map((entry: any) => String(entry.followerId))
            .filter((id: string) => id !== userId);

        if (followerIds.length > 0) {
            const authorName = (populatedBlog as any)?.author?.fullName || (populatedBlog as any)?.author?.username || 'Someone';

            await sendNotificationToUsers(followerIds, {
                title: 'New post from someone you follow',
                body: `${authorName} published ${blog.title}.`,
                preferenceKey: 'newPosts',
                data: {
                    type: 'newPosts',
                    blogId: String(blog._id),
                    authorId: userId,
                },
            });
        }
    }

    return populatedBlog ? formatBlog(populatedBlog) : formatBlog(blog);
}

// update blog service
export const updateBlogService = async (blogId: string, updateData: any, userId: string) => {
    const blog = await Blog.findOne(getBlogSelector(String(blogId)) as any);

    if (!blog) {
        throw { message: 'Blog not found', statusCode: 404 };
    }

    const { title, content, summary, coverImage, status, category, tags } = updateData;

    if (title && title !== blog.title) {
        blog.title = title;
        blog.slug = await createUniqueSlug(title, blog._id.toString());
    }

    blog.content = content ?? blog.content;
    blog.summary = summary ?? blog.summary;
    blog.coverImage = coverImage ?? blog.coverImage;
    blog.status = status ?? blog.status;
    blog.category = category ?? blog.category;
    blog.tags = tags ?? blog.tags;

    await blog.save();
    const populatedBlog = await Blog.findById(blog._id).populate({ path: 'author', select: 'fullName username avatar bio' });

    return populatedBlog ? formatBlog(populatedBlog) : formatBlog(blog);
};

// delete blog service
export const deleteBlogService = async (blogId: string, userId: string) => {
    const blog = await Blog.findOneAndDelete(getBlogSelector(String(blogId)) as any);

    if (!blog) {
        throw { message: 'Blog not found', statusCode: 404 };
    }

    await Promise.all([
        Comment.deleteMany({ blog: blog._id }),
        Like.deleteMany({ blog: blog._id }),
    ]);

    return { message: 'Blog deleted successfully' };
};

// search blogs service
export const searchBlogsService = async (query: string) => {
    const normalizedQuery = query?.trim();
    const filter = normalizedQuery
        ? {
            status: 'published',
            $text: { $search: normalizedQuery },
        }
        : { status: 'published' };

    const blogs = await Blog.find(filter as any)
        .populate('author', 'fullName username avatar bio')
        .sort(normalizedQuery ? { score: { $meta: 'textScore' } } : { createdAt: -1 });

    return blogs.map(formatBlog);
};

// get all blogs service
export const getAllBlogsService = async () => {
    const blogs = await Blog.find({ status: 'published' })
        .populate({ path: 'author', select: 'fullName username avatar bio' })
        .sort({ createdAt: -1 });

    return blogs.map(formatBlog);
};

// get blog by id service
export const getBlogByIdService = async (blogId: string) => {
    const blog = await Blog.findOne(getBlogSelector(String(blogId)) as any).populate('author', 'fullName username avatar bio');

    if (!blog) {
        throw { message: 'Blog not found', statusCode: 404 };
    }

    return formatBlog(blog);
};

// increment view count service
export const incrementViewCountService = async (blogId: string) => {
    const blog = await Blog.findOneAndUpdate(
        getBlogSelector(String(blogId)) as any,
        { $inc: { views: 1 } },
        { new: true }
    );

    if (!blog) {
        throw { message: 'Blog not found', statusCode: 404 };
    }

    return formatBlog(blog);
}

