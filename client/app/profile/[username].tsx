import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import ProfileScreen from '@/src/components/ProfileScreen';

export default function PublicProfileRoute() {
    const { username } = useLocalSearchParams();
    const normalizedUsername = Array.isArray(username) ? username[0] : username;

    return <ProfileScreen username={normalizedUsername} />;
}