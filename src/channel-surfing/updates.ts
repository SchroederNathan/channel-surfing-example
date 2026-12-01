import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { Appearance } from 'react-native';

import { BUILD_CHANNEL } from '@/channel-surfing/channel';
import { describeRuntimePolicy } from '@/channel-surfing/describe';

export const runningChannel: string | null = Updates.channel || null;

// The channel embedded in the installed binary's config (falls back to BUILD_CHANNEL).
export const embeddedChannel: string =
  (typeof Constants.expoConfig?.updates?.requestHeaders?.['expo-channel-name'] === 'string' &&
    Constants.expoConfig.updates.requestHeaders['expo-channel-name']) ||
  BUILD_CHANNEL;

export const canRunUpdateActions: boolean = Updates.isEnabled && !__DEV__;

const RELOAD_SCREEN_COLORS = {
  light: '#F2F2F7',
  dark: '#000000',
} as const;

export function unavailableActionsMessage(): string {
  if (!Updates.isEnabled) {
    return 'Channel surfing needs a release build with an update URL and a channel. expo-updates is disabled in Expo Go, web, and unconfigured builds.';
  }
  return 'In a development build the JavaScript comes from the dev server, so expo-updates rejects runtime update calls.';
}

export function configuredRuntimePolicyExplanation(): string {
  const configured = Constants.expoConfig?.runtimeVersion;
  const policy = typeof configured === 'object' && configured ? configured.policy : undefined;
  return describeRuntimePolicy(policy);
}

export async function reloadApp(): Promise<void> {
  const scheme = Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
  await Updates.reloadAsync({
    reloadScreenOptions: {
      backgroundColor: RELOAD_SCREEN_COLORS[scheme],
      spinner: { enabled: true, size: 'large' },
      fade: true,
    },
  });
}
