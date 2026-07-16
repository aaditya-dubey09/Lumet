import BlogCard from "@/src/components/BlogCard";
import { icons } from "@/src/constants/icons";
import "@/globals.css";
import { useBlogs } from "@/src/hooks/useBlog";
import { router, useNavigation } from "expo-router";
import { styled } from "nativewind";
import { useMemo, useState } from "react";
import { FlatList, Image, Pressable, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
const SafeAreaView = styled(RNSafeAreaView);

export default function App() {
  const { data: blogs = [], isLoading } = useBlogs();
  const navigation = useNavigation();
  const [activeCategory, setActiveCategory] = useState('All');

  const handleBlogPress = (blog: any) => {
    router.push({ pathname: "/blog", params: { blogId: blog.id } });
  }

  const topBlogs = useMemo(() => blogs.slice(0, 6), [blogs]);
  const categoriesFromBlogs = useMemo(() => {
    const uniqueCategories = new Set<string>();
    blogs.forEach((blog: any) => {
      if (blog.category) uniqueCategories.add(blog.category);
    });
    return ['All', ...Array.from(uniqueCategories)];
  }, [blogs]);
  const filteredBlogs = useMemo(() => {
    if (activeCategory === 'All') return blogs;
    return blogs.filter((blog: any) => blog.category === activeCategory);
  }, [activeCategory, blogs]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="pt-4 px-4">
        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text className="text-3xl font-bold text-foreground">Lumet</Text>
            <Text className="text-muted-foreground">Find your daily spark 🌿</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/notifications')}>
            <Image source={icons.notification} className="w-6 h-6 rounded-full" />
          </TouchableOpacity>
        </View>
      </View>
      <FlatList
        data={filteredBlogs}
        keyExtractor={(item: any) => item.id}
        refreshing={isLoading}
        renderItem={({ item }) => {
          const readingTime = Math.ceil(item.content.split(' ').length / 200);
          return (
            <BlogCard
              type="feed"
              blogData={item}
              readingTime={readingTime}
              onPress={() => handleBlogPress(item)}
            />)
        }}
        ListHeaderComponent={() => (
          <View className="py-1 px-2">
            <FlatList
              data={topBlogs}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <BlogCard type="trending" item={item} />
              )}
            />

            <View className="flex-row py-4 px-2 items-center">
              <FlatList
                data={categoriesFromBlogs}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <Pressable onPress={() => setActiveCategory(item)} className={`mr-2 rounded-lg px-3 py-1 ${activeCategory === item ? 'bg-primary' : 'bg-primary/10'}`}>
                    <Text className={`${activeCategory === item ? 'text-background' : 'text-primary'}`}>{item}</Text>
                  </Pressable>
                )}
              />
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <Text className="text-center text-muted-foreground mt-10">No blogs found</Text>
        )}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}