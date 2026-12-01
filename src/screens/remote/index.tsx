import {
  Button,
  Column,
  FieldGroup,
  Host,
  Icon,
  Row,
  Spacer,
  Text,
  TextInput,
  type TextInputRef,
} from '@expo/ui';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { runningChannel } from '@/channel-surfing/updates';
import { ActionRowButton } from '@/components/action-row-button';
import { LeadingIconSlot, NativeActionRow } from '@/components/field-rows';
import {
  fieldGroupModifiers,
  filledButtonModifiers,
  flexibleRowItemModifiers,
  fullRowHitModifiers,
  fullRowWidthModifiers,
  fullRowWidthStyle,
  testIdModifiers,
  textInputModifiers,
} from '@/components/row-hit-modifiers';
import { AppIcons } from '@/constants/icons';
import { previewInfo } from '@/preview-info';
import { LINEUP, stepChannel, toggleFavorite, tuneTo } from '@/remote/lineup';
import {
  monoFont,
  spacing,
  useAdaptiveLayout,
  useColors,
  useResolvedColorScheme,
  useUiColors,
  variantAccent,
} from '@/theme';

export function RemoteScreen() {
  const scheme = useResolvedColorScheme();
  const colors = useColors();
  const ui = useUiColors();
  const { isWide, maxContentWidth } = useAdaptiveLayout();
  const tuneInputRef = useRef<TextInputRef>(null);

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
    tuneInputRef.current?.blur();
    Keyboard.dismiss();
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

  const previewSection = pr ? (
    <FieldGroup.Section>
      <NativeActionRow
        icon={AppIcons.channel}
        label={`PR #${pr.prNumber} preview`}
        detail={runningChannel ?? 'Switch'}
        accentColor={accent.accent}
        onPress={() => router.navigate('/')}
      />
    </FieldGroup.Section>
  ) : null;

  const nowPlayingSection = (
    <FieldGroup.Section title="Now playing">
      <FieldGroup.SectionFooter>
        <Text textStyle={{ color: ui.secondaryLabel, fontSize: 13 }}>
          A demo TV remote so pull request updates have visible interactive UI to change and test.
        </Text>
      </FieldGroup.SectionFooter>

      <Row
        alignment="center"
        spacing={spacing.md}
        style={{ ...fullRowWidthStyle, paddingVertical: spacing.sm }}
        modifiers={fullRowWidthModifiers}
      >
        <Text
          testID="now-playing-channel"
          modifiers={testIdModifiers('now-playing-channel')}
          textStyle={{
            color: accent.accent,
            fontSize: 28,
            fontWeight: '700',
            fontFamily: monoFont,
          }}
        >
          {`CH ${show.number}`}
        </Text>
        <Column alignment="start" spacing={spacing.xs} modifiers={flexibleRowItemModifiers}>
          <Text
            testID="now-playing-show"
            modifiers={testIdModifiers('now-playing-show')}
            textStyle={{ color: ui.label, fontSize: 18, fontWeight: '600' }}
          >
            {show.name}
          </Text>
          <Text numberOfLines={2} textStyle={{ color: ui.secondaryLabel, fontSize: 14 }}>
            {show.tagline}
          </Text>
        </Column>
        {process.env.EXPO_OS === 'android' ? null : <Spacer flexible />}
        {isFavorite ? <Icon name={AppIcons.starFilled} size={18} color={ui.warning} /> : null}
      </Row>

      <NativeActionRow
        icon={AppIcons.chevronUp}
        label="Channel up"
        onPress={() => surfTo(stepChannel(index, 1))}
      />
      <NativeActionRow
        icon={AppIcons.chevronDown}
        label="Channel down"
        onPress={() => surfTo(stepChannel(index, -1))}
      />
      <NativeActionRow
        icon={isFavorite ? AppIcons.starFilled : AppIcons.star}
        label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        accentColor={isFavorite ? ui.warning : ui.tint}
        onPress={handleToggleFavorite}
      />
    </FieldGroup.Section>
  );

  const tuneSection = (
    <FieldGroup.Section title="Tune to a channel">
      <Row
        alignment="center"
        spacing={spacing.control}
        style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
        modifiers={fullRowWidthModifiers}
      >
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
          style={{ paddingVertical: 10 }}
          modifiers={textInputModifiers('Channel number')}
          textStyle={{ color: ui.label, fontSize: 16 }}
        />
        <Button
          variant="filled"
          label="Tune"
          modifiers={filledButtonModifiers}
          onPress={tune}
        />
      </Row>
      {tuneMessage !== null ? (
        <Row
          alignment="center"
          style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
          modifiers={fullRowWidthModifiers}
        >
          <Text
            testID="tune-message"
            modifiers={testIdModifiers('tune-message')}
            textStyle={{ color: ui.destructive, fontSize: 14 }}
          >
            {tuneMessage}
          </Text>
        </Row>
      ) : null}
    </FieldGroup.Section>
  );

  const guideSections = (
    <>
      <FieldGroup.Section title="Favorites">
        {favorites.length === 0 ? (
          <Row
            alignment="center"
            style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
            modifiers={fullRowWidthModifiers}
          >
            <Text textStyle={{ color: ui.secondaryLabel, fontSize: 15 }}>No favorites yet.</Text>
          </Row>
        ) : (
          favorites.map((number) => {
            const entryIndex = LINEUP.findIndex((entry) => entry.number === number);
            const entry = LINEUP[entryIndex];
            return (
              <ActionRowButton
                key={number}
                testID={`favorite-${number}`}
                onPress={() => entryIndex !== -1 && surfTo(entryIndex)}
              >
                <Row
                  alignment="center"
                  spacing={spacing.control}
                  style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
                  modifiers={fullRowHitModifiers}
                >
                  <LeadingIconSlot name={AppIcons.starFilled} size={18} color={ui.warning} />
                  <Text textStyle={{ color: ui.label, fontSize: 16 }}>
                    {`CH ${number} · ${entry?.name ?? ''}`}
                  </Text>
                  <Spacer flexible />
                  {show.number === number ? (
                    <Icon name={AppIcons.active} size={16} color={ui.tint} />
                  ) : null}
                </Row>
              </ActionRowButton>
            );
          })
        )}
      </FieldGroup.Section>

      <FieldGroup.Section title="Channel guide">
        {LINEUP.map((entry, entryIndex) => {
          const active = entryIndex === index;
          return (
            <ActionRowButton key={entry.number} onPress={() => surfTo(entryIndex)}>
              <Row
                alignment="center"
                spacing={spacing.control}
                style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
                modifiers={fullRowHitModifiers}
              >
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
                <Column alignment="start" spacing={spacing.xs} modifiers={flexibleRowItemModifiers}>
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
                {process.env.EXPO_OS === 'android' ? null : <Spacer flexible />}
                {active ? <Icon name={AppIcons.active} size={18} color={ui.tint} /> : null}
              </Row>
            </ActionRowButton>
          );
        })}
      </FieldGroup.Section>
    </>
  );

  if (isWide) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.groupedBackground }}>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            width: '100%',
            maxWidth: maxContentWidth,
            alignSelf: 'center',
          }}
        >
          <Host style={{ flex: 1 }} colorScheme={scheme} seedColor={accent.accent}>
            <FieldGroup modifiers={fieldGroupModifiers}>
              {previewSection}
              {nowPlayingSection}
              {tuneSection}
            </FieldGroup>
          </Host>
          <View style={{ width: StyleSheet.hairlineWidth, backgroundColor: colors.separator }} />
          <Host style={{ flex: 1 }} colorScheme={scheme} seedColor={accent.accent}>
            <FieldGroup modifiers={fieldGroupModifiers}>{guideSections}</FieldGroup>
          </Host>
        </View>
      </View>
    );
  }

  return (
    <Host style={{ flex: 1 }} colorScheme={scheme} seedColor={accent.accent}>
      <FieldGroup modifiers={fieldGroupModifiers}>
        {previewSection}
        {nowPlayingSection}
        {tuneSection}
        {guideSections}
      </FieldGroup>
    </Host>
  );
}
