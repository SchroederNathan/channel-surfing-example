import { NativeTabs } from 'expo-router/native-tabs';

import { previewInfo } from '@/preview-info';
import { useUiColors, variantAccent } from '@/theme';

export const unstable_settings = {
  anchor: '(channels)',
};

export default function TabLayout() {
  const ui = useUiColors();
  const accent = variantAccent(previewInfo.kind === 'pr' ? 'pr' : 'production', ui);

  return (
    <NativeTabs minimizeBehavior="onScrollDown" tintColor={accent.accent}>
      <NativeTabs.Trigger name="(channels)">
        <NativeTabs.Trigger.Icon sf="antenna.radiowaves.left.and.right" md="cell_tower" />
        <NativeTabs.Trigger.Label>Channels</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(remote)">
        <NativeTabs.Trigger.Icon sf={{ default: 'tv', selected: 'tv.fill' }} md="tv" />
        <NativeTabs.Trigger.Label>Remote</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
