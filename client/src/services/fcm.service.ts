import messaging, { AuthorizationStatus } from '@react-native-firebase/messaging';
import * as SecureStore from 'expo-secure-store';
import { PermissionsAndroid, Platform } from 'react-native';
import { authService } from './auth.service';

const DEVICE_FCM_TOKEN_KEY = 'device-fcm-token';

const isNativeDevice = Platform.OS === 'ios' || Platform.OS === 'android';

const getPlatform = (): 'ios' | 'android' | 'web' => {
    if (Platform.OS === 'ios') return 'ios';
    if (Platform.OS === 'android') return 'android';
    return 'web';
};

const requestNotificationPermission = async () => {
    if (Platform.OS === 'ios') {
        const status = await messaging().requestPermission();

        return (
            status === AuthorizationStatus.AUTHORIZED ||
            status === AuthorizationStatus.PROVISIONAL
        );
    }

    if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
        const status = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );

        return status === PermissionsAndroid.RESULTS.GRANTED;
    }

    return true;
};

export const fcmService = {
    syncDeviceToken: async (accessToken?: string) => {
        if (!isNativeDevice) return;

        const hasPermission = await requestNotificationPermission();
        if (!hasPermission) return;

        await messaging().registerDeviceForRemoteMessages();
        const token = await messaging().getToken();

        if (!token) return;

        const existingToken = await SecureStore.getItemAsync(DEVICE_FCM_TOKEN_KEY);
        if (existingToken === token) return;

        await authService.savePushToken({ token, platform: getPlatform() }, accessToken);
        await SecureStore.setItemAsync(DEVICE_FCM_TOKEN_KEY, token);
    },

    listenForTokenRefresh: (getAccessToken: () => string | null | undefined) => {
        if (!isNativeDevice) {
            return () => undefined;
        }

        return messaging().onTokenRefresh(async (token) => {
            const accessToken = getAccessToken();
            if (!accessToken || !token) return;

            await authService.savePushToken({ token, platform: getPlatform() }, accessToken);
            await SecureStore.setItemAsync(DEVICE_FCM_TOKEN_KEY, token);
        });
    },
};
