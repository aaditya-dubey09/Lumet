import React, { useState } from 'react'
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native'
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context'
import { styled } from 'nativewind'
import { router } from 'expo-router'
import { useAuthMutations } from '@/src/hooks/useAuth'
import Ionicons from '@expo/vector-icons/build/Ionicons'

const SafeAreaView = styled(RNSafeAreaView)

const SignUp = () => {
    const { register, isRegistering, registerError } = useAuthMutations();
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const handleSubmit = async () => {
        await register({
            fullName,
            username: username.trim().toLowerCase(),
            email: email.trim().toLowerCase(),
            password,
        });
        router.replace('/');
    };

    return (
        <SafeAreaView className="flex-1 bg-background">
            <View className="flex-1 justify-center px-6">
                <Text className="text-4xl font-quicksand-bold text-foreground">Create account</Text>
                <Text className="mt-2 text-base text-muted-foreground">Build your profile and start publishing.</Text>

                <View className="mt-10 gap-4">
                    <View>
                        <Text className="mb-2 text-sm font-quicksand-semibold text-foreground/70">Full name</Text>
                        <TextInput
                            className="rounded-full border border-border bg-card px-4 pl-3 py-4 text-foreground"
                            value={fullName}
                            onChangeText={setFullName}
                            placeholder="John Doe"
                            placeholderTextColor="#747474"
                        />
                    </View>
                    <View>
                        <Text className="mb-2 text-sm font-quicksand-semibold text-foreground/70">Username</Text>
                        <TextInput
                            className="rounded-full border border-border bg-card px-4 pl-3 py-4 text-foreground"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            placeholder="john_doe"
                            placeholderTextColor="#747474" />
                    </View>
                    <View>
                        <Text className="mb-2 text-sm font-quicksand-semibold text-foreground/70">Email</Text>
                        <TextInput
                            className="rounded-full border border-border bg-card px-4 pl-3 py-4 text-foreground"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            placeholder="john.doe@example.com"
                            placeholderTextColor="#747474" />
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

                    {registerError ? (
                        <Text className="text-sm text-red-600">{String((registerError as Error)?.message ?? 'Unable to create account')}</Text>
                    ) : null}

                    <Pressable
                        onPress={handleSubmit}
                        disabled={isRegistering}
                        className="mt-2 items-center rounded-full bg-primary px-4 py-4">
                        {isRegistering ? <ActivityIndicator color="#fff9e3" /> : <Text className="text-base font-quicksand-semibold text-background">Sign up</Text>}
                    </Pressable>
                </View>

                <Pressable
                    onPress={() => router.replace('/(auth)/sign-in')}
                    className="mt-6 items-center">
                    <Text className="text-sm text-foreground/70">Already have an account? <Text className="font-quicksand-semibold text-primary">Sign in</Text></Text>
                </Pressable>
            </View>
        </SafeAreaView>
    )
}

export default SignUp