import { z } from 'zod';

export const registerSchema = z.object({
    fullName: z.string().min(2, "Name must be at least 2 characters"),
    username: z.string().min(3).max(20).toLowerCase().regex(/^[a-zA-Z0-9_]+$/, "No special characters allowed"),
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters")
});

export const loginSchema = z.object({
    email: z.email("Invalid email address").optional(),
    username: z.string().min(3).max(20).toLowerCase().regex(/^[a-zA-Z0-9_]+$/, "No special characters allowed").optional(),
    password: z.string().min(6, "Password must be at least 6 characters")
}).refine(data => data.email || data.username, {
    message: "Either email or username is required"
});

export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(1, "Refresh token is required")
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
