import {
  BottomSheet,
  Button,
  Collapsible,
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
import Constants from 'expo-constants';
import { router, Stack } from 'expo-router';
import * as Updates from 'expo-updates';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { parsePrInput } from '@/channel-surfing/channel';
import { describeSource, formatDate, formatManifest, orNone } from '@/channel-surfing/describe';
import { describeSurf, isBusy, runningChannel, useChannelSurf } from '@/channel-surfing/surf';
import { canRunUpdateActions, configuredRuntimePolicyExplanation } from '@/channel-surfing/updates';
import { useChannels, type ChannelListState } from '@/channel-surfing/use-channels';
import { useUpdateActions } from '@/channel-surfing/use-update-actions';
import { ActionRowButton } from '@/components/action-row-button';
import { CopyableRow, KeyValueRow, NativeActionRow } from '@/components/field-rows';
import {
  fieldGroupModifiers,
  filledButtonModifiers,
  flexibleRowItemModifiers,
  fullRowWidthModifiers,
  fullRowWidthStyle,
  multilineTextModifiers,
  textInputModifiers,
} from '@/components/row-hit-modifiers';
import { AppIcons } from '@/constants/icons';
import { previewInfo } from '@/preview-info';
import {
  monoFont,
  spacing,
  useAdaptiveLayout,
  useColors,
  useResolvedColorScheme,
  useUiColors,
  variantAccent,
} from '@/theme';

const HEADER_ICON_SLOT_WIDTH = 36;

function channelDetail(name: string, pending: string | null, active: string | null): string | undefined {
  if (name === pending) return 'Switching…';
  if (name === active) return 'Active';
  return undefined;
}

function channelListDetail(state: ChannelListState): string | undefined {
  switch (state) {
    case 'loading':
      return 'Loading…';
    case 'error':
      return 'Failed';
    default:
      return undefined;
  }
}

function actionsFooter(): string {
  if (canRunUpdateActions) {
    return 'Reload restarts onto the newest downloaded update, or onto the current one if nothing is pending.';
  }
  if (!Updates.isEnabled) {
    return 'Requires a release build with EAS Update configured. Expo Go and web run with expo-updates disabled.';
  }
  return 'In a development build JavaScript comes from the dev server, so expo-updates rejects runtime update calls.';
}

export function ChannelsScreen() {
  const scheme = useResolvedColorScheme();
  const colors = useColors();
  const ui = useUiColors();
  const { isWide, maxContentWidth } = useAdaptiveLayout();
  const prInputRef = useRef<TextInputRef>(null);
  const [prInput, setPrInput] = useState('');
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);
  const [manifestOpen, setManifestOpen] = useState(false);
  const [guideSheetOpen, setGuideSheetOpen] = useState(false);

  const {
    currentlyRunning,
    availableUpdate,
    downloadedUpdate,
    isUpdateAvailable,
    isUpdatePending,
    isChecking,
    isDownloading,
    isRestarting,
    restartCount,
    checkError,
    downloadError,
    lastCheckForUpdateTimeSinceRestart,
    downloadProgress,
  } = Updates.useUpdates();

  const {
    state: surfState,
    pendingChannel,
    surfTo,
    resetToBuildChannel,
    clearState: clearSurfState,
  } = useChannelSurf();
  const {
    channels,
    state: channelState,
    isConfigured: previewsConfigured,
    reload: reloadChannels,
  } = useChannels(runningChannel);
  const { notice, clearNotice, check, download, reload } = useUpdateActions();

  const pr = previewInfo.kind === 'pr' ? previewInfo : null;
  const accent = variantAccent(pr ? 'pr' : 'production', ui);
  const busy = isChecking || isDownloading || isRestarting || isBusy(surfState);
  const progressPercent = downloadProgress == null ? null : `${Math.round(downloadProgress * 100)}%`;
  const lastError = checkError?.message ?? downloadError?.message;
  const typedChannel = parsePrInput(prInput);
  const sourceLabel = describeSource(currentlyRunning, Updates.isEnabled, __DEV__);

  const surfMessage = describeSurf(surfState);
  const surfFailed =
    surfState.phase === 'error' || surfState.phase === 'no-update' || surfState.phase === 'emergency-launch';

  const headerTitle = pr
    ? `PR #${pr.prNumber} preview`
    : runningChannel
      ? `Channel "${runningChannel}"`
      : __DEV__
        ? 'Development build'
        : 'Updates disabled';

  function openTypedChannel() {
    if (!typedChannel) return;
    prInputRef.current?.blur();
    Keyboard.dismiss();
    prInputRef.current?.clear();
    setPrInput('');
    router.push({ pathname: '/surf', params: { channel: typedChannel } });
  }

  const headerSection = (
    <FieldGroup.Section>
      <FieldGroup.SectionFooter>
        <Text textStyle={{ color: ui.secondaryLabel, fontSize: 13 }}>
          {canRunUpdateActions
            ? 'One release build switches between EAS Update channels at runtime by overriding its expo-channel-name header.'
            : 'This demo switches EAS Update channels at runtime. Install a release build (not Expo Go or a dev server) to try switching.'}
        </Text>
      </FieldGroup.SectionFooter>

      <Row
        alignment="center"
        spacing={spacing.control}
        style={{ ...fullRowWidthStyle, paddingVertical: spacing.sm }}
        modifiers={fullRowWidthModifiers}
      >
        <Column
          alignment="center"
          style={{
            width: HEADER_ICON_SLOT_WIDTH,
            height: HEADER_ICON_SLOT_WIDTH,
            borderRadius: 10,
            backgroundColor: accent.accent,
          }}
        >
          <Spacer flexible />
          <Icon name={pr ? AppIcons.channel : AppIcons.active} size={18} color={ui.onAccent} />
          <Spacer flexible />
        </Column>
        <Column alignment="start" spacing={spacing.xs} modifiers={flexibleRowItemModifiers}>
          <Text textStyle={{ color: ui.label, fontSize: 17, fontWeight: '600' }}>{headerTitle}</Text>
          <Text textStyle={{ color: ui.secondaryLabel, fontSize: 14 }}>
            {pr
              ? `Commit ${pr.commitSha?.slice(0, 7) ?? 'unknown'} · ${runningChannel ?? `pr-${pr.prNumber}`}`
              : `${sourceLabel} · Runtime ${orNone(currentlyRunning.runtimeVersion)}`}
          </Text>
        </Column>
      </Row>

      <NativeActionRow
        icon={AppIcons.info}
        iconSize={20}
        iconSlotWidth={HEADER_ICON_SLOT_WIDTH}
        label="How channel surfing works"
        onPress={() => setGuideSheetOpen(true)}
      />
    </FieldGroup.Section>
  );

  const openPrSection = (
    <FieldGroup.Section title="Open a PR channel" testID="open-pr-section">
      <FieldGroup.SectionFooter>
        <Text textStyle={{ color: ui.secondaryLabel, fontSize: 13 }}>
          Scan a pull request QR code or type its number to load channel pr-&lt;number&gt;.
        </Text>
      </FieldGroup.SectionFooter>
      <Row
        alignment="center"
        spacing={spacing.control}
        style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
        modifiers={fullRowWidthModifiers}
      >
        <TextInput
          ref={prInputRef}
          testID="pr-channel-input"
          accessibilityLabel="PR number"
          placeholder="PR number"
          placeholderTextColor={ui.tertiaryLabel}
          keyboardType="number-pad"
          returnKeyType="go"
          onChangeText={setPrInput}
          onSubmitEditing={openTypedChannel}
          style={{ paddingVertical: 10 }}
          modifiers={textInputModifiers('PR number')}
          textStyle={{ color: ui.label, fontSize: 16 }}
        />
        <Button
          variant="filled"
          label="Go"
          disabled={typedChannel === null}
          modifiers={filledButtonModifiers}
          onPress={openTypedChannel}
        />
      </Row>
    </FieldGroup.Section>
  );

  const showChannelsSection = Updates.isEnabled && (channels.length > 0 || previewsConfigured);

  const channelsAndResetSections = (
    <>
      {showChannelsSection ? (
        <FieldGroup.Section title="Channels">
          <FieldGroup.SectionFooter>
            <Text textStyle={{ color: ui.secondaryLabel, fontSize: 13 }}>
              {previewsConfigured
                ? 'Tap any EAS Update channel to download its latest compatible update and reload.'
                : 'Set EXPO_PUBLIC_PREVIEWS_ORIGIN to list all EAS channels here, or switch via QR code and PR number.'}
            </Text>
          </FieldGroup.SectionFooter>
          {channels.map((name) => (
            <NativeActionRow
              key={name}
              icon={name === runningChannel ? AppIcons.active : AppIcons.channel}
              label={name}
              detail={channelDetail(name, pendingChannel, runningChannel)}
              disabled={busy || !canRunUpdateActions}
              onPress={() => surfTo(name)}
            />
          ))}
          {previewsConfigured ? (
            <NativeActionRow
              icon={AppIcons.refresh}
              label="Refresh channels"
              detail={channelListDetail(channelState)}
              disabled={channelState === 'loading'}
              onPress={reloadChannels}
            />
          ) : null}
        </FieldGroup.Section>
      ) : null}

      {Updates.isEnabled ? (
        <FieldGroup.Section>
          <NativeActionRow
            icon={AppIcons.reset}
            label="Reset to build channel"
            detail={
              isBusy(surfState) && 'reset' in surfState && surfState.reset ? 'Switching…' : undefined
            }
            disabled={busy || !canRunUpdateActions}
            onPress={resetToBuildChannel}
          />
          {surfMessage ? (
            <Column
              alignment="start"
              spacing={spacing.sm}
              style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
              modifiers={fullRowWidthModifiers}
            >
              <Text
                textStyle={{
                  color: surfFailed ? ui.destructive : ui.label,
                  fontSize: 14,
                }}
              >
                {surfMessage}
              </Text>
              {!isBusy(surfState) ? (
                <ActionRowButton compact onPress={clearSurfState} accessibilityLabel="Dismiss channel status">
                  <Text textStyle={{ color: ui.tint, fontSize: 15, fontWeight: '500' }}>Dismiss</Text>
                </ActionRowButton>
              ) : null}
            </Column>
          ) : null}
        </FieldGroup.Section>
      ) : null}
    </>
  );

  const actionsSection = (
    <FieldGroup.Section title="Update actions">
      <FieldGroup.SectionFooter>
        <Text textStyle={{ color: ui.secondaryLabel, fontSize: 13 }}>{actionsFooter()}</Text>
      </FieldGroup.SectionFooter>
      <NativeActionRow
        icon={AppIcons.refresh}
        label="Check for an update"
        detail={isChecking ? 'Checking…' : undefined}
        disabled={busy || !canRunUpdateActions}
        onPress={check}
      />
      <NativeActionRow
        icon={AppIcons.download}
        label="Download the update"
        detail={isDownloading ? (progressPercent ?? 'Downloading…') : undefined}
        disabled={busy || !canRunUpdateActions || !isUpdateAvailable || isUpdatePending}
        onPress={download}
      />
      <NativeActionRow
        icon={AppIcons.reload}
        label="Reload the app"
        detail={isRestarting ? 'Restarting…' : undefined}
        disabled={busy || !canRunUpdateActions}
        onPress={reload}
      />
      {notice ? (
        <Column
          alignment="start"
          spacing={spacing.sm}
          style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
          modifiers={fullRowWidthModifiers}
        >
          <Text
            textStyle={{
              color: notice.kind === 'error' ? ui.destructive : ui.label,
              fontSize: 14,
            }}
          >
            {notice.message}
          </Text>
          <ActionRowButton compact onPress={clearNotice} accessibilityLabel="Dismiss update notice">
            <Text textStyle={{ color: ui.tint, fontSize: 15, fontWeight: '500' }}>Dismiss</Text>
          </ActionRowButton>
        </Column>
      ) : null}
    </FieldGroup.Section>
  );

  const runningNowSection = (
    <FieldGroup.Section title="Running now">
      <KeyValueRow label="Channel" value={orNone(runningChannel)} mono testID="detail-channel" />
      <KeyValueRow label="Source" value={sourceLabel} />
      <KeyValueRow
        label="Runtime version"
        value={orNone(currentlyRunning.runtimeVersion)}
        mono
        testID="detail-runtime-version"
        onInfo={() => setGuideSheetOpen(true)}
      />
      <KeyValueRow
        label="Published"
        value={formatDate(currentlyRunning.createdAt)}
        testID="detail-created-at"
      />
      <CopyableRow
        label="Update ID"
        value={currentlyRunning.isEmbeddedLaunch ? 'embedded' : orNone(currentlyRunning.updateId)}
        mono
        copyable={Boolean(currentlyRunning.updateId) && !currentlyRunning.isEmbeddedLaunch}
        testID="detail-update-id"
      />
    </FieldGroup.Section>
  );

  const diagnosticsSection = (
    <FieldGroup.Section title="Diagnostics">
      <Collapsible
        isOpen={diagnosticsOpen}
        onOpenChange={setDiagnosticsOpen}
        label="Launch & update details"
      >
        <Column
          alignment="start"
          spacing={spacing.lg}
          style={{ ...fullRowWidthStyle, paddingTop: spacing.md, paddingBottom: spacing.sm }}
          modifiers={fullRowWidthModifiers}
        >
          <Column
            alignment="start"
            spacing={spacing.sm}
            style={fullRowWidthStyle}
            modifiers={fullRowWidthModifiers}
          >
            <Text textStyle={{ color: ui.secondaryLabel, fontSize: 12, fontWeight: '600' }}>
              LAUNCH
            </Text>
            <KeyValueRow
              label="Launch duration"
              testID="detail-launch-duration"
              value={
                currentlyRunning.launchDuration == null
                  ? 'None'
                  : `${Math.round(currentlyRunning.launchDuration)} ms`
              }
            />
            <KeyValueRow label="Reloads since cold start" value={String(restartCount)} />
            <KeyValueRow label="Emergency launch" value={currentlyRunning.isEmergencyLaunch ? 'Yes' : 'No'} />
          </Column>

          <Column
            alignment="start"
            spacing={spacing.sm}
            style={fullRowWidthStyle}
            modifiers={fullRowWidthModifiers}
          >
            <Text textStyle={{ color: ui.secondaryLabel, fontSize: 12, fontWeight: '600' }}>
              LAST CHECK
            </Text>
            <KeyValueRow label="Checked at" value={formatDate(lastCheckForUpdateTimeSinceRestart)} />
            <KeyValueRow label="Update available" value={isUpdateAvailable ? 'Yes' : 'No'} />
            <KeyValueRow label="Downloaded and pending" value={isUpdatePending ? 'Yes' : 'No'} />
            <KeyValueRow label="Available published" value={formatDate(availableUpdate?.createdAt)} />
            <CopyableRow
              label="Available update ID"
              value={orNone(availableUpdate?.updateId)}
              mono
              copyable={Boolean(availableUpdate?.updateId)}
            />
            <CopyableRow
              label="Downloaded update ID"
              value={orNone(downloadedUpdate?.updateId)}
              mono
              copyable={Boolean(downloadedUpdate?.updateId)}
            />
            <CopyableRow
              label="Last error"
              value={orNone(lastError)}
              color={lastError ? ui.destructive : undefined}
              copyable={Boolean(lastError)}
              numberOfLines={4}
            />
          </Column>

          <Column
            alignment="start"
            spacing={spacing.sm}
            style={fullRowWidthStyle}
            modifiers={fullRowWidthModifiers}
          >
            <Text textStyle={{ color: ui.secondaryLabel, fontSize: 12, fontWeight: '600' }}>
              CONFIGURATION
            </Text>
            <KeyValueRow label="expo-updates" value={Updates.isEnabled ? 'Enabled' : 'Disabled'} />
            <KeyValueRow label="Manual checks" value={canRunUpdateActions ? 'Available' : 'Unavailable'} />
            <KeyValueRow label="Checks automatically" value={orNone(Updates.checkAutomatically)} mono />
            <KeyValueRow
              label="Serving embedded assets"
              value={Updates.isUsingEmbeddedAssets ? 'Yes' : 'No'}
            />
            <CopyableRow
              label="Update URL"
              value={orNone(Constants.expoConfig?.updates?.url)}
              mono
              copyable={Boolean(Constants.expoConfig?.updates?.url)}
            />
          </Column>
        </Column>
      </Collapsible>

      <Collapsible
        isOpen={manifestOpen}
        onOpenChange={setManifestOpen}
        label="Raw manifest"
      >
        <Column
          alignment="start"
          style={{ ...fullRowWidthStyle, paddingTop: spacing.control, paddingBottom: spacing.xs }}
          modifiers={fullRowWidthModifiers}
        >
          <Text textStyle={{ color: ui.secondaryLabel, fontFamily: monoFont, fontSize: 12 }}>
            {formatManifest(currentlyRunning.manifest)}
          </Text>
        </Column>
      </Collapsible>
    </FieldGroup.Section>
  );

  const guideSheet = (
    <BottomSheet
      isPresented={guideSheetOpen}
      onDismiss={() => setGuideSheetOpen(false)}
      showDragIndicator
      contentPadding={{
        top: spacing.lg,
        bottom: spacing.lg,
        left: spacing.lg,
        right: spacing.lg,
      }}
    >
      <Column alignment="start" spacing={spacing.lg} style={fullRowWidthStyle} modifiers={fullRowWidthModifiers}>
        <Row alignment="center" spacing={spacing.control}>
          <Icon name={AppIcons.info} size={22} color={ui.tint} />
          <Text textStyle={{ color: ui.label, fontSize: 20, fontWeight: '700' }}>
            How channel surfing works
          </Text>
        </Row>

        <Column alignment="start" spacing={spacing.md}>
          <Column alignment="start" spacing={spacing.xs}>
            <Text textStyle={{ color: ui.label, fontSize: 15, fontWeight: '600' }}>
              1. One build, many channels
            </Text>
            <Text
              textStyle={{ color: ui.secondaryLabel, fontSize: 14, lineHeight: 20 }}
              modifiers={multilineTextModifiers}
            >
              Release builds embed a default channel (production). Pull requests publish updates to pr-&lt;number&gt;.
            </Text>
          </Column>

          <Column alignment="start" spacing={spacing.xs}>
            <Text textStyle={{ color: ui.label, fontSize: 15, fontWeight: '600' }}>
              2. Switch at runtime
            </Text>
            <Text
              textStyle={{ color: ui.secondaryLabel, fontSize: 14, lineHeight: 20 }}
              modifiers={multilineTextModifiers}
            >
              Scanning a PR QR code, typing a PR number, or tapping a channel overrides expo-channel-name, downloads the update, and reloads.
            </Text>
          </Column>

          <Column alignment="start" spacing={spacing.xs}>
            <Text textStyle={{ color: ui.label, fontSize: 15, fontWeight: '600' }}>
              3. Safe fallback
            </Text>
            <Text
              textStyle={{ color: ui.secondaryLabel, fontSize: 14, lineHeight: 20 }}
              modifiers={multilineTextModifiers}
            >
              {`${configuredRuntimePolicyExplanation()} Updates must match runtime ${orNone(currentlyRunning.runtimeVersion)}; if none exists, the previous channel is restored.`}
            </Text>
          </Column>
        </Column>

        <Button
          variant="filled"
          modifiers={filledButtonModifiers}
          onPress={() => setGuideSheetOpen(false)}
        >
          <Row
            alignment="center"
            style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
            modifiers={fullRowWidthModifiers}
          >
            <Spacer flexible />
            <Text textStyle={{ fontSize: 16, fontWeight: '600' }}>Done</Text>
            <Spacer flexible />
          </Row>
        </Button>
      </Column>
    </BottomSheet>
  );

  return (
    <>
      {isWide ? (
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
                {headerSection}
                {openPrSection}
                {channelsAndResetSections}
                {actionsSection}
              </FieldGroup>
              {guideSheet}
            </Host>
            <View style={{ width: StyleSheet.hairlineWidth, backgroundColor: colors.separator }} />
            <Host style={{ flex: 1 }} colorScheme={scheme} seedColor={accent.accent}>
              <FieldGroup modifiers={fieldGroupModifiers}>
                {runningNowSection}
                {diagnosticsSection}
              </FieldGroup>
            </Host>
          </View>
        </View>
      ) : (
        <Host style={{ flex: 1 }} colorScheme={scheme} seedColor={accent.accent}>
          <FieldGroup modifiers={fieldGroupModifiers}>
            {headerSection}
            {openPrSection}
            {runningNowSection}
            {channelsAndResetSections}
            {actionsSection}
            {diagnosticsSection}
          </FieldGroup>
          {guideSheet}
        </Host>
      )}

      {process.env.EXPO_OS === 'ios' ? (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon="info.circle"
            accessibilityLabel="Channel surfing guide"
            onPress={() => setGuideSheetOpen(true)}
          />
        </Stack.Toolbar>
      ) : null}
    </>
  );
}
