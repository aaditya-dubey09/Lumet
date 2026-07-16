import BentoGrid from '@/src/components/BentoGrid';
import BlogCard from '@/src/components/BlogCard';
import UserResultCarousel from '@/src/components/UserSearchCarousel';
import { icons } from '@/src/constants/icons';
import { router } from 'expo-router';
import { styled } from 'nativewind';
import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { useBlogs, useSearchBlogs } from '@/src/hooks/useBlog';

const SafeAreaView = styled(RNSafeAreaView);

const Search = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const { data: allBlogs = [] } = useBlogs();
    const { data: searchedBlogs = [] } = useSearchBlogs(normalizedQuery);

    const visibleBlogs = (normalizedQuery.length > 0 ? searchedBlogs : allBlogs) as Blogs[];

    const handleBlogPress = (blog: any) => {
        router.push({ pathname: "/blog", params: { blogId: blog.id } });
    };

    const userResults = useMemo(() => {
        const uniqueAuthors = new Map<string, { id: string; name: string; username: string; image: string; bio: string }>();

        visibleBlogs.forEach((blog) => {
            const key = blog.username ?? blog.author;
            if (!key) return;

            if (!uniqueAuthors.has(key)) {
                uniqueAuthors.set(key, {
                    id: blog.username ?? blog.author,
                    name: blog.author ?? blog.username,
                    username: blog.username ?? '',
                    image: blog.authorImage ?? blog.image ?? '',
                    bio: blog.authorBio ?? '',
                });
            }
        });

        return Array.from(uniqueAuthors.values());
    }, [visibleBlogs]);

    const groupedByCategory = useMemo(() => visibleBlogs.reduce<Record<string, Blogs[]>>((acc, blog) => {
        const category = blog.category || 'Uncategorized';
        if (!acc[category]) acc[category] = [];
        acc[category].push(blog);
        return acc;
    }, {} as Record<string, Blogs[]>), [visibleBlogs]);

    const categoryEntries = Object.entries(groupedByCategory);
    const isSearching = normalizedQuery.length > 0;

    return (
        <SafeAreaView className="flex-1 bg-background">
            <View className="pt-4 px-2">
                <View className="flex-row items-center bg-card rounded-full px-4 py-2 border border-border shadow-sm/2 mb-4">
                    <Image source={icons.search} className="w-5 h-5 mr-2 opacity-40" resizeMode="contain" />
                    <TextInput
                        className="flex-1 py-3 text-foreground"
                        placeholder="Search..."
                        placeholderTextColor="#747474"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    <Image source={icons.filter} className="w-5 h-5 opacity-40" resizeMode="contain" />
                </View>
            </View>

            {isSearching ? (
                <ScrollView showsVerticalScrollIndicator={false}>
                    {userResults.length > 0 && (
                        <UserResultCarousel data={userResults} />
                    )}

                    <Text className="px-4 py-2 font-bold text-foreground">Related Articles</Text>
                    {categoryEntries.length > 0 ? (
                        <View className="px-4 pb-6">
                            {categoryEntries.map(([category, categoryBlogs]: [string, Blogs[]]) => {
                                const leftColumn = categoryBlogs.filter((_: Blogs, index: number) => index % 2 === 0);
                                const rightColumn = categoryBlogs.filter((_: Blogs, index: number) => index % 2 !== 0);

                                return (
                                    <View key={category} className="mb-6">
                                        <Text className="text-xs uppercase tracking-wide text-muted-foreground mb-2">{category}</Text>
                                        <View className="flex-row gap-3">
                                            <View className="flex-1">
                                                {leftColumn.map((blog: Blogs) => (
                                                    <Pressable key={blog.id} onPress={() => handleBlogPress(blog)}>
                                                        <BlogCard type='search' blogData={blog} />
                                                    </Pressable>
                                                ))}
                                            </View>
                                            <View className="flex-1">
                                                {rightColumn.map((blog: Blogs) => (
                                                    <Pressable key={blog.id} onPress={() => handleBlogPress(blog)}>
                                                        <BlogCard type='search' blogData={blog} />
                                                    </Pressable>
                                                ))}
                                            </View>
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    ) : (
                        <Text className="px-4 py-2 text-muted-foreground">No articles found.</Text>
                    )}
                </ScrollView>
            ) : (
                <ScrollView showsVerticalScrollIndicator={false}>
                    <View className="pb-6">
                        <View className="px-2">
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
                                {allBlogs.slice(0, 6).map((item: any) => (
                                    <View key={item.id} className="mr-3">
                                        <BlogCard type="trending" item={item} />
                                    </View>
                                ))}
                            </ScrollView>
                        </View>
                        <BentoGrid data={allBlogs} />
                    </View>
                </ScrollView>
            )}
        </SafeAreaView>
    );
};

export default Search;