import { ActivityIndicator, Text, View } from 'react-native';

import { describeSurf, isBusy, type SurfState } from '@/channel-surfing/surf';
import { spacing, type, useColors, useUiColors } from '@/theme';

export function SurfStatus({ state }: { state: SurfState }) {
  const colors = useColors();
  const ui = useUiColors();
  const text = describeSurf(state);
  if (text === null) return null;
  const failed = state.phase === 'error' || state.phase === 'no-update' || state.phase === 'emergency-launch';

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      {isBusy(state) ? <ActivityIndicator color={ui.tint} /> : null}
      <Text
        selectable
        style={[
          type.subhead,
          {
            flexShrink: 1,
            color: failed ? colors.destructive : colors.label,
          },
        ]}
      >
        {text}
      </Text>
    </View>
  );
}
