import { z } from 'zod';

export const CommentTextSchema = z.object({
    text: z.string().trim().min(1).max(1000),
});

export const ReplyTextSchema = z.object({
    text: z.string().trim().min(1).max(1000),
});