import React from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useUser } from '@/src/hooks/useUser';

type ProfileScreenProps = {
    username?: string;
};

const ProfileScreen = ({ username }: ProfileScreenProps) => {
    const { data, user, isLoading } = useUser(username);
    const profileData = data as any;
    const profile = username ? profileData?.user : user;
    const stats = username ? profileData?.stats : { blogsCount: 0, likedCount: 0, commentsCount: 0 };
    const followContext = username ? profileData?.followContext : null;
    const blogs = username ? profileData?.blogs ?? [] : [];
    const likedBlogs = username ? profileData?.likedBlogs ?? [] : [];
    const comments = username ? profileData?.comments ?? [] : [];

    if (isLoading && !profile) {
        return (
            <View className="flex-1 items-center justify-center bg-background">
                <ActivityIndicator size="large" color="#081126" />
            </View>
        );
    }

    if (!profile) {
        return (
            <View className="flex-1 items-center justify-center bg-background px-6">
                <Text className="text-primary text-xl">No profile found</Text>
                <Text className="mt-2 text-center text-muted-foreground">
                    The account may be private, missing, or unavailable.
                </Text>
            </View>
        );
    }

    const SectionCard = ({ title, items }: { title: string; items: any[] }) => (
        <View className="mt-6">
            <Text className="mb-3 text-lg font-quicksand-semibold text-foreground">{title}</Text>
            {items.length === 0 ? (
                <Text className="text-sm text-muted-foreground">Nothing here yet.</Text>
            ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {items.map((item) => (
                        <Pressable
                            key={item.id}
                            onPress={() => router.push({ pathname: '/blog', params: { blogId: item.id } })}
                            className="mr-3 w-64 overflow-hidden rounded-3xl border border-border bg-card"
                        >
                            {item.image ? <Image source={{ uri: item.image }} className="h-32 w-full" /> : null}
                            <View className="p-3">
                                <Text className="font-quicksand-bold text-foreground" numberOfLines={2}>
                                    {item.title}
                                </Text>
                                <Text className="mt-1 text-xs text-muted-foreground" numberOfLines={1}>
                                    {item.summary ?? item.category ?? item.content ?? ''}
                                </Text>
                            </View>
                        </Pressable>
                    ))}
                </ScrollView>
            )}
        </View>
    );

    return (
        <ScrollView className="flex-1 bg-background px-5 pt-16" showsVerticalScrollIndicator={false}>
            {!username ? (
                <View className="mb-4 flex-row justify-end gap-3">
                    <Pressable onPress={() => router.push('/profile/edit')} className="h-10 w-10 items-center justify-center rounded-full bg-card border border-border">
                        <Ionicons name="create-outline" size={20} color="#081126" />
                    </Pressable>
                    <Pressable onPress={() => router.push('/settings')} className="h-10 w-10 items-center justify-center rounded-full bg-card border border-border">
                        <Ionicons name="settings-outline" size={20} color="#081126" />
                    </Pressable>
                </View>
            ) : null}
            <View className="items-center">
                {profile.image ? (
                    <Image source={{ uri: profile.image }} className="h-24 w-24 rounded-full" />
                ) : (
                    <View className="h-24 w-24 items-center justify-center rounded-full bg-primary/10">
                        <Text className="text-3xl font-quicksand-bold text-primary">
                            {profile.fullName?.[0]?.toUpperCase() ?? profile.username?.[0]?.toUpperCase()}
                        </Text>
                    </View>
                )}

                <Text className="mt-4 text-2xl font-quicksand-bold text-foreground">{profile.fullName}</Text>
                <Text className="mt-1 text-sm text-muted-foreground">@{profile.username}</Text>
                {followContext?.followedByText ? (
                    <Text className="mt-2 text-center text-sm text-muted-foreground">{followContext.followedByText}</Text>
                ) : null}
                <Text className="mt-4 text-center text-base text-foreground/80">
                    {profile.bio || 'No bio added yet.'}
                </Text>

            </View>

            <View className="mt-8 flex-row justify-between rounded-3xl bg-primary/5 p-4">
                <View className="items-center">
                    <Text className="text-xl font-quicksand-bold text-foreground">{stats.blogsCount ?? 0}</Text>
                    <Text className="text-xs text-muted-foreground">Blogs</Text>
                </View>
                <View className="items-center">
                    <Text className="text-xl font-quicksand-bold text-foreground">{stats.likedCount ?? 0}</Text>
                    <Text className="text-xs text-muted-foreground">Likes</Text>
                </View>
                <View className="items-center">
                    <Text className="text-xl font-quicksand-bold text-foreground">{stats.commentsCount ?? 0}</Text>
                    <Text className="text-xs text-muted-foreground">Comments</Text>
                </View>
            </View>

            {!username ? (
                <Pressable onPress={() => router.push('/profile/edit')} className="mt-4 rounded-full border border-border bg-card px-4 py-3">
                    <Text className="text-center font-quicksand-semibold text-foreground">Edit profile</Text>
                </Pressable>
            ) : null}

            <SectionCard title="Latest blogs" items={blogs} />
            <SectionCard title="Liked blogs" items={likedBlogs} />

            <View className="mt-6 pb-10">
                <Text className="mb-3 text-lg font-quicksand-semibold text-foreground">Recent comments</Text>
                {comments.length === 0 ? (
                    <Text className="text-sm text-muted-foreground">Nothing here yet.</Text>
                ) : (
                    comments.map((comment: any) => (
                        <Pressable
                            key={comment.id}
                            onPress={() => router.push({ pathname: '/blog', params: { blogId: comment.blogId ?? comment.blog } })}
                            className="mb-3 rounded-3xl border border-border bg-card p-4"
                        >
                            <Text className="text-sm font-quicksand-semibold text-foreground">{comment.blogTitle}</Text>
                            <Text className="mt-2 text-sm text-foreground/80">{comment.text}</Text>
                        </Pressable>
                    ))
                )}
            </View>
        </ScrollView>
    );
};

export default ProfileScreen;