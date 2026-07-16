import images from '@/src/constants/images';
import { interactionService } from '@/services/interaction.service';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import updateLocale from 'dayjs/plugin/updateLocale';
import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, Text, useColorScheme, View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';
import { useRef, useState, useEffect } from 'react';
dayjs.extend(updateLocale)


dayjs.extend(relativeTime);
dayjs.updateLocale('en', {
    relativeTime: {
        future: "in %s",
        past: "%s",
        s: '1s',
        m: "1m",
        mm: "%dm",
        h: "1h",
        hh: "%dh",
        d: "1d",
        dd: "%dd",
        M: "1mo",
        MM: "%dmo",
        y: "1y",
        yy: "%dy"
    }
});

const BlogCard = ({ item, type, blogData, onPress, readingTime }: BlogCardProps) => {
    const [bookmarked, setBookmarked] = React.useState(false);
    const [isFollowing, setIsFollowing] = React.useState(false);
    const [bookmarkLists, setBookmarkLists] = useState<any[]>([]);
    const [bookmarkSheetOpen, setBookmarkSheetOpen] = useState(false);
    const [newListName, setNewListName] = useState('');
    const bookmarkSheetRef = useRef<ActionSheetRef>(null);
    const resolvedBlog = blogData ?? (item as Blogs | undefined);
    const queryClient = useQueryClient();
    const colorScheme = useColorScheme();
    const iconColor = colorScheme === 'dark' ? '#f5f7fb' : '#081126';

    useEffect(() => {
        void interactionService.getBookmarkLists().then((lists) => setBookmarkLists(lists ?? []));
    }, []);

    const bookmarkMutation = useMutation({
        mutationFn: async () => {
            if (!resolvedBlog?.id) return;
            return interactionService.addBookmark(resolvedBlog.id);
        },
        onSuccess: async () => {
            setBookmarked(true);
            await queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
        },
    });

    const bookmarkToListMutation = useMutation({
        mutationFn: (listId: string) => interactionService.addBookmarkToList(listId, resolvedBlog?.id as string),
        onSuccess: async () => {
            setBookmarkSheetOpen(false);
            bookmarkSheetRef.current?.hide();
            await queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
        },
    });

    const followMutation = useMutation({
        mutationFn: async () => {
            if (!resolvedBlog?.authorId) return;
            if (isFollowing) {
                return interactionService.unfollowUser(resolvedBlog.authorId);
            }

            return interactionService.followUser(resolvedBlog.authorId);
        },
        onSuccess: async () => {
            setIsFollowing((current) => !current);
            await queryClient.invalidateQueries({ queryKey: ['following'] });
        },
    });

    const getSearchImageHeight = (id?: string) => {
        if (!id) return 'h-48';
        return parseInt(id, 10) % 2 === 0 ? 'h-56' : 'h-40';
    };
    return (
        <>
            {type === 'trending' && (
                <View className='relative mb-2 flex min-h-44 items-center justify-center pl-2'>
                    <Image source={{ uri: item?.image }} className='mr-2 h-40 w-40 rounded-full ring-3 ring-primary ring-offset-2' />
                </View>)}
            {type === 'feed' && (
                <Pressable onPress={onPress} className="p-2 rounded-lg mb-4">
                    <View className='flex-row items-center justify-between mb-1'>
                        <Pressable
                            className='flex-row items-center'
                            onPress={() => resolvedBlog?.username ? router.push({ pathname: '/profile/[username]', params: { username: resolvedBlog.username } }) : undefined}
                        >
                            <Image source={resolvedBlog?.authorImage ? { uri: resolvedBlog.authorImage } : images.avatar} className='w-8 h-8 rounded-full mr-2' />
                            <View>
                                <Text className='text-lg font-medium font-quicksand-bold text-foreground'>
                                    {blogData?.author ?? blogData?.username}
                                    <Text className='text-sm text-primary font-quicksand'> • {dayjs(blogData?.Published).fromNow()}
                                    </Text>
                                </Text>
                            </View>
                        </Pressable>
                        <Pressable
                            className='border border-border bg-card px-2 py-0.5 rounded-lg'
                            onPress={() => followMutation.mutate()}
                            disabled={!resolvedBlog?.authorId || followMutation.isPending}
                        >
                            <Text className='text-sm truncate font-quicksand-semibold text-foreground'>
                                {isFollowing ? 'Following' : 'Follow'}
                            </Text>
                        </Pressable>
                    </View>
                    <View>
                        <Image source={{ uri: blogData?.image }} className='w-full h-48 rounded-lg mt-2' />
                        <View className='flex-row items-center justify-between'>
                            <Text className='font-bold text-lg mt-2 text-foreground'>{blogData?.title}</Text>
                            <Pressable onPress={() => { setBookmarkSheetOpen(true); bookmarkSheetRef.current?.show(); }} disabled={bookmarkMutation.isPending}>
                                {bookmarked ? (
                                    <Ionicons
                                        name="bookmark"
                                        size={24}
                                        color={iconColor}
                                        className='mt-2'
                                    />
                                ) : (
                                    <Ionicons
                                        name="bookmark-outline"
                                        size={24}
                                        color={iconColor}
                                        className='mt-2'
                                    />
                                )}
                            </Pressable>
                        </View>
                        <View>
                            <Text className='text-sm text-muted-foreground'>{readingTime} mins read</Text>
                        </View>
                        <Text className='text-foreground/80 mt-1 line-clamp-3'>{blogData?.content}</Text>
                    </View>
                </Pressable>
            )}
            {type === 'search' && (
                <View className="rounded-xl mb-3 overflow-hidden bg-card border border-border">
                    <Image source={{ uri: resolvedBlog?.image }} className={`w-full ${getSearchImageHeight(resolvedBlog?.id)}`} />
                    <View className='p-3'>
                        {resolvedBlog?.category ? (
                            <Text className='text-[10px] uppercase tracking-wide text-muted-foreground mb-1'>{resolvedBlog.category}</Text>
                        ) : null}
                        <Text className='font-quicksand-bold text-base text-foreground' numberOfLines={2}>{resolvedBlog?.title}</Text>
                        <Pressable onPress={() => resolvedBlog?.username ? router.push({ pathname: '/profile/[username]', params: { username: resolvedBlog.username } }) : undefined}>
                            <Text className='text-xs text-muted-foreground mt-1' numberOfLines={1}>@{resolvedBlog?.username}</Text>
                        </Pressable>
                    </View>
                </View>
            )}
            <ActionSheet ref={bookmarkSheetRef} gestureEnabled onClose={() => setBookmarkSheetOpen(false)}>
                <View className="rounded-t-[28px] bg-card px-5 pb-8 pt-4">
                    <Text className="text-lg font-quicksand-bold text-foreground">Save to list</Text>
                    <Text className="mt-1 text-sm text-muted-foreground">Pick a bookmark list or create a new one.</Text>
                    <View className="mt-4 gap-3">
                        {bookmarkLists.map((list) => (
                            <Pressable key={list._id} onPress={() => bookmarkToListMutation.mutate(list._id)} className="rounded-2xl border border-border bg-background px-4 py-4">
                                <Text className="font-quicksand-semibold text-foreground">{list.listName}</Text>
                                <Text className="text-xs text-muted-foreground">{list.blogs?.length ?? 0} saved blogs</Text>
                            </Pressable>
                        ))}
                        <Pressable onPress={() => interactionService.createBookmarkList(newListName || `List ${bookmarkLists.length + 1}`).then((list) => setBookmarkLists((current) => [list, ...current]))} className="rounded-2xl border border-border bg-background px-4 py-4">
                            <Text className="text-center font-quicksand-semibold text-foreground">Create new list</Text>
                        </Pressable>
                        <TextInput
                            value={newListName}
                            onChangeText={setNewListName}
                            placeholder="New list name"
                            placeholderTextColor="#747474"
                            className="rounded-2xl border border-border bg-background px-4 py-4 text-foreground"
                        />
                    </View>
                </View>
            </ActionSheet>
        </>
    )
}

export default BlogCard