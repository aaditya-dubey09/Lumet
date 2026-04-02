import '@/globals.css';
import { useFonts } from "expo-font";
import { SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";

SplashScreen.preventAutoHideAsync();

/**
 * Renders the app's root navigation Stack once fonts and authentication have finished loading.
 *
 * When both font assets and Clerk authentication state are ready, the native splash screen is hidden and the navigation Stack is mounted with headers disabled.
 *
 * @returns The root `Stack` element when fonts and auth are ready, `null` otherwise.
 */

export default function RootLayoutContent() {

  const [fontsLoaded] = useFonts({
    'quicksand-light': require('../assets/fonts/Quicksand-Light.ttf'),
    'quicksand-regular': require('../assets/fonts/Quicksand-Regular.ttf'),
    'quicksand-medium': require('../assets/fonts/Quicksand-Medium.ttf'),
    'quicksand-semibold': require('../assets/fonts/Quicksand-SemiBold.ttf'),
    'quicksand-bold': require('../assets/fonts/Quicksand-Bold.ttf'),
  })

  useEffect(() => {
    // Hide splash only when both fonts and auth are loaded
    if (fontsLoaded) {
      SplashScreen.hideAsync()
    }
  }, [fontsLoaded]);

  // Don't render app until both are ready
  if (!fontsLoaded) return null;

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}