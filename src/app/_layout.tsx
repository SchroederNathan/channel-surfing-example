import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useColors, useResolvedColorScheme } from '@/theme';

export default function RootLayout() {
  const scheme = useResolvedColorScheme();
  const colors = useColors();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="surf"
            options={{
              presentation: 'modal',
              title: 'Switching channel',
              headerShadowVisible: false,
              headerTintColor: colors.label as string,
              headerTitleStyle: { color: colors.label },
              ...(process.env.EXPO_OS === 'android'
                ? { headerStyle: { backgroundColor: colors.systemBackground as string } }
                : null),
            }}
          />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
