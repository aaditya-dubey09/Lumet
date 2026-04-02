import ListHeading from "@/components/ListHeading";
import BlogCard from "@/components/BlogCard";
import { Blogs, Trending } from "@/constants/data";
import { icons } from "@/constants/icons";
import images from "@/constants/images";
import "@/globals.css";
import { styled } from "nativewind";
import { useState } from "react";
import { FlatList, Image, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
const SafeAreaView = styled(RNSafeAreaView);

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");

  const [posts, setPosts] = useState([]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <FlatList
        data={Blogs}
        keyExtractor={(item) => item.id || item.id}
        renderItem={({ item }) => (
          <BlogCard type="feed" blogData={item} />
        )}
        ListHeaderComponent={() => (
          <View className="p-5">
            <View className="flex-row justify-between items-center mb-6">
              <View>
                <Text className="text-3xl font-bold text-dark">JivoBit</Text>
                <Text className="text-gray-500">Find your daily spark 🌿</Text>
              </View>
              <Image source={images.avatar} className="w-12 h-12 rounded-full" />
            </View>

            <View className="flex-row items-center bg-background rounded-full px-4 border border-primary/50 shadow-sm/2 mb-8">
              <Image source={icons.search} className="w-5 h-5 mr-2 opacity-40" resizeMode="contain" />
              <TextInput
                className="flex-1 py-3 text-dark"
                placeholder="Search..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <Image source={icons.filter} className="w-5 h-5 opacity-40" resizeMode="contain" />
            </View>

            <ListHeading title="Trendy Cuts" />
            <FlatList
              data={Trending}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <BlogCard type="trending" item={item} />
              )}
            />

            <ListHeading title="New Releases" />
          </View>
        )}
        ListEmptyComponent={() => (
          <Text className="text-center text-gray-400 mt-10">No blogs found</Text>
        )}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}