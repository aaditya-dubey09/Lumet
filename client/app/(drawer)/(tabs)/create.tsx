import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { MarkdownTextInput } from 'react-native-live-markdown';
import { icons } from '@/src/constants/icons';
import { blogService } from '@/services/blog.service';
import { authService } from '@/services/auth.service';
import MarkdownContent from '@/src/components/MarkdownContent';

const create = () => {
    const [title, setTitle] = useState('');
    const [summary, setSummary] = useState('');
    const [category, setCategory] = useState('');
    const [tags, setTags] = useState('');
    const [content, setContent] = useState('');
    const [coverImage, setCoverImage] = useState<{ url: string; public_id: string } | null>(null);
    const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('draft');
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const parsedTags = useMemo(() => tags.split(',').map((tag) => tag.trim()).filter(Boolean), [tags]);

    const pickCoverImage = async (mode: 'camera' | 'library') => {
        const permission = mode === 'camera'
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) return;

        const picker = mode === 'camera'
            ? await ImagePicker.launchCameraAsync({ quality: 0.85, allowsEditing: true, aspect: [16, 9] })
            : await ImagePicker.launchImageLibraryAsync({ quality: 0.85, allowsEditing: true, aspect: [16, 9] });

        if (picker.canceled || !picker.assets[0]) return;

        setIsUploading(true);
        try {
            const asset = picker.assets[0];
            const formData = new FormData();
            formData.append('image', {
                uri: asset.uri,
                name: asset.fileName ?? `cover-${Date.now()}.jpg`,
                type: asset.mimeType ?? 'image/jpeg',
            } as any);

            const image = await authService.uploadImage(formData);
            setCoverImage({ url: image.secure_url, public_id: image.public_id });
        } finally {
            setIsUploading(false);
        }
    };

    const handleCreate = async () => {
        if (!coverImage) return;

        setIsSaving(true);
        try {
            const blog = await blogService.create({
                title,
                summary,
                content,
                category,
                tags: parsedTags,
                coverImage,
                status,
            });

            router.replace({ pathname: '/blog', params: { blogId: blog.id } });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <ScrollView className="flex-1 bg-background px-5 pt-16" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
            <View className="flex-row items-center justify-between">
                <Text className="text-2xl font-quicksand-bold text-foreground">Create Blog</Text>
                <Pressable onPress={() => router.back()} className="h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Image source={icons.back} className="h-4 w-4 rotate-180" />
                </Pressable>
            </View>

            <Pressable onPress={() => void pickCoverImage('library')} className="mt-6 overflow-hidden rounded-3xl border border-border bg-card">
                {coverImage ? (
                    <Image source={{ uri: coverImage.url }} className="h-56 w-full" />
                ) : (
                    <View className="h-56 items-center justify-center bg-primary/5 px-6">
                        <Text className="text-lg font-quicksand-semibold text-foreground">Add cover image</Text>
                        <Text className="mt-2 text-center text-sm text-muted-foreground">Pick a strong hero image for the blog card and detail header.</Text>
                    </View>
                )}
            </Pressable>

            <View className="mt-4 flex-row gap-3">
                <Pressable onPress={() => void pickCoverImage('library')} className="flex-1 rounded-full border border-border bg-card px-4 py-3">
                    <Text className="text-center font-quicksand-semibold text-foreground">Gallery</Text>
                </Pressable>
                <Pressable onPress={() => void pickCoverImage('camera')} className="flex-1 rounded-full border border-border bg-card px-4 py-3">
                    <Text className="text-center font-quicksand-semibold text-foreground">Camera</Text>
                </Pressable>
            </View>

            <View className="mt-6 gap-4 rounded-3xl border border-border bg-card p-4">
                <TextInput value={title} onChangeText={setTitle} placeholder="Title" placeholderTextColor="#747474" className="rounded-2xl border border-border bg-background px-4 py-4 text-foreground" />
                <TextInput value={summary} onChangeText={setSummary} placeholder="Summary" placeholderTextColor="#747474" multiline className="min-h-24 rounded-2xl border border-border bg-background px-4 py-4 text-foreground" />
                <TextInput value={category} onChangeText={setCategory} placeholder="Category" placeholderTextColor="#747474" className="rounded-2xl border border-border bg-background px-4 py-4 text-foreground" />
                <TextInput value={tags} onChangeText={setTags} placeholder="Tags separated by commas" placeholderTextColor="#747474" className="rounded-2xl border border-border bg-background px-4 py-4 text-foreground" />
                <View className="flex-row gap-3">
                    {(['draft', 'published', 'archived'] as const).map((item) => (
                        <Pressable
                            key={item}
                            onPress={() => setStatus(item)}
                            className={`flex-1 rounded-full px-4 py-3 ${status === item ? 'bg-primary' : 'bg-background border border-border'}`}
                        >
                            <Text className={`text-center font-quicksand-semibold ${status === item ? 'text-background' : 'text-foreground'}`}>
                                {item}
                            </Text>
                        </Pressable>
                    ))}
                </View>
            </View>

            <View className="mt-6 rounded-3xl border border-border bg-card p-4">
                <Text className="text-lg font-quicksand-semibold text-foreground">Markdown content</Text>
                <MarkdownTextInput
                    value={content}
                    onChangeText={setContent}
                    placeholder="Write your blog in markdown..."
                    placeholderTextColor="#747474"
                    multiline
                    className="mt-4 min-h-64 rounded-3xl border border-border bg-background px-4 py-4 text-foreground"
                    textAlignVertical="top"
                />
                <Text className="mt-6 text-sm uppercase tracking-wide text-muted-foreground">Preview</Text>
                <View className="mt-3 rounded-3xl border border-border bg-background p-4">
                    <MarkdownContent>{content || 'Your markdown preview will appear here.'}</MarkdownContent>
                </View>
            </View>

            <Pressable
                onPress={() => void handleCreate()}
                disabled={isSaving || isUploading || !title || !content || !coverImage}
                className="mt-6 rounded-full bg-primary px-4 py-4"
            >
                {isSaving || isUploading ? (
                    <ActivityIndicator color="#fff9e3" />
                ) : (
                    <Text className="text-center font-quicksand-semibold text-background">Publish blog</Text>
                )}
            </Pressable>
        </ScrollView>
    )
}

export default create