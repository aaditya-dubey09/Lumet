import { z } from 'zod';

export const BookmarkSchema = z.object({
    blogId: z.string(),
});

export const FollowSchema = z.object({
    userId: z.string(),
});

export const UnfollowSchema = z.object({
    userId: z.string(),
});
