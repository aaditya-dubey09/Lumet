import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { styled } from 'nativewind';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuthMutations } from '@/src/hooks/useAuth';
import { useUser } from '@/src/hooks/useUser';
import { authService } from '@/services/auth.service';

const SafeAreaView = styled(RNSafeAreaView);

const Settings = () => {
    const { user } = useUser();
    const { logout } = useAuthMutations();
    const [isPrivate, setIsPrivate] = useState(false);
    const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
    const [notificationSettings, setNotificationSettings] = useState({
        likes: true,
        comments: true,
        reposts: true,
        mentions: true,
        follows: true,
        newPosts: true,
    });

    useEffect(() => {
        const loadPreferences = async () => {
            setIsPrivate(Boolean((user as any)?.isPrivate));
            setAnalyticsEnabled(Boolean((user as any)?.analyticsEnabled ?? true));
            if ((user as any)?.notificationSettings) {
                setNotificationSettings((user as any).notificationSettings);
            }
        };

        void loadPreferences();
    }, [user]);

    const persistPreferences = async (next: {
        isPrivate?: boolean;
        analyticsEnabled?: boolean;
        notificationSettings?: typeof notificationSettings;
    }) => {
        await authService.updatePreferences(next);
    };

    const handleDeleteAccount = () => {
        Alert.alert('Delete account', 'This action permanently removes your account and content.', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    await authService.deleteAccount();
                    logout();
                    router.replace('/(auth)/sign-in');
                },
            },
        ]);
    };

    return (
        <SafeAreaView className="flex-1 bg-background">
            <ScrollView className="flex-1 px-5 pt-16" showsVerticalScrollIndicator={false}>
                <Text className="text-2xl font-quicksand-bold text-foreground">Settings</Text>

                <View className="mt-6 rounded-3xl border border-border bg-card p-4">
                    <View className="flex-row items-center justify-between py-3">
                        <Text className="text-base font-quicksand-medium text-foreground">Private profile</Text>
                        <Switch
                            value={isPrivate}
                            onValueChange={async (value) => {
                                setIsPrivate(value);
                                await persistPreferences({ isPrivate: value });
                            }}
                        />
                    </View>
                    <View className="flex-row items-center justify-between py-3">
                        <Text className="text-base font-quicksand-medium text-foreground">Analytics</Text>
                        <Switch
                            value={analyticsEnabled}
                            onValueChange={async (value) => {
                                setAnalyticsEnabled(value);
                                await persistPreferences({ analyticsEnabled: value });
                            }}
                        />
                    </View>
                </View>

                <View className="mt-6 rounded-3xl border border-border bg-card p-4">
                    <Text className="mb-2 text-sm uppercase tracking-wide text-muted-foreground">Notifications</Text>
                    {(Object.keys(notificationSettings) as (keyof typeof notificationSettings)[]).map((key) => (
                        <View key={key} className="flex-row items-center justify-between py-2">
                            <Text className="text-base capitalize text-foreground">{key}</Text>
                            <Switch
                                value={notificationSettings[key]}
                                onValueChange={async (value) => {
                                    const next = { ...notificationSettings, [key]: value };
                                    setNotificationSettings(next);
                                    await persistPreferences({ notificationSettings: next });
                                }}
                            />
                        </View>
                    ))}
                </View>

                <View className="mt-8 gap-3 pb-10">
                    <TouchableOpacity onPress={() => router.push('/notifications')} className="rounded-full bg-primary px-4 py-4">
                        <Text className="text-center font-quicksand-semibold text-background">Notification center</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleDeleteAccount} className="rounded-full border border-red-300 bg-red-50 px-4 py-4">
                        <Text className="text-center font-quicksand-semibold text-red-600">Delete account</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => logout()} className="rounded-full border border-border bg-card px-4 py-4">
                        <Text className="text-center font-quicksand-semibold text-foreground">Log out</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

export default Settings