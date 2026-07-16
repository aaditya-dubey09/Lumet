import React, { useState } from 'react'
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native'
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context'
import { styled } from 'nativewind'
import { router } from 'expo-router'
import { useAuthMutations } from '@/src/hooks/useAuth'
import Ionicons from '@expo/vector-icons/build/Ionicons'

const SafeAreaView = styled(RNSafeAreaView)

const SignIn = () => {
    const { login, isLoggingIn, loginError } = useAuthMutations();
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const handleSubmit = async () => {
        const payload = identifier.includes('@')
            ? { email: identifier.trim().toLowerCase(), password }
            : { username: identifier.trim().toLowerCase(), password };

        await login(payload as any);
        router.replace('/');
    };

    return (
        <SafeAreaView className="flex-1 bg-background">
            <View className="flex-1 justify-center px-6">
                <Text className="text-4xl font-quicksand-bold text-foreground">Welcome back</Text>
                <Text className="mt-2 text-base text-muted-foreground">Sign in to continue where you left off.</Text>

                <View className="mt-10 gap-4">
                    <View>
                        <Text className="mb-2 text-sm font-quicksand-semibold text-foreground/70">Email or username</Text>
                        <TextInput
                            className="rounded-full border border-border bg-card px-4 pl-3 py-4 text-foreground"
                            placeholder="your@email.com"
                            placeholderTextColor="#747474"
                            autoCapitalize="none"
                            value={identifier}
                            onChangeText={setIdentifier}
                        />
                    </View>

                    <View>
                        <Text className="mb-2 text-sm font-quicksand-semibold text-foreground/70">Password</Text>
                        <View className="relative w-full mb-4">

                            <TextInput
                                secureTextEntry={!isPasswordVisible}
                                className="rounded-full border border-border bg-card px-4 pl-3 py-4 text-foreground"
                                placeholderTextColor="#747474"
                                value={password}
                                onChangeText={setPassword}
                                placeholder="••••••••"
                            />

                            <Pressable
                                onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                                className="absolute right-4 top-3 h-6 w-6 justify-center items-center"
                            >
                                <Ionicons
                                    name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
                                    size={20}
                                    color="#747474"
                                />
                            </Pressable>
                        </View>
                    </View>

                    {loginError ? (
                        <Text className="text-sm text-red-600">{String((loginError as Error)?.message ?? 'Unable to sign in')}</Text>
                    ) : null}

                    <Pressable
                        onPress={handleSubmit}
                        disabled={isLoggingIn}
                        className="mt-2 items-center rounded-full bg-primary px-4 py-4"
                    >
                        {isLoggingIn ? <ActivityIndicator color="#fff9e3" /> : <Text className="text-base font-quicksand-semibold text-background">Sign in</Text>}
                    </Pressable>
                </View>

                <Pressable onPress={() => router.push('/(auth)/sign-up')} className="mt-6 items-center">
                    <Text className="text-sm text-foreground/70">No account yet? <Text className="font-quicksand-semibold text-foreground">Create one</Text></Text>
                </Pressable>
            </View>
        </SafeAreaView>
    )
}

export default SignIn