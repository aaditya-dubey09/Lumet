import { View, Text, Image } from 'react-native'
import React from 'react'

const BlogCard = ({ item, type, blogData }: BlogCardProps) => {
    return (
        <>
            {type === 'trending' ? (
                <View className='trending'>
                    <Image source={{ uri: item?.image }} className='trending-img' />
                    <Text className='trending-title'>{item?.title}</Text>
                </View>
            ) : (
                <View className="blog-item">
                    <Image source={{ uri: blogData?.image }} className="blog-img" />
                    <View className='blog-item-content'>
                        <Text>{blogData?.title}</Text>
                        <Text className='date-published'>{blogData?.Published}</Text>
                        <Text className="item-content">{blogData?.content}</Text>
                    </View>
                </View>
            )}
        </>
    )
}

export default BlogCard