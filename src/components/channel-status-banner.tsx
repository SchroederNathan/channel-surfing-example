import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { SymbolView } from 'expo-symbols';
import * as Updates from 'expo-updates';
import { Pressable, Text, View } from 'react-native';

import { describeSource } from '@/channel-surfing/describe';
import { runningChannel } from '@/channel-surfing/updates';
import { previewInfo } from '@/preview-info';
import { colors, monoFont, radius, spacing, type, useAdaptiveLayout, useUiColors, variantAccent } from '@/theme';

const glassAvailable = isLiquidGlassAvailable();

export function ChannelStatusBanner({
  compact = false,
  onPress,
}: {
  compact?: boolean;
  onPress?: () => void;
}) {
  const ui = useUiColors();
  const { isCompactHeight } = useAdaptiveLayout();
  const { currentlyRunning } = Updates.useUpdates();

  const pr = previewInfo.kind === 'pr' ? previewInfo : null;
  const variant = pr ? 'pr' : 'production';
  const palette = variantAccent(variant, ui);
  const dense = compact || isCompactHeight;

  const title = pr
    ? `PR #${pr.prNumber} preview`
    : runningChannel
      ? `Running "${runningChannel}"`
      : 'Production';

  const subtitle = pr
    ? `Channel ${runningChannel ?? `pr-${pr.prNumber}`} · Commit ${pr.commitSha?.slice(0, 7) ?? 'unknown'}`
    : onPress
      ? 'Tap to inspect updates or switch channels'
      : `${describeSource(currentlyRunning, Updates.isEnabled, __DEV__)} · Runtime ${currentlyRunning.runtimeVersion ?? 'unknown'}`;

  const inner = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.md,
        paddingVertical: dense ? 12 : 16,
      }}
    >
      <View
        style={{
          width: dense ? 36 : 42,
          height: dense ? 36 : 42,
          borderRadius: radius.md,
          borderCurve: 'continuous',
          backgroundColor: palette.accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {process.env.EXPO_OS === 'ios' ? (
          <SymbolView
            name={pr ? 'arrow.triangle.branch' : 'antenna.radiowaves.left.and.right'}
            tintColor={ui.onAccent}
            size={dense ? 18 : 20}
            weight="semibold"
          />
        ) : (
          <Text style={{ color: ui.onAccent, fontWeight: '700', fontSize: 13 }}>
            {pr ? 'PR' : 'CH'}
          </Text>
        )}
      </View>

      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' }}>
          <Text
            numberOfLines={1}
            style={[dense ? type.headline : type.title3, { color: colors.label }]}
          >
            {title}
          </Text>
          <View
            style={{
              backgroundColor: palette.soft,
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: radius.full,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                letterSpacing: 0.4,
                color: palette.accent,
                fontFamily: monoFont,
              }}
            >
              {pr ? 'PREVIEW' : (runningChannel ?? 'LOCAL').toUpperCase()}
            </Text>
          </View>
        </View>

        <Text
          numberOfLines={2}
          selectable={!onPress}
          style={[type.footnote, { color: colors.secondaryLabel, fontVariant: ['tabular-nums'] }]}
        >
          {subtitle}
        </Text>
      </View>

      {onPress && process.env.EXPO_OS === 'ios' ? (
        <SymbolView name="chevron.right" tintColor={colors.tertiaryLabel as string} size={14} weight="semibold" />
      ) : null}
    </View>
  );

  const surfaceStyle = {
    borderRadius: radius.lg,
    borderCurve: 'continuous' as const,
    overflow: 'hidden' as const,
    borderWidth: glassAvailable ? 0 : 1,
    borderColor: colors.separator,
    backgroundColor: glassAvailable ? undefined : colors.cellBackground,
  };

  const container = glassAvailable ? (
    <GlassView glassEffectStyle="regular" tintColor={palette.soft} isInteractive={Boolean(onPress)} style={surfaceStyle}>
      {inner}
    </GlassView>
  ) : (
    <View style={surfaceStyle}>{inner}</View>
  );

  if (!onPress) return container;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}
    >
      {container}
    </Pressable>
  );
}
