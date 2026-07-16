import { getMessaging } from 'firebase-admin/messaging';
import User from '../models/user.model.js';
import { getFirebaseApp } from '../configs/firebase.config.js';

type NotificationPreferenceKey =
    | 'likes'
    | 'comments'
    | 'reposts'
    | 'mentions'
    | 'follows'
    | 'newPosts'
    | 'newStories';

type SendNotificationInput = {
    userId: string;
    title: string;
    body: string;
    preferenceKey?: NotificationPreferenceKey;
    data?: Record<string, string>;
};

const INVALID_TOKEN_ERROR_CODES = new Set([
    'messaging/invalid-registration-token',
    'messaging/registration-token-not-registered',
]);

const isPreferenceEnabled = (user: any, preferenceKey?: NotificationPreferenceKey) => {
    if (!preferenceKey) return true;

    const settings = user?.notificationSettings ?? {};
    return settings[preferenceKey] !== false;
};

const pruneInvalidTokens = async (userId: string, invalidTokens: string[]) => {
    if (invalidTokens.length === 0) return;

    await User.updateOne(
        { _id: userId },
        {
            $pull: {
                pushTokens: {
                    token: { $in: invalidTokens },
                },
            },
        }
    );
};

export const sendNotificationToUser = async ({
    userId,
    title,
    body,
    preferenceKey,
    data,
}: SendNotificationInput) => {
    const app = getFirebaseApp();
    if (!app) return { success: false, reason: 'firebase_not_configured' };

    const user = await User.findById(userId).select('pushTokens notificationSettings');
    if (!user) return { success: false, reason: 'user_not_found' };

    if (!isPreferenceEnabled(user, preferenceKey)) {
        return { success: false, reason: 'notification_disabled' };
    }

    const tokens = ((user as any).pushTokens ?? []).map((entry: any) => entry.token).filter(Boolean);
    if (tokens.length === 0) return { success: false, reason: 'no_tokens' };

    const response = await getMessaging(app).sendEachForMulticast({
        tokens,
        notification: { title, body },
        data,
    });

    const invalidTokens = response.responses
        .map((result, index) => ({ result, token: tokens[index] }))
        .filter(({ result }) => {
            const code = result.error?.code;
            return code ? INVALID_TOKEN_ERROR_CODES.has(code) : false;
        })
        .map(({ token }) => token);

    await pruneInvalidTokens(userId, invalidTokens);

    return {
        success: response.successCount > 0,
        successCount: response.successCount,
        failureCount: response.failureCount,
    };
};

export const sendNotificationToUsers = async (
    userIds: string[],
    payload: Omit<SendNotificationInput, 'userId'>
) => {
    const uniqueUserIds = Array.from(new Set(userIds.filter(Boolean)));

    await Promise.all(
        uniqueUserIds.map((userId) =>
            sendNotificationToUser({
                userId,
                ...payload,
            })
        )
    );
};
