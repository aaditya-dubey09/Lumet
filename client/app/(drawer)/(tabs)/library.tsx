import React from 'react';
import { ActivityIndicator, Image, ScrollView, Text, View } from 'react-native';
import { useBookmarks } from '@/src/hooks/useBlog';

const Library = () => {
    const { data: bookmarks, isLoading } = useBookmarks();

    return (
        <ScrollView className="flex-1 bg-background px-5 pt-16" showsVerticalScrollIndicator={false}>
            <Text className="text-2xl font-quicksand-bold text-foreground">Reading List</Text>

            {isLoading ? (
                <View className="mt-10 items-center justify-center">
                    <ActivityIndicator size="large" color="#081126" />
                </View>
            ) : !Array.isArray(bookmarks) || !bookmarks.length ? (
                <Text className="mt-10 text-center text-muted-foreground">No bookmarked posts yet.</Text>
            ) : (
                <View className="mt-6 gap-4">
                    {bookmarks.map((list: any) => (
                        <View key={list._id} className="gap-3">
                            <Text className="text-lg font-quicksand-bold text-foreground">{list.listName}</Text>
                            {list.blogs?.map((blog: any) => (
                                <View key={blog.id} className="overflow-hidden rounded-3xl border border-border bg-card">
                                    <Image source={{ uri: blog.image }} className="h-40 w-full" />
                                    <View className="p-4">
                                        <Text className="text-lg font-quicksand-bold text-foreground">{blog.title}</Text>
                                        <Text className="mt-1 text-sm text-muted-foreground">@{blog.username}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    ))}
                </View>
            )}
        </ScrollView>
    )
}

export default Library