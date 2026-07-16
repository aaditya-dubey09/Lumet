import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { styled } from 'nativewind';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '@/src/hooks/useUser';
import { useAuthStore } from '@/src/store/useAuthStore';
import { authService } from '@/services/auth.service';

const SafeAreaView = styled(RNSafeAreaView);

const EditProfile = () => {
    const { user, isLoading } = useUser();
    const storedUser = useAuthStore((state) => state.user);
    const setAuth = useAuthStore((state) => state.setAuth);
    const sheetRef = useRef<ActionSheetRef>(null);

    const initialUser = user ?? storedUser;
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [bio, setBio] = useState('');
    const [avatar, setAvatar] = useState<{ url: string; public_id: string } | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (!initialUser) return;

        setFullName(initialUser.fullName ?? '');
        setUsername(initialUser.username ?? '');
        setBio(initialUser.bio ?? '');
        setAvatar(initialUser.image ? { url: initialUser.image, public_id: '' } : null);
    }, [initialUser]);

    const previewImage = useMemo(() => avatar?.url || initialUser?.image || '', [avatar, initialUser]);

    const uploadPickedImage = async (result: ImagePicker.ImagePickerAsset) => {
        if (!result.uri) return;

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append('image', {
                uri: result.uri,
                name: result.fileName ?? `avatar-${Date.now()}.jpg`,
                type: result.mimeType ?? 'image/jpeg',
            } as any);

            const image = await authService.uploadImage(formData);
            setAvatar({ url: image.secure_url, public_id: image.public_id });
        } finally {
            setIsUploading(false);
        }
    };

    const openPicker = async (mode: 'camera' | 'library') => {
        const permission = mode === 'camera'
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) return;

        const picker = mode === 'camera'
            ? await ImagePicker.launchCameraAsync({ quality: 0.85, allowsEditing: true, aspect: [1, 1] })
            : await ImagePicker.launchImageLibraryAsync({ quality: 0.85, allowsEditing: true, aspect: [1, 1] });

        if (!picker.canceled && picker.assets[0]) {
            await uploadPickedImage(picker.assets[0]);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const updated = await authService.updatePreferences({
                fullName,
                username: username.trim().toLowerCase(),
                bio,
                avatar: avatar ?? undefined,
            });
            const currentUser = useAuthStore.getState().user;
            const currentToken = useAuthStore.getState().accessToken ?? '';

            if (updated && currentUser) {
                setAuth({ ...currentUser, ...updated } as any, currentToken);
            }
            router.back();
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading && !initialUser) {
        return (
            <SafeAreaView className="flex-1 items-center justify-center bg-background">
                <ActivityIndicator />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-background">
            <ScrollView contentContainerStyle={{ paddingBottom: 120 }} className="flex-1 px-5 pt-16" showsVerticalScrollIndicator={false}>
                <View className="flex-row items-center justify-between">
                    <Text className="text-2xl font-quicksand-bold text-foreground">Edit profile</Text>
                    <Pressable onPress={() => router.back()} className="h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <Ionicons name="close" size={20} color="#081126" />
                    </Pressable>
                </View>

                <View className="mt-8 items-center">
                    <Pressable onPress={() => sheetRef.current?.show()} className="relative">
                        {previewImage ? (
                            <Image source={{ uri: previewImage }} className="h-28 w-28 rounded-full" />
                        ) : (
                            <View className="h-28 w-28 items-center justify-center rounded-full bg-primary/10">
                                <Text className="text-4xl font-quicksand-bold text-primary">
                                    {fullName?.[0]?.toUpperCase() ?? username?.[0]?.toUpperCase() ?? 'U'}
                                </Text>
                            </View>
                        )}
                        <View className="absolute bottom-0 right-0 h-10 w-10 items-center justify-center rounded-full bg-primary">
                            <Ionicons name="camera" size={18} color="#fff9e3" />
                        </View>
                    </Pressable>
                    <Text className="mt-3 text-sm text-muted-foreground">Tap to change avatar</Text>
                </View>

                <View className="mt-8 gap-4 rounded-3xl border border-border bg-card p-4">
                    <View>
                        <Text className="mb-2 text-sm font-quicksand-semibold text-foreground/70">Full name</Text>
                        <TextInput value={fullName} onChangeText={setFullName} className="rounded-full border border-border bg-background px-4 py-4 text-foreground" />
                    </View>
                    <View>
                        <Text className="mb-2 text-sm font-quicksand-semibold text-foreground/70">Username</Text>
                        <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" className="rounded-full border border-border bg-background px-4 py-4 text-foreground" />
                    </View>
                    <View>
                        <Text className="mb-2 text-sm font-quicksand-semibold text-foreground/70">Bio</Text>
                        <TextInput value={bio} onChangeText={setBio} multiline className="min-h-28 rounded-3xl border border-border bg-background px-4 py-4 text-foreground" />
                    </View>
                </View>

                <Pressable onPress={handleSave} disabled={isSaving || isUploading} className="mt-6 rounded-full bg-primary px-4 py-4">
                    {isSaving || isUploading ? (
                        <ActivityIndicator color="#fff9e3" />
                    ) : (
                        <Text className="text-center font-quicksand-semibold text-background">Save changes</Text>
                    )}
                </Pressable>
            </ScrollView>

            <ActionSheet ref={sheetRef} gestureEnabled defaultOverlayOpacity={0.4} containerStyle={{ backgroundColor: 'transparent' }}>
                <View className="rounded-t-[28px] bg-card px-5 pb-8 pt-4">
                    <Text className="text-lg font-quicksand-bold text-foreground">Change avatar</Text>
                    <Text className="mt-1 text-sm text-muted-foreground">Choose where to get the new image from.</Text>

                    <View className="mt-5 gap-3">
                        <Pressable onPress={() => { sheetRef.current?.hide(); void openPicker('library'); }} className="flex-row items-center gap-3 rounded-2xl border border-border bg-background px-4 py-4">
                            <Ionicons name="images-outline" size={20} color="#081126" />
                            <Text className="font-quicksand-semibold text-foreground">Choose from gallery</Text>
                        </Pressable>
                        <Pressable onPress={() => { sheetRef.current?.hide(); void openPicker('camera'); }} className="flex-row items-center gap-3 rounded-2xl border border-border bg-background px-4 py-4">
                            <Ionicons name="camera-outline" size={20} color="#081126" />
                            <Text className="font-quicksand-semibold text-foreground">Take a photo</Text>
                        </Pressable>
                        <Pressable onPress={() => { sheetRef.current?.hide(); setAvatar(null); }} className="flex-row items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-4">
                            <Ionicons name="trash-outline" size={20} color="#dc2626" />
                            <Text className="font-quicksand-semibold text-red-600">Remove avatar</Text>
                        </Pressable>
                    </View>
                </View>
            </ActionSheet>
        </SafeAreaView>
    );
};

export default EditProfile;