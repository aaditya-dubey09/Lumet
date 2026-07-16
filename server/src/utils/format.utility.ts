import Blog from '../models/blogs.model.js';

const getImageUrl = (value: any) => {
    if (!value) return '';

    if (typeof value === 'string') {
        return value;
    }

    return value?.url ?? '';
};

const formatBlog = (blog: any) => ({
    id: blog._id.toString(),
    title: blog.title,
    slug: blog.slug,
    content: blog.content,
    summary: blog.summary,
    image: getImageUrl(blog.coverImage),
    coverImage: getImageUrl(blog.coverImage),
    authorId: blog.author?._id?.toString?.() ?? blog.author?.toString?.() ?? '',
    author: blog.author?.fullName ?? blog.author?.username ?? '',
    username: blog.author?.username ?? '',
    authorImage: getImageUrl(blog.author?.avatar),
    authorBio: blog.author?.bio ?? '',
    category: blog.category,
    tags: blog.tags ?? [],
    status: blog.status,
    Published: blog.createdAt,
    createdAt: blog.createdAt,
    updatedAt: blog.updatedAt,
    views: blog.views ?? 0,
});

const formatComment = (comment: any) => ({
    id: comment._id.toString(),
    blog: comment.blog?.toString?.() ?? comment.blog,
    text: comment.text,
    commentedBy: comment.commentedBy?._id?.toString?.() ?? comment.commentedBy?.toString?.() ?? comment.commentedBy,
    commentedByName: comment.commentedBy?.fullName ?? comment.commentedBy?.username ?? '',
    commentedByUsername: comment.commentedBy?.username ?? '',
    commentedByImage: getImageUrl(comment.commentedBy?.avatar),
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
});

const formatReply = (reply: any) => ({
    id: reply._id.toString(),
    comment: reply.comment?.toString?.() ?? reply.comment,
    text: reply.text,
    repliedBy: reply.repliedBy?._id?.toString?.() ?? reply.repliedBy?.toString?.() ?? reply.repliedBy,
    repliedByName: reply.repliedBy?.fullName ?? reply.repliedBy?.username ?? '',
    repliedByUsername: reply.repliedBy?.username ?? '',
    repliedByImage: getImageUrl(reply.repliedBy?.avatar),
    createdAt: reply.createdAt,
    updatedAt: reply.updatedAt,
});

const slugify = (value: string) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');

const createUniqueSlug = async (title: string, suffix?: string) => {
    const baseSlug = slugify(title);
    const candidate = suffix ? `${baseSlug}-${suffix}` : baseSlug;
    const existing = await Blog.findOne({ slug: candidate });

    if (!existing) {
        return candidate;
    }

    return `${baseSlug}-${Date.now()}`;
};

export { formatBlog, formatComment, formatReply, createUniqueSlug };
