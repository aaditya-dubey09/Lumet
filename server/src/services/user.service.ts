import User from '../models/user.model.js';
import Follow from '../models/follow.models.js';
import { generateTokens, verifyRefreshToken } from '../utils/token.utility.js';
import { hashPassword, comparePassword } from '../utils/password.utility.js';
type DeviceType = 'web' | 'mobile';

const normalizeEmail = (email?: string) => (email ?? '').trim().toLowerCase();
const normalizeUsername = (username?: string) => (username ?? '').trim().toLowerCase();
const getImageUrl = (value: any) => (typeof value === 'string' ? value : value?.url ?? '');

const buildFollowedByText = (names: string[], othersCount: number) => {
    if (names.length === 0) {
        return othersCount > 0 ? `${othersCount} others follow this user` : '';
    }

    const prefix = names.join(' & ');
    return othersCount > 0 ? `Followed by ${prefix} & ${othersCount} others` : `Followed by ${prefix}`;
};

const buildUserResponse = (user: {
    _id: { toString(): string };
    fullName: string;
    username: string;
    email: string;
    avatar?: any;
    bio?: string;
    isVerified?: boolean;
    isPrivate?: boolean;
    analyticsEnabled?: boolean;
    notificationSettings?: any;
}) => ({
    id: user._id.toString(),
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    avatar: getImageUrl(user.avatar),
    bio: user.bio ?? '',
    isVerified: user.isVerified ?? false,
    isPrivate: user.isPrivate ?? false,
    analyticsEnabled: user.analyticsEnabled ?? true,
    notificationSettings: user.notificationSettings ?? {},
});

export const savePushTokenService = async (userId: string, token: string, platform: 'ios' | 'android' | 'web') => {
    const user = await User.findById(userId);

    if (!user) {
        throw { message: 'User not found', statusCode: 404 };
    }

    const filteredTokens = ((user.pushTokens ?? []) as any[]).filter((entry) => entry.token !== token);
    (user as any).pushTokens = [...filteredTokens, { token, platform, createdAt: new Date() }];
    await user.save();

    return { success: true, message: 'Push token saved successfully' };
};

export const getPublicProfileService = async (username: string, viewerId?: string) => {
    const user = await User.findOne({ username: normalizeUsername(username) });

    if (!user) {
        throw { message: 'User not found', statusCode: 404 };
    }

    const blogs = await User.db.model('Blog').find({ author: user._id, status: 'published' }).sort({ createdAt: -1 }).populate('author', 'fullName username avatar bio');
    const likedBlogs = await User.db.model('Like').find({ user: user._id }).populate({ path: 'blog', populate: { path: 'author', select: 'fullName username avatar bio' } });
    const comments = await User.db.model('Comment').find({ commentedBy: user._id }).sort({ createdAt: -1 }).populate('blog');
    const followers = await Follow.find({ followingId: user._id, status: 'accepted' }).populate('followerId', 'fullName username avatar');
    const followingCount = await Follow.countDocuments({ followerId: user._id, status: 'accepted' });
    const viewerFollowing = viewerId
        ? await Follow.find({ followerId: viewerId, status: 'accepted' }).select('followingId').lean()
        : [];
    const viewerFollowingIds = new Set(viewerFollowing.map((entry: any) => String(entry.followingId)));
    const mutualFollowers = followers.filter((entry: any) => viewerFollowingIds.has(String(entry.followerId?._id ?? entry.followerId)));
    const mutualPreview = mutualFollowers.slice(0, 2).map((entry: any) => entry.followerId?.fullName || entry.followerId?.username || 'Someone');
    const followedByText = buildFollowedByText(mutualPreview, Math.max(0, mutualFollowers.length - mutualPreview.length));

    const isSelf = viewerId ? String(viewerId) === String(user._id) : false;

    if (user.isPrivate && !isSelf) {
        return {
            user: {
                ...buildUserResponse(user),
                isPrivate: true,
            },
            stats: {
                blogsCount: blogs.length,
                likedCount: likedBlogs.length,
                commentsCount: comments.length,
                followersCount: followers.length,
                followingCount,
            },
            followContext: {
                mutualFollowersCount: mutualFollowers.length,
                mutualFollowers: mutualFollowers.slice(0, 2).map((entry: any) => ({
                    id: String(entry.followerId?._id ?? entry.followerId),
                    fullName: entry.followerId?.fullName ?? '',
                    username: entry.followerId?.username ?? '',
                    avatar: getImageUrl(entry.followerId?.avatar),
                })),
                followedByText,
            },
            blogs: [],
            likedBlogs: [],
            comments: [],
            storyAvailable: false,
        };
    }

    return {
        user: buildUserResponse(user),
        stats: {
            blogsCount: blogs.length,
            likedCount: likedBlogs.length,
            commentsCount: comments.length,
            followersCount: followers.length,
            followingCount,
        },
        followContext: {
            mutualFollowersCount: mutualFollowers.length,
            mutualFollowers: mutualFollowers.slice(0, 2).map((entry: any) => ({
                id: String(entry.followerId?._id ?? entry.followerId),
                fullName: entry.followerId?.fullName ?? '',
                username: entry.followerId?.username ?? '',
                avatar: getImageUrl(entry.followerId?.avatar),
            })),
            followedByText,
        },
        blogs: blogs.map((blog: any) => ({
            id: blog._id.toString(),
            title: blog.title,
            slug: blog.slug,
            summary: blog.summary,
            image: getImageUrl(blog.coverImage),
            category: blog.category,
            tags: blog.tags ?? [],
            Published: blog.createdAt,
        })),
        likedBlogs: likedBlogs.map((like: any) => like.blog).filter(Boolean).map((blog: any) => ({
            id: blog._id.toString(),
            title: blog.title,
            slug: blog.slug,
            summary: blog.summary,
            image: getImageUrl(blog.coverImage),
            category: blog.category,
            tags: blog.tags ?? [],
            Published: blog.createdAt,
        })),
        comments: comments.map((comment: any) => ({
            id: comment._id.toString(),
            blog: comment.blog?._id?.toString?.() ?? comment.blog?.toString?.() ?? comment.blog,
            blogTitle: comment.blog?.title ?? '',
            text: comment.text,
            createdAt: comment.createdAt,
        })),
        storyAvailable: false,
    };
};

export const updateProfilePreferencesService = async (userId: string, updates: {
    isPrivate?: boolean;
    analyticsEnabled?: boolean;
    fullName?: string;
    username?: string;
    bio?: string;
    avatar?: { url: string; public_id: string };
    notificationSettings?: Record<string, boolean>;
}) => {
    const user = await User.findById(userId);

    if (!user) {
        throw { message: 'User not found', statusCode: 404 };
    }

    if (typeof updates.isPrivate === 'boolean') {
        user.isPrivate = updates.isPrivate;
    }

    if (typeof updates.analyticsEnabled === 'boolean') {
        user.analyticsEnabled = updates.analyticsEnabled;
    }

    if (typeof updates.fullName === 'string' && updates.fullName.trim()) {
        user.fullName = updates.fullName.trim();
    }

    if (typeof updates.username === 'string' && updates.username.trim()) {
        const nextUsername = normalizeUsername(updates.username);
        const existingUser = await User.findOne({ username: nextUsername, _id: { $ne: userId } });

        if (existingUser) {
            throw { message: 'Username already exists', statusCode: 409 };
        }

        user.username = nextUsername;
    }

    if (typeof updates.bio === 'string') {
        user.bio = updates.bio.trim();
    }

    if (updates.avatar) {
        (user as any).avatar = updates.avatar;
    }

    if (updates.notificationSettings) {
        user.notificationSettings = {
            ...(user.notificationSettings ?? {}),
            ...updates.notificationSettings,
        } as any;
    }

    await user.save();

    return {
        user: buildUserResponse(user),
    };
};

export const deleteAccountService = async (userId: string) => {
    const user = await User.findByIdAndDelete(userId);

    if (!user) {
        throw { message: 'User not found', statusCode: 404 };
    }

    await Promise.all([
        User.db.model('Blog').deleteMany({ author: userId }),
        User.db.model('Like').deleteMany({ user: userId }),
        User.db.model('BookmarkList').deleteMany({ user: userId }),
        User.db.model('Follow').deleteMany({ $or: [{ followerId: userId }, { followingId: userId }] }),
        User.db.model('Comment').deleteMany({ commentedBy: userId }),
        User.db.model('Reply').deleteMany({ repliedBy: userId }),
    ]);

    return { success: true, message: 'Account deleted successfully' };
};

const persistRefreshToken = async (user: any, refreshToken: string, deviceType: DeviceType) => {
    (user as any).refreshTokens = ([...((user.refreshTokens ?? []) as any).filter((entry: { token: string }) => entry.token !== refreshToken), { token: refreshToken, deviceType, createdAt: new Date() }] as any);
    await user.save();
};

const getLoginQuery = (userData: { email?: string; username?: string }) => {
    if (userData.email) {
        return { email: normalizeEmail(userData.email) };
    }

    if (userData.username) {
        return { username: normalizeUsername(userData.username) };
    }

    return {};
};

export const registerUserService = async (userData: any, deviceType: DeviceType = 'web') => {
    const fullName = userData.fullName?.trim();
    const username = normalizeUsername(userData.username);
    const email = normalizeEmail(userData.email);
    const password = userData.password;

    const existingUser = await User.findOne({
        $or: [{ email }, { username }],
    });

    if (existingUser) {
        throw { message: 'User already exists', statusCode: 409 };
    }

    const hashedPassword = await hashPassword(password);
    const user = await User.create({
        fullName,
        username,
        email,
        password: hashedPassword,
    });

    const tokens = generateTokens(user._id.toString(), deviceType);
    await persistRefreshToken(user, tokens.refreshToken, deviceType);

    return { user: buildUserResponse(user), tokens };
};

export const loginUserService = async (userData: any, deviceType: DeviceType = 'web') => {
    const query = getLoginQuery(userData);
    const password = userData.password;

    if (Object.keys(query).length === 0) {
        throw { message: 'Email or username is required', statusCode: 400 };
    }

    const user = await User.findOne(query).select('+password');

    if (!user || !user.password) {
        throw { message: 'Invalid credentials', statusCode: 401 };
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
        throw { message: 'Invalid credentials', statusCode: 401 };
    }

    const tokens = generateTokens(user._id.toString(), deviceType);
    await persistRefreshToken(user, tokens.refreshToken, deviceType);

    return { user: buildUserResponse(user), tokens };
};

export const refreshTokenService = async (refreshToken: string) => {
    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.userId);

    if (!user) {
        throw { message: 'User not found', statusCode: 404 };
    }

    const existingToken = user.refreshTokens?.find((entry: { token: string }) => entry.token === refreshToken);

    if (!existingToken) {
        throw { message: 'Refresh token is invalid', statusCode: 401 };
    }

    (user as any).refreshTokens = ((user.refreshTokens ?? []) as any).filter((entry: { token: string }) => entry.token !== refreshToken) as any;
    const tokens = generateTokens(user._id.toString(), existingToken.deviceType as DeviceType);
    ((user as any).refreshTokens as any).push({ token: tokens.refreshToken, deviceType: existingToken.deviceType as DeviceType, createdAt: new Date() });
    await user.save();

    return { user: buildUserResponse(user), tokens };
};

export const logoutUserService = async (refreshToken: string) => {
    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.userId);

    if (!user) {
        throw { message: 'User not found', statusCode: 404 };
    }

    (user as any).refreshTokens = ((user.refreshTokens ?? []) as any).filter((entry: { token: string }) => entry.token !== refreshToken) as any;
    await user.save();
    return true;
};

export const getCurrentUserService = async (userId: string) => {
    const user = await User.findById(userId);

    if (!user) {
        throw { message: 'User not found', statusCode: 404 };
    }

    return buildUserResponse(user);
};