import { z } from 'zod';

export const BlogSchema = z.object({
    id: z.string(),
    title: z.string().min(5).max(150),
    slug: z.string().min(5).max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be URL-friendly (lowercase letters, numbers, and hyphens only)"),
    content: z.string().min(10),
    summary: z.string().max(200),
    coverImage: z.string().optional().default(''),
    author: z.string(),
    status: z.enum(["draft", "published", "archived"]).default("draft"),
    category: z.string().min(1),
    tags: z.array(z.string()).default([]),
    views: z.number().default(0)
});

export const CreateBlogSchema = BlogSchema.omit({ id: true });
export const UpdateBlogSchema = BlogSchema.partial().omit({ id: true });

export const SearchBlogsSchema = z.object({
    query: z.string().min(1).max(100),
    page: z.number().min(1).default(1),
    limit: z.number().min(1).max(100).default(10)
});
