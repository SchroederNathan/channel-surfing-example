import { Stack } from 'expo-router/stack';

import { colors } from '@/theme';

export const unstable_settings = {
  anchor: 'remote',
};

export default function RemoteLayout() {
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
      }}
    >
      <Stack.Screen name="remote" options={{ title: 'Remote' }} />
    </Stack>
  );
}
