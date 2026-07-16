import { Text, View, Image, TouchableOpacity } from "react-native";

const BentoGrid = ({ data }: { data: Blogs[] }) => {
    const featuredCategoryNames = Array.from(
        new Set(
            data
                .map((blog) => blog.category)
                .filter((category): category is string => Boolean(category))
        )
    );

    const curatedData = featuredCategoryNames.map(catName => {
        const blogsInCategory = data
            .filter(blog => blog.category === catName)
            .slice(0, 5);

        return {
            name: catName,
            blogs: blogsInCategory
        };
    }).filter(group => group.blogs.length > 0);

    return (
        <View className="px-4 py-2">
            {curatedData.map((category) => {
                const displayBlogs = category.blogs.slice(0, 4);
                const extraCount = category.blogs.length > 4 ? category.blogs.length - 3 : 0;
                // Note: If you want the 4th card to BE the "plus" card, 
                // we show 3 clear cards and the 4th one gets the overlay.

                return (
                    <View key={category.name} className="mb-10">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-xl font-bold text-foreground tracking-tight">
                                {category.name}
                            </Text>
                            <TouchableOpacity>
                                <Text className="text-primary font-medium text-sm">See All</Text>
                            </TouchableOpacity>
                        </View>

                        <View className="flex-row flex-wrap justify-between">
                            {displayBlogs.map((blog, index) => {
                                const isFourthCard = index === 3;
                                const showOverlay = isFourthCard && category.blogs.length > 4;

                                return (
                                    <View key={blog.id} className="w-[48%] mb-4 bg-card rounded-3xl overflow-hidden shadow-sm border border-border">
                                        <Image
                                            source={{ uri: blog.image }}
                                            className="w-full h-32"
                                            resizeMode="cover"
                                        />

                                        <View className="p-3">
                                            <Text className="font-bold text-foreground text-sm leading-4" numberOfLines={2}>
                                                {blog.title}
                                            </Text>
                                            <Text className="text-muted-foreground text-[10px] mt-2 uppercase font-semibold">
                                                {category.name}
                                            </Text>
                                        </View>

                                        {showOverlay && (
                                            <View className="absolute inset-0 bg-primary/70 items-center justify-center">
                                                <Text className="text-background font-bold text-2xl">+{extraCount}</Text>
                                                <Text className="text-background/80 text-xs">More</Text>
                                            </View>
                                        )}
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                )
            })}
        </View>
    )
}

export default BentoGrid;