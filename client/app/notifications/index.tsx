import { View, Text, Image, TouchableOpacity } from 'react-native'
import React from 'react'
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from 'nativewind';
import { icons } from '@/src/constants/icons';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
const SafeAreaView = styled(RNSafeAreaView);

const notifications = () => {
    return (
        <SafeAreaView className='bg-background flex-1 p-5'>
            <TouchableOpacity onPress={router.back} className='flex-row items-center justify-start'>
                <Image source={icons.back} className='w-6 h-6 mr-2' />
                <Text className='text-2xl font-quicksand-semibold text-foreground'>Notifications</Text>
            </TouchableOpacity>
            <View className='flex-col flex-1 items-center justify-center'>
                <Ionicons name='notifications' size={100} color={'#747474'} />
                <Text className='text-center text-muted-foreground text-lg'>No new notifications.</Text>
            </View>
        </SafeAreaView>
    )
}

export default notifications