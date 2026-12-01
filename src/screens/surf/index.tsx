import { Button, Column, Host, Icon, Row, Spacer, Text as UIText } from '@expo/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useUpdates } from 'expo-updates';
import { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { INITIAL_LAUNCH_PARAM, parseChannelName } from '@/channel-surfing/channel';
import { isBusy, useChannelSurf } from '@/channel-surfing/surf';
import { SurfStatus } from '@/channel-surfing/surf-status';
import {
  filledButtonModifiers,
  fullRowWidthModifiers,
  fullRowWidthStyle,
} from '@/components/row-hit-modifiers';
import { AppIcons } from '@/constants/icons';
import {
  monoFont,
  radius,
  spacing,
  type,
  useAdaptiveLayout,
  useColors,
  useResolvedColorScheme,
  useUiColors,
} from '@/theme';

export function SurfScreen() {
  const scheme = useResolvedColorScheme();
  const colors = useColors();
  const ui = useUiColors();
  const { insets } = useAdaptiveLayout();
  const params = useLocalSearchParams<{ channel?: string; [INITIAL_LAUNCH_PARAM]?: string }>();
  const channel = parseChannelName(params.channel);
  const { state, surfDeepLink } = useChannelSurf();
  const { restartCount } = useUpdates();

  // The launch link comes back on every reload. Only the first JS run since cold start may act on it.
  const replayed = params[INITIAL_LAUNCH_PARAM] !== undefined && restartCount > 0;

  useEffect(() => {
    if (replayed) router.replace('/');
    else if (channel) surfDeepLink(channel);
  }, [replayed, channel, surfDeepLink]);

  useEffect(() => {
    if (state.phase === 'up-to-date') router.replace('/');
  }, [state.phase]);

  const stuck =
    channel === null ||
    state.phase === 'error' ||
    state.phase === 'no-update' ||
    state.phase === 'emergency-launch';

  const canRetry = channel !== null && (state.phase === 'error' || state.phase === 'no-update');

  // Keep the displayed channel aligned with the active surf state if a second deep link arrives mid-flight.
  const displayedChannel = channel === null ? null : state.phase === 'idle' ? channel : state.channel;

  const symbolName = stuck
    ? 'exclamationmark.triangle.fill'
    : isBusy(state)
      ? 'arrow.triangle.2.circlepath'
      : 'checkmark.circle.fill';

  const androidIcon = stuck
    ? AppIcons.warning
    : isBusy(state)
      ? AppIcons.channel
      : AppIcons.active;

  const symbolTint = stuck ? ui.destructive : ui.tint;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.groupedBackground }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingLeft: spacing.lg + insets.left,
        paddingRight: spacing.lg + insets.right,
        paddingTop: spacing.lg,
        paddingBottom: spacing.lg + (process.env.EXPO_OS === 'ios' ? 0 : insets.bottom),
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 460,
          borderRadius: radius.xl,
          borderCurve: 'continuous',
          backgroundColor: colors.cellBackground,
          padding: spacing.lg,
          gap: spacing.md,
        }}
      >
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: radius.md,
            borderCurve: 'continuous',
            backgroundColor: colors.secondaryBackground,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {process.env.EXPO_OS === 'ios' ? (
            <SymbolView name={symbolName} tintColor={symbolTint} size={24} weight="semibold" />
          ) : (
            <Host matchContents colorScheme={scheme} seedColor={ui.tint}>
              <Icon name={androidIcon} size={24} color={symbolTint} />
            </Host>
          )}
        </View>

        {displayedChannel === null ? (
          <View style={{ gap: spacing.sm }}>
            <Text style={[type.title, { color: colors.label }]}>Invalid channel</Text>
            <Text selectable style={[type.body, { color: colors.destructive }]}>
              {`"${params.channel ?? ''}" is not a channel this app can switch to. Use production or pr-<number>.`}
            </Text>
          </View>
        ) : (
          <View style={{ gap: spacing.sm }}>
            <Text style={[type.title, { color: colors.label, fontFamily: monoFont }]}>
              {displayedChannel}
            </Text>
            <SurfStatus state={state} />
          </View>
        )}

        {stuck ? (
          <Host
            ignoreSafeArea="all"
            matchContents={{ vertical: true }}
            colorScheme={scheme}
            seedColor={ui.tint}
            style={{ width: '100%', paddingTop: spacing.sm }}
          >
            <Column alignment="start" spacing={spacing.sm} style={fullRowWidthStyle} modifiers={fullRowWidthModifiers}>
              {canRetry ? (
                <Button
                  variant="outlined"
                  modifiers={filledButtonModifiers}
                  onPress={() => channel && surfDeepLink(channel)}
                >
                  <Row
                    alignment="center"
                    style={{ ...fullRowWidthStyle, paddingVertical: spacing.sm }}
                    modifiers={fullRowWidthModifiers}
                  >
                    <Spacer flexible />
                    <UIText textStyle={{ fontSize: 16, fontWeight: '600', color: ui.tint }}>Try again</UIText>
                    <Spacer flexible />
                  </Row>
                </Button>
              ) : null}

              <Button
                variant="filled"
                modifiers={filledButtonModifiers}
                onPress={() => router.replace('/')}
              >
                <Row
                  alignment="center"
                  style={{ ...fullRowWidthStyle, paddingVertical: spacing.sm }}
                  modifiers={fullRowWidthModifiers}
                >
                  <Spacer flexible />
                  <UIText textStyle={{ fontSize: 16, fontWeight: '600' }}>Back home</UIText>
                  <Spacer flexible />
                </Row>
              </Button>
            </Column>
          </Host>
        ) : null}
      </View>
    </ScrollView>
  );
}
