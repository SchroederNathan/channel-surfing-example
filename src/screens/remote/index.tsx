import { Button, Column, FieldGroup, Host, Icon, Row, Spacer, Text, TextInput, type TextInputRef } from '@expo/ui';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text as RNText, View } from 'react-native';

import { ChannelStatusBanner } from '@/components/channel-status-banner';
import { AppIcons } from '@/constants/icons';
import { previewInfo } from '@/preview-info';
import { LINEUP, stepChannel, toggleFavorite, tuneTo } from '@/remote/lineup';
import {
  colors,
  monoFont,
  radius,
  spacing,
  type,
  useAdaptiveLayout,
  useUiColors,
  variantAccent,
} from '@/theme';

const glassAvailable = isLiquidGlassAvailable();

export function RemoteScreen() {
  const ui = useUiColors();
  const { width, usableWidth, isWide, isCompactHeight, insets } = useAdaptiveLayout();
  const tuneInputRef = useRef<TextInputRef>(null);
  const leftPaneRatio = isWide && width < 760 ? 1.14 : 1;
  const paneWidth = isWide ? (usableWidth * leftPaneRatio) / (leftPaneRatio + 1) : usableWidth;
  const compactButtons = paneWidth < 400;

  const [index, setIndex] = useState(0);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [tuneInput, setTuneInput] = useState('');
  const [tuneMessage, setTuneMessage] = useState<string | null>(null);

  const show = LINEUP[index];
  const isFavorite = favorites.includes(show.number);
  const pr = previewInfo.kind === 'pr' ? previewInfo : null;
  const accent = variantAccent(pr ? 'pr' : 'production', ui);

  function hapticSelection() {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.selectionAsync().catch(() => {});
    }
  }

  function hapticImpact() {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  }

  function surfTo(next: number) {
    hapticSelection();
    setIndex(next);
    setTuneMessage(null);
  }

  function handleToggleFavorite() {
    hapticImpact();
    setFavorites((current) => toggleFavorite(current, show.number));
  }

  function tune() {
    const result = tuneTo(tuneInput);
    if (result.ok) {
      surfTo(result.index);
      tuneInputRef.current?.clear();
      setTuneInput('');
    } else {
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      }
      setTuneMessage(result.message);
    }
  }

  const monitorCard = (
    <View
      style={{
        borderRadius: radius.xl,
        borderCurve: 'continuous',
        backgroundColor: accent.surface,
        paddingHorizontal: spacing.lg,
        paddingVertical: isCompactHeight ? 20 : 28,
        gap: spacing.xs,
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.14)',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            backgroundColor: 'rgba(255, 255, 255, 0.18)',
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: radius.full,
          }}
        >
          <View style={{ width: 7, height: 7, borderRadius: radius.full, backgroundColor: '#4ADE80' }} />
          <RNText
            style={{
              color: '#FFFFFF',
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.8,
              fontFamily: monoFont,
            }}
          >
            ON AIR
          </RNText>
        </View>

        {isFavorite ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: 'rgba(255, 255, 255, 0.18)',
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: radius.full,
            }}
          >
            {process.env.EXPO_OS === 'ios' ? (
              <SymbolView name="star.fill" tintColor="#FFD60A" size={12} />
            ) : null}
            <RNText style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600' }}>FAVORITE</RNText>
          </View>
        ) : null}
      </View>

      <View style={{ alignItems: 'center', paddingTop: isCompactHeight ? 6 : 12, gap: 4 }}>
        <RNText
          testID="now-playing-channel"
          style={{
            color: '#FFFFFF',
            fontSize: isCompactHeight ? 40 : 48,
            fontWeight: '800',
            letterSpacing: -1,
            fontVariant: ['tabular-nums'],
          }}
        >
          {`CH ${show.number}`}
        </RNText>
        <RNText
          testID="now-playing-show"
          style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '600', textAlign: 'center' }}
        >
          {show.name}
        </RNText>
        <RNText
          style={{
            color: 'rgba(255, 255, 255, 0.82)',
            fontSize: 14,
            textAlign: 'center',
            marginTop: 2,
          }}
        >
          {show.tagline}
        </RNText>
      </View>
    </View>
  );

  const remoteControls = (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Host ignoreSafeArea="all" matchContents={{ vertical: true }} style={{ flex: 1 }}>
          <Button variant="outlined" onPress={() => surfTo(stepChannel(index, -1))}>
            <Row alignment="center" spacing={compactButtons ? 4 : 6} style={{ width: '100%', paddingVertical: 4 }}>
              <Spacer flexible />
              <Icon name={AppIcons.chevronDown} size={13} color={ui.tint} />
              <Text
                numberOfLines={1}
                textStyle={{ color: ui.tint, fontSize: compactButtons ? 13 : 16, fontWeight: '600' }}
              >
                Channel down
              </Text>
              <Spacer flexible />
            </Row>
          </Button>
        </Host>
        <Host ignoreSafeArea="all" matchContents={{ vertical: true }} style={{ flex: 1 }}>
          <Button variant="filled" onPress={() => surfTo(stepChannel(index, 1))}>
            <Row alignment="center" spacing={compactButtons ? 4 : 6} style={{ width: '100%', paddingVertical: 4 }}>
              <Spacer flexible />
              <Icon name={AppIcons.chevronUp} size={13} color={ui.onAccent} />
              <Text
                numberOfLines={1}
                textStyle={{ color: ui.onAccent, fontSize: compactButtons ? 13 : 16, fontWeight: '600' }}
              >
                Channel up
              </Text>
              <Spacer flexible />
            </Row>
          </Button>
        </Host>
      </View>

      <Host ignoreSafeArea="all" matchContents={{ vertical: true }} style={{ width: '100%' }}>
        <Button variant="outlined" onPress={handleToggleFavorite}>
          <Row alignment="center" spacing={8} style={{ width: '100%', paddingVertical: 4 }}>
            <Spacer flexible />
            <Icon
              name={isFavorite ? AppIcons.starFilled : AppIcons.star}
              size={16}
              color={isFavorite ? ui.warning : ui.tint}
            />
            <Text numberOfLines={1} textStyle={{ color: ui.label, fontSize: 16, fontWeight: '600' }}>
              {isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            </Text>
            <Spacer flexible />
          </Row>
        </Button>
      </Host>
    </View>
  );

  const tuneCard = (
    <View
      style={{
        borderRadius: radius.lg,
        borderCurve: 'continuous',
        backgroundColor: colors.cellBackground,
        padding: spacing.md,
        gap: spacing.sm,
      }}
    >
      <RNText style={[type.footnote, { color: colors.secondaryLabel, fontWeight: '600', letterSpacing: 0.4 }]}>
        TUNE TO A CHANNEL
      </RNText>
      <Host ignoreSafeArea="all" matchContents={{ vertical: true }} style={{ width: '100%' }}>
        <Row alignment="center" spacing={10} style={{ width: '100%' }}>
          <TextInput
            ref={tuneInputRef}
            testID="tune-input"
            accessibilityLabel="Channel number"
            placeholder="Channel number"
            placeholderTextColor={ui.tertiaryLabel}
            keyboardType="number-pad"
            returnKeyType="go"
            onChangeText={setTuneInput}
            onSubmitEditing={tune}
            textStyle={{ color: ui.label, fontSize: 16 }}
            style={{
              backgroundColor: ui.inputBackground,
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
            }}
          />
          <Button variant="filled" label="Tune" onPress={tune} />
        </Row>
      </Host>
      {tuneMessage !== null ? (
        <RNText testID="tune-message" selectable style={[type.footnote, { color: colors.destructive }]}>
          {tuneMessage}
        </RNText>
      ) : null}
    </View>
  );

  const guideSections = (
    <>
      <FieldGroup.Section title="Favorites">
        {favorites.length === 0 ? (
          <Text textStyle={{ color: ui.secondaryLabel, fontSize: 15 }}>No favorites yet.</Text>
        ) : (
          favorites.map((number) => {
            const entryIndex = LINEUP.findIndex((entry) => entry.number === number);
            const entry = LINEUP[entryIndex];
            return (
              <Button
                key={number}
                variant="text"
                onPress={() => entryIndex !== -1 && surfTo(entryIndex)}
              >
                <Row alignment="center" spacing={10} style={{ width: '100%' }}>
                  <Icon name={AppIcons.starFilled} size={16} color={ui.warning} />
                  <Text testID={`favorite-${number}`} textStyle={{ color: ui.label, fontSize: 16 }}>
                    {`CH ${number} · ${entry?.name ?? ''}`}
                  </Text>
                  <Spacer flexible />
                  {show.number === number ? (
                    <Text textStyle={{ color: ui.tint, fontSize: 14, fontWeight: '600' }}>Live</Text>
                  ) : null}
                </Row>
              </Button>
            );
          })
        )}
      </FieldGroup.Section>

      <FieldGroup.Section title="Channel guide">
        {LINEUP.map((entry, entryIndex) => {
          const active = entryIndex === index;
          return (
            <Button key={entry.number} variant="text" onPress={() => surfTo(entryIndex)}>
              <Row alignment="center" spacing={10} style={{ width: '100%' }}>
                <Text
                  textStyle={{
                    color: active ? ui.tint : ui.secondaryLabel,
                    fontFamily: monoFont,
                    fontSize: 14,
                    fontWeight: '700',
                  }}
                >
                  {`CH ${String(entry.number).padStart(2, '0')}`}
                </Text>
                <Column alignment="start" spacing={2}>
                  <Text
                    textStyle={{
                      color: active ? ui.tint : ui.label,
                      fontSize: 16,
                      fontWeight: active ? '600' : '400',
                    }}
                  >
                    {entry.name}
                  </Text>
                  <Text numberOfLines={1} textStyle={{ color: ui.secondaryLabel, fontSize: 13 }}>
                    {entry.tagline}
                  </Text>
                </Column>
                <Spacer flexible />
                {active ? <Icon name={AppIcons.active} size={18} color={ui.tint} /> : null}
              </Row>
            </Button>
          );
        })}
      </FieldGroup.Section>
    </>
  );

  // On iPhone Duo unfolded (669pt portrait / 951pt landscape) and iPad, split into a
  // live broadcast + remote pane on the left and a native SwiftUI Form guide on the right.
  if (isWide) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.groupedBackground }}>
        <ScrollView
          style={{ flex: leftPaneRatio }}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingLeft: spacing.md + insets.left,
            paddingRight: spacing.md,
            paddingVertical: spacing.md,
            gap: spacing.md,
          }}
        >
          <ChannelStatusBanner compact onPress={() => router.navigate('/')} />
          {monitorCard}
          {remoteControls}
          {tuneCard}
        </ScrollView>

        <View style={{ width: StyleSheet.hairlineWidth, backgroundColor: colors.separator }} />

        <Host style={{ flex: 1 }}>
          <FieldGroup>{guideSections}</FieldGroup>
        </Host>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.groupedBackground }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingLeft: spacing.md + insets.left,
        paddingRight: spacing.md + insets.right,
        paddingTop: spacing.sm,
        paddingBottom: spacing.xl,
        gap: spacing.md,
      }}
    >
      <ChannelStatusBanner compact onPress={() => router.navigate('/')} />
      {monitorCard}
      {remoteControls}
      {tuneCard}

      {/* Compact-width native-styled Favorites & Lineup groups */}
      <View style={{ gap: spacing.xs }}>
        <RNText
          style={[
            type.footnote,
            { color: colors.secondaryLabel, paddingHorizontal: spacing.md, fontWeight: '600', letterSpacing: 0.4 },
          ]}
        >
          FAVORITES
        </RNText>
        <View
          style={{
            borderRadius: radius.lg,
            borderCurve: 'continuous',
            backgroundColor: colors.cellBackground,
            overflow: 'hidden',
          }}
        >
          {favorites.length === 0 ? (
            <View style={{ padding: spacing.md }}>
              <RNText style={[type.subhead, { color: colors.secondaryLabel }]}>No favorites yet.</RNText>
            </View>
          ) : (
            favorites.map((number, i) => {
              const entryIndex = LINEUP.findIndex((entry) => entry.number === number);
              const entry = LINEUP[entryIndex];
              return (
                <View key={number}>
                  {i > 0 ? (
                    <View
                      style={{
                        height: StyleSheet.hairlineWidth,
                        marginLeft: spacing.md,
                        backgroundColor: colors.separator,
                      }}
                    />
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => entryIndex !== -1 && surfTo(entryIndex)}
                    style={({ pressed }) => ({
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing.sm,
                      paddingHorizontal: spacing.md,
                      paddingVertical: 13,
                      opacity: pressed ? 0.65 : 1,
                    })}
                  >
                    {process.env.EXPO_OS === 'ios' ? (
                      <SymbolView name="star.fill" tintColor={ui.warning} size={16} />
                    ) : null}
                    <RNText testID={`favorite-${number}`} style={[type.body, { flex: 1, color: colors.label }]}>
                      {`CH ${number} · ${entry?.name ?? ''}`}
                    </RNText>
                    {show.number === number ? (
                      <RNText style={[type.footnote, { color: colors.tint, fontWeight: '600' }]}>Live</RNText>
                    ) : null}
                  </Pressable>
                </View>
              );
            })
          )}
        </View>
      </View>

      <View style={{ gap: spacing.xs }}>
        <RNText
          style={[
            type.footnote,
            { color: colors.secondaryLabel, paddingHorizontal: spacing.md, fontWeight: '600', letterSpacing: 0.4 },
          ]}
        >
          CHANNEL GUIDE
        </RNText>
        <View
          style={{
            borderRadius: radius.lg,
            borderCurve: 'continuous',
            backgroundColor: colors.cellBackground,
            overflow: 'hidden',
          }}
        >
          {LINEUP.map((entry, entryIndex) => {
            const active = entryIndex === index;
            const rowContent = (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.sm,
                  paddingHorizontal: spacing.md,
                  paddingVertical: 12,
                }}
              >
                <RNText
                  style={{
                    width: 48,
                    fontFamily: monoFont,
                    fontSize: 13,
                    fontWeight: '700',
                    color: active ? colors.tint : colors.secondaryLabel,
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {`CH ${String(entry.number).padStart(2, '0')}`}
                </RNText>
                <View style={{ flex: 1, gap: 2 }}>
                  <RNText
                    style={[
                      type.body,
                      { color: active ? colors.tint : colors.label, fontWeight: active ? '600' : '400' },
                    ]}
                  >
                    {entry.name}
                  </RNText>
                  <RNText numberOfLines={1} style={[type.footnote, { color: colors.secondaryLabel }]}>
                    {entry.tagline}
                  </RNText>
                </View>
                {active && process.env.EXPO_OS === 'ios' ? (
                  <SymbolView name="checkmark.circle.fill" tintColor={ui.tint} size={18} />
                ) : null}
              </View>
            );

            return (
              <View key={entry.number}>
                {entryIndex > 0 ? (
                  <View
                    style={{
                      height: StyleSheet.hairlineWidth,
                      marginLeft: spacing.md,
                      backgroundColor: colors.separator,
                    }}
                  />
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Tune to channel ${entry.number}, ${entry.name}`}
                  onPress={() => surfTo(entryIndex)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
                >
                  {active && glassAvailable ? (
                    <GlassView glassEffectStyle="clear" tintColor={accent.soft}>
                      {rowContent}
                    </GlassView>
                  ) : (
                    rowContent
                  )}
                </Pressable>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}
