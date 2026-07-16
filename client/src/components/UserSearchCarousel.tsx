import { FlatList, Image, Text, TouchableOpacity, View } from "react-native";

const UserResultCarousel = ({ data }: { data: any[] }) => (
    <View className="py-4">
        <Text className="px-4 mb-2 font-bold text-muted-foreground uppercase text-xs">People</Text>
        <FlatList
            horizontal
            data={data}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            renderItem={({ item }) => (
                <TouchableOpacity className="items-center mr-6">
                    <View className="p-1 border-2 border-primary rounded-full">
                        <Image source={{ uri: item.image }} className="w-16 h-16 rounded-full" />
                    </View>
                    <Text className="text-foreground mt-2 text-sm font-medium">{item.name}</Text>
                </TouchableOpacity>
            )}
        />
    </View>
);

export default UserResultCarousel;