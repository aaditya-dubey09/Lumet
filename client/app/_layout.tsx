import '@/globals.css';
import * as SecureStore from 'expo-secure-store';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack, router, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { fcmService } from '@/services/fcm.service';
import { useAuthStore } from '@/src/store/useAuthStore';
import { StatusBar } from 'expo-status-bar';

SplashScreen.preventAutoHideAsync();

export default function RootLayoutContent() {
  const [authReady, setAuthReady] = useState(false);
  const [queryClient] = useState(() => new QueryClient());

  const segments = useSegments();
  const accessToken = useAuthStore((state) => state.accessToken);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [fontsLoaded] = useFonts({
    'quicksand-light': require('../assets/fonts/Quicksand-Light.ttf'),
    'quicksand-regular': require('../assets/fonts/Quicksand-Regular.ttf'),
    'quicksand-medium': require('../assets/fonts/Quicksand-Medium.ttf'),
    'quicksand-semibold': require('../assets/fonts/Quicksand-SemiBold.ttf'),
    'quicksand-bold': require('../assets/fonts/Quicksand-Bold.ttf'),
  });

  useEffect(() => {
    const bootstrapAuth = async () => {
      try {
        const storedAccessToken = await SecureStore.getItemAsync('accessToken');
        const storedRefreshToken = await SecureStore.getItemAsync('refreshToken');

        if (storedAccessToken) {
          const user = await authService.getMe(storedAccessToken);
          setAuth(user, storedAccessToken);
          return;
        }

        if (storedRefreshToken) {
          const refreshed = await authService.refreshToken(storedRefreshToken);
          await SecureStore.setItemAsync('accessToken', refreshed.tokens.accessToken);
          await SecureStore.setItemAsync('refreshToken', refreshed.tokens.refreshToken);

          const user = refreshed.user ?? await authService.getMe(refreshed.tokens.accessToken);
          setAuth(user, refreshed.tokens.accessToken);
          return;
        }

        clearAuth();
      } catch {
        await SecureStore.deleteItemAsync('accessToken');
        await SecureStore.deleteItemAsync('refreshToken');
        clearAuth();
      } finally {
        setAuthReady(true);
      }
    };

    void bootstrapAuth();
  }, [clearAuth, setAuth]);

  useEffect(() => {
    if (fontsLoaded && authReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, authReady]);

  useEffect(() => {
    if (!fontsLoaded || !authReady) return;

    const group = segments[0];

    if (!accessToken && group !== '(auth)') {
      router.replace('/(auth)/sign-in');
      return;
    }

    if (accessToken && group === '(auth)') {
      router.replace('/');
    }
  }, [accessToken, authReady, fontsLoaded, segments]);

  useEffect(() => {
    if (!accessToken) return;

    void fcmService.syncDeviceToken(accessToken);
    const unsubscribe = fcmService.listenForTokenRefresh(() => accessToken);

    return () => {
      unsubscribe();
    };
  }, [accessToken]);

  if (!fontsLoaded || !authReady) return null;

  return (
    <>
      <StatusBar style="dark" />
      <QueryClientProvider client={queryClient}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack>
      </QueryClientProvider>
    </>
  );
}