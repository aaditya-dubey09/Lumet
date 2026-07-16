import { icons } from '@/src/constants/icons';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { router, useLocalSearchParams } from 'expo-router';
import { styled } from 'nativewind';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Image,
    Pressable,
    TouchableOpacity,
    ScrollView,
    Share,
    Text,
    View,
    useColorScheme,
    TextInput,
    Alert,
} from 'react-native';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/src/store/useAuthStore';
import { useBlog, useComments } from '@/src/hooks/useBlog';
import { commentsService } from '@/services/comments.service';
import { interactionService } from '@/services/interaction.service';
import MarkdownContent from '@/src/components/MarkdownContent';

const SafeAreaView = styled(RNSafeAreaView);

const Blog = () => {
    const { blogId } = useLocalSearchParams();
    const normalizedBlogId = Array.isArray(blogId) ? blogId[0] : blogId;
    const { data: blog, isLoading } = useBlog(normalizedBlogId);
    const { data: comments = [] } = useComments(normalizedBlogId);
    const { user } = useAuthStore();
    const queryClient = useQueryClient();
    const commentSheetRef = useRef<ActionSheetRef>(null);
    const [commentText, setCommentText] = useState('');
    const [editingComment, setEditingComment] = useState<any | null>(null);
    const [likeCount, setLikeCount] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [bookmarkSheetVisible, setBookmarkSheetVisible] = useState(false);
    const [bookmarkLists, setBookmarkLists] = useState<any[]>([]);
    const [newListName, setNewListName] = useState('');
    const isDark = useColorScheme() === 'dark';

    useEffect(() => {
        if (!normalizedBlogId) return;

        void interactionService.getBlogLikes(normalizedBlogId).then((result: { count?: number }) => {
            setLikeCount(result?.count ?? 0);
        });

        void interactionService.getBookmarkLists().then((lists: any[]) => setBookmarkLists(lists ?? []));
    }, [normalizedBlogId]);

    const addCommentMutation = useMutation({
        mutationFn: (text: string) => commentsService.addComment(normalizedBlogId as string, text),
        onSuccess: async () => {
            setCommentText('');
            await queryClient.invalidateQueries({ queryKey: ['comments', normalizedBlogId] });
        },
    });

    const updateCommentMutation = useMutation({
        mutationFn: ({ commentId, text }: { commentId: string; text: string }) => commentsService.updateComment(commentId, text),
        onSuccess: async () => {
            setEditingComment(null);
            setCommentText('');
            await queryClient.invalidateQueries({ queryKey: ['comments', normalizedBlogId] });
        },
    });

    const deleteCommentMutation = useMutation({
        mutationFn: (commentId: string) => commentsService.deleteComment(normalizedBlogId as string, commentId),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['comments', normalizedBlogId] });
        },
    });

    const likeMutation = useMutation({
        mutationFn: () => interactionService.likeBlog(normalizedBlogId as string),
        onSuccess: () => setIsLiked(true),
    });

    const saveBookmarkMutation = useMutation({
        mutationFn: (listId: string) => interactionService.addBookmarkToList(listId, normalizedBlogId as string),
        onSuccess: async () => {
            setBookmarkSheetVisible(false);
            await queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
        },
    });

    const createListMutation = useMutation({
        mutationFn: (listName: string) => interactionService.createBookmarkList(listName),
        onSuccess: async (list) => {
            setBookmarkLists((current) => [list, ...current]);
            await queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
        },
    });

    const totalViews = useMemo(() => Number(blog?.views ?? 0), [blog?.views]);
    const openCommentMenu = (comment: any) => {
        const isAuthor = String(comment.commentedBy) === String(user?.id);
        const options = isAuthor ? ['Edit comment', 'Delete comment', 'Cancel'] : ['Cancel'];

        Alert.alert('Comment options', 'Choose an action', options.map((option) => ({
            text: option,
            style: option === 'Delete comment' ? 'destructive' : option === 'Cancel' ? 'cancel' : 'default',
            onPress: () => {
                if (option === 'Edit comment') {
                    setEditingComment(comment);
                    setCommentText(comment.text);
                    commentSheetRef.current?.show();
                }
                if (option === 'Delete comment') {
                    deleteCommentMutation.mutate(comment.id);
                }
            },
        })));
    };

    const handleShare = async () => {
        if (!blog) return;

        await Share.share({
            title: blog.title,
            message: `${blog.title}\n\n${blog.content}`,
        });
    };

    if (isLoading && !blog) {
        return (
            <SafeAreaView className="flex-1 items-center justify-center bg-background px-6">
                <Text className="text-base font-quicksand-medium text-muted-foreground">
                    Loading blog...
                </Text>
            </SafeAreaView>
        );
    }

    if (!blog) {
        return (
            <SafeAreaView className="flex-1 items-center justify-center bg-background px-6">
                <Text className="text-base font-quicksand-medium text-muted-foreground">
                    Blog not found.
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-background">
            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingTop: 12, paddingBottom: 120 }}
            >
                <View className='relative'>
                    <Image
                        source={{ uri: blog.image }}
                        className="h-64 w-full"
                        resizeMode="cover"
                    />
                    <View className="flex-row items-center justify-between absolute top-4 left-4 right-4">
                        <TouchableOpacity
                            onPress={router.back}
                            className='h-8 w-8 rounded-full bg-primary items-center justify-center'
                        >
                            <Image
                                source={icons.back}
                                className="w-4 h-4"
                                resizeMode="contain"
                                tintColor='#fff9e3'
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={handleShare}
                            className='h-8 w-8 rounded-full bg-primary items-center justify-center'
                        >
                            <Ionicons
                                name="share-outline"
                                size={20}
                                color='#fff9e3'
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                <View className="px-6 rounded-t-2xl -mt-5 bg-primary/20 pt-6">
                    <Text className="font-quicksand-semibold text-[32px] text-foreground">
                        {blog.title}
                    </Text>

                    <View className="mt-3 flex-row flex-wrap items-center gap-4">
                        <View className="flex-row items-center gap-2">
                            <Ionicons name="calendar-outline" size={16} color={isDark ? '#f5f7fb' : '#081126'} />
                            <Text className="font-quicksand-medium text-[14px] text-muted-foreground">
                                {dayjs(blog.Published).format('MMMM D, YYYY')}
                            </Text>
                        </View>

                        <Pressable
                            className="flex-row items-center gap-2"
                            onPress={() => router.push({ pathname: '/profile/[username]', params: { username: blog.username } })}
                        >
                            <Ionicons name="person-outline" size={16} color={isDark ? '#f5f7fb' : '#081126'} />
                            <Text className="font-quicksand-medium text-[14px] text-muted-foreground">
                                {blog.author}
                            </Text>
                        </Pressable>
                    </View>

                    <View className="mt-4 flex-row items-center justify-between rounded-2xl bg-background/60 px-4 py-3">
                        <View className="flex-row items-center gap-3">
                            <Ionicons name="eye-outline" size={18} color={isDark ? '#f5f7fb' : '#081126'} />
                            <Text className="text-sm font-quicksand-semibold text-foreground">{totalViews} views</Text>
                        </View>
                        <Pressable className="flex-row items-center gap-2" onPress={() => likeMutation.mutate()} disabled={isLiked || likeMutation.isPending}>
                            <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={18} color={isDark ? '#f5f7fb' : '#081126'} />
                            <Text className="text-sm font-quicksand-semibold text-foreground">{likeCount} likes</Text>
                        </Pressable>
                        <Pressable className="flex-row items-center gap-2" onPress={() => setBookmarkSheetVisible(true)}>
                            <Ionicons name="bookmark-outline" size={18} color={isDark ? '#f5f7fb' : '#081126'} />
                            <Text className="text-sm font-quicksand-semibold text-foreground">Save</Text>
                        </Pressable>
                    </View>

                    <View className="mt-7 rounded-3xl border border-border bg-card p-4">
                        <MarkdownContent>{blog.content}</MarkdownContent>
                    </View>

                    <View className="mt-10">
                        <View className="mb-3 flex-row items-center justify-between">
                            <Text className="text-lg font-quicksand-semibold text-foreground">Comments</Text>
                            <Pressable onPress={() => {
                                setEditingComment(null);
                                setCommentText('');
                                commentSheetRef.current?.show();
                            }}>
                                <Text className="font-quicksand-semibold text-primary">Add comment</Text>
                            </Pressable>
                        </View>
                        {comments.length === 0 ? (
                            <Text className="mt-2 text-sm text-muted-foreground">No comments yet.</Text>
                        ) : (
                            <View className="mt-4 gap-3">
                                {comments.map((comment: any) => (
                                    <View key={comment.id} className="rounded-3xl border border-border bg-card p-4">
                                        <View className="flex-row items-center gap-3">
                                            <Pressable onPress={() => router.push({ pathname: '/profile/[username]', params: { username: comment.commentedByUsername } })}>
                                                <View className="h-10 w-10 overflow-hidden rounded-full bg-primary/10">
                                                    {comment.commentedByImage ? (
                                                        <Image source={{ uri: comment.commentedByImage }} className="h-10 w-10 rounded-full" />
                                                    ) : null}
                                                </View>
                                            </Pressable>
                                            <View className="flex-1">
                                                <Text className="font-quicksand-semibold text-foreground">
                                                    {comment.commentedByName || comment.commentedByUsername || 'Anonymous'}
                                                </Text>
                                                <Text className="text-xs text-muted-foreground">Tap to view profile</Text>
                                            </View>
                                            <Pressable onPress={() => openCommentMenu(comment)} className="h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                                                <Ionicons name="ellipsis-horizontal" size={16} color={isDark ? '#f5f7fb' : '#081126'} />
                                            </Pressable>
                                        </View>
                                        <Text className="mt-3 text-sm text-foreground/80">{comment.text}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>

            <ActionSheet ref={commentSheetRef} gestureEnabled defaultOverlayOpacity={0.45}>
                <View className="rounded-t-[28px] bg-card px-5 pb-8 pt-4">
                    <Text className="text-lg font-quicksand-bold text-foreground">{editingComment ? 'Edit comment' : 'Write a comment'}</Text>
                    <TextInput
                        value={commentText}
                        onChangeText={setCommentText}
                        multiline
                        placeholder="Share your thoughts..."
                        placeholderTextColor="#747474"
                        className="mt-4 min-h-32 rounded-3xl border border-border bg-background px-4 py-4 text-foreground"
                        textAlignVertical="top"
                    />
                    <Pressable
                        onPress={() => {
                            if (editingComment) {
                                updateCommentMutation.mutate({ commentId: editingComment.id, text: commentText });
                            } else {
                                addCommentMutation.mutate(commentText);
                            }
                        }}
                        className="mt-4 rounded-full bg-primary px-4 py-4"
                    >
                        <Text className="text-center font-quicksand-semibold text-background">{editingComment ? 'Save comment' : 'Post comment'}</Text>
                    </Pressable>
                </View>
            </ActionSheet>

            <View className="absolute bottom-5 left-5 right-5 flex-row items-center justify-between bg-background">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="h-12 min-w-[120px] flex-row items-center justify-center gap-2 rounded-full border border-border bg-card px-6"
                >
                    <Ionicons name="arrow-back" size={16} color={isDark ? '#f5f7fb' : '#081126'} />
                    <Text className="font-quicksand-semibold text-[16px] text-foreground">Close</Text>
                </TouchableOpacity>
            </View>

            {bookmarkSheetVisible ? (
                <View className="absolute inset-0 bg-black/40 px-4 justify-end">
                    <View className="rounded-t-[28px] bg-card px-5 pb-8 pt-4">
                        <Text className="text-lg font-quicksand-bold text-foreground">Save to list</Text>
                        <Text className="mt-1 text-sm text-muted-foreground">Create a new list or pick an existing one.</Text>
                        <ScrollView className="mt-4 max-h-64" showsVerticalScrollIndicator={false}>
                            {bookmarkLists.map((list) => (
                                <Pressable key={list._id} onPress={() => saveBookmarkMutation.mutate(list._id)} className="mb-3 rounded-2xl border border-border bg-background px-4 py-4">
                                    <Text className="font-quicksand-semibold text-foreground">{list.listName}</Text>
                                    <Text className="text-xs text-muted-foreground">{list.blogs?.length ?? 0} saved blogs</Text>
                                </Pressable>
                            ))}
                        </ScrollView>
                        <TextInput
                            value={newListName}
                            onChangeText={setNewListName}
                            placeholder="New list name"
                            placeholderTextColor="#747474"
                            className="mt-3 rounded-2xl border border-border bg-background px-4 py-4 text-foreground"
                        />
                        <Pressable
                            onPress={async () => {
                                const list = await createListMutation.mutateAsync(newListName || `List ${bookmarkLists.length + 1}`);
                                setBookmarkLists((current) => [list, ...current]);
                                setNewListName('');
                            }}
                            className="mt-3 rounded-full border border-border bg-background px-4 py-4"
                        >
                            <Text className="text-center font-quicksand-semibold text-foreground">Create new list</Text>
                        </Pressable>
                        <Pressable onPress={() => setBookmarkSheetVisible(false)} className="mt-3 rounded-full bg-primary px-4 py-4">
                            <Text className="text-center font-quicksand-semibold text-background">Close</Text>
                        </Pressable>
                    </View>
                </View>
            ) : null}
        </SafeAreaView>
    );
};

export default Blog;