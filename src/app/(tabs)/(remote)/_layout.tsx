import { Stack } from 'expo-router/stack';

import { useColors } from '@/theme';

export const unstable_settings = {
  anchor: 'remote',
};

export default function RemoteLayout() {
  const colors = useColors();

  return (
    <Stack
      screenOptions={{
        headerTransparent: process.env.EXPO_OS === 'ios',
        headerShadowVisible: false,
        headerLargeTitleShadowVisible: false,
        headerLargeStyle: { backgroundColor: 'transparent' },
        headerTitleStyle: { color: colors.label },
        headerLargeTitleEnabled: true,
        headerBlurEffect: 'none',
        headerBackButtonDisplayMode: 'minimal',
        ...(process.env.EXPO_OS === 'android'
          ? { headerStyle: { backgroundColor: colors.systemBackground as string } }
          : null),
      }}
    >
      <Stack.Screen name="remote" options={{ title: 'Remote' }} />
    </Stack>
  );
}
