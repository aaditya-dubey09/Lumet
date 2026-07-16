import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';
import { authService } from '../services/auth.service';
import { fcmService } from '../services/fcm.service';
import { useAuthStore } from '../store/useAuthStore';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';

export const useAuthMutations = () => {
    const setAuth = useAuthStore((state) => state.setAuth);
    const clearAuth = useAuthStore((state) => state.clearAuth);
    const queryClient = useQueryClient();

    const loginMutation = useMutation({
        mutationFn: (credentials: LoginInput) => authService.login(credentials),
        onSuccess: async (data) => {
            await SecureStore.setItemAsync('accessToken', data.tokens.accessToken);
            await SecureStore.setItemAsync('refreshToken', data.tokens.refreshToken);
            setAuth(data.user, data.tokens.accessToken);
            await fcmService.syncDeviceToken(data.tokens.accessToken);
        },
    });

    const registerMutation = useMutation({
        mutationFn: (userInfo: RegisterInput) => authService.register(userInfo),
        onSuccess: async (data) => {
            await SecureStore.setItemAsync('accessToken', data.tokens.accessToken);
            await SecureStore.setItemAsync('refreshToken', data.tokens.refreshToken);
            setAuth(data.user, data.tokens.accessToken);
            await fcmService.syncDeviceToken(data.tokens.accessToken);
        },
    });

    const logoutMutation = useMutation({
        mutationFn: authService.logout,
        onSettled: async () => {
            await SecureStore.deleteItemAsync('accessToken');
            await SecureStore.deleteItemAsync('refreshToken');
            clearAuth();
            queryClient.clear(); // Wipe the cache clean on logout
        },
    });

    return {
        login: loginMutation.mutateAsync,
        isLoggingIn: loginMutation.isPending,
        loginError: loginMutation.error,

        register: registerMutation.mutateAsync,
        isRegistering: registerMutation.isPending,
        registerError: registerMutation.error,

        logout: logoutMutation.mutate,
    };
};
