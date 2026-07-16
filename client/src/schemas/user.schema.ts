import { z } from 'zod';

export const userSchema = z.object({
    id: z.string(),
    fullName: z.string(),
    username: z.string(),
    email: z.email(),
    bio: z.string().optional().default(''),
    image: z.string().optional().default(''),
    isVerified: z.boolean().optional().default(false),
});

export type User = z.infer<typeof userSchema>;