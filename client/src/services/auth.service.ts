import * as SecureStore from 'expo-secure-store';
import { axiosInstance } from './axiosInstance';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';
import type { User } from '@/src/schemas/user.schema';

const normalizeUser = (user: any): User => ({
    id: String(user?.id ?? user?._id ?? ''),
    email: user?.email ?? '',
    fullName: user?.fullName ?? user?.name ?? '',
    username: user?.username ?? '',
    image: typeof user?.avatar === 'string' ? user.avatar : user?.avatar?.url ?? user?.image ?? '',
    bio: user?.bio ?? '',
    isVerified: Boolean(user?.isVerified),
});

const normalizeProfile = (profile: any) => ({
    user: normalizeUser(profile?.user),
    stats: profile?.stats ?? { blogsCount: 0, likedCount: 0, commentsCount: 0 },
    followContext: profile?.followContext ?? { mutualFollowersCount: 0, mutualFollowers: [], followedByText: '' },
    blogs: profile?.blogs ?? [],
    likedBlogs: profile?.likedBlogs ?? [],
    comments: profile?.comments ?? [],
    storyAvailable: Boolean(profile?.storyAvailable),
});

export const authService = {
    login: async (credentials: LoginInput) => {
        const { data } = await axiosInstance.post('/auth/login', credentials);
        return {
            ...data,
            user: normalizeUser(data.user),
        };
    },

    register: async (userInfo: RegisterInput) => {
        const { data } = await axiosInstance.post('/auth/register', userInfo);
        return {
            ...data,
            user: normalizeUser(data.user),
        };
    },

    logout: async () => {
        const refreshToken = await SecureStore.getItemAsync('refreshToken');

        if (!refreshToken) {
            return;
        }

        await axiosInstance.post('/auth/logout', { refreshToken });
    },

    getMe: async (token?: string) => {
        const resolvedToken = token ?? await SecureStore.getItemAsync('accessToken');

        if (!resolvedToken) {
            throw new Error('Access token is required');
        }

        const { data } = await axiosInstance.get('/auth/me', {
            headers: { Authorization: `Bearer ${resolvedToken}` }
        });
        return normalizeUser(data.user);
    },

    refreshToken: async (refreshToken?: string) => {
        const resolvedRefreshToken = refreshToken ?? await SecureStore.getItemAsync('refreshToken');

        if (!resolvedRefreshToken) {
            throw new Error('Refresh token is required');
        }

        const { data } = await axiosInstance.post('/auth/refresh-token', { refreshToken: resolvedRefreshToken });
        return {
            tokens: data.tokens,
            user: data.user ? normalizeUser(data.user) : undefined,
        };
    },

    getProfile: async (username: string) => {
        const { data } = await axiosInstance.get(`/auth/profile/${username}`);
        return normalizeProfile(data.profile);
    },

    updatePreferences: async (payload: {
        isPrivate?: boolean;
        analyticsEnabled?: boolean;
        fullName?: string;
        username?: string;
        bio?: string;
        avatar?: { url: string; public_id: string };
        notificationSettings?: Record<string, boolean>;
    }) => {
        const { data } = await axiosInstance.patch('/auth/me/preferences', payload);
        return data.user ? normalizeUser(data.user) : undefined;
    },

    uploadImage: async (file: FormData, accessToken?: string) => {
        const resolvedToken = accessToken ?? await SecureStore.getItemAsync('accessToken');

        const { data } = await axiosInstance.post('/uploads/image', file, {
            headers: {
                Authorization: resolvedToken ? `Bearer ${resolvedToken}` : undefined,
                'Content-Type': 'multipart/form-data',
            },
        });

        return data.image as { secure_url: string; public_id: string };
    },

    savePushToken: async (
        payload: { token: string; platform: 'ios' | 'android' | 'web' },
        accessToken?: string
    ) => {
        const resolvedToken = accessToken ?? await SecureStore.getItemAsync('accessToken');

        if (!resolvedToken) return;

        await axiosInstance.post('/auth/push-token', payload, {
            headers: {
                Authorization: `Bearer ${resolvedToken}`,
            },
        });
    },

    deleteAccount: async () => {
        await axiosInstance.delete('/auth/me');
    }
};
