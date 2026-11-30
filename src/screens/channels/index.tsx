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
import { StyleSheet, View } from 'react-native';

import { prChannel } from '@/channel-surfing/channel';
import { describeSource, formatDate, formatManifest, orNone } from '@/channel-surfing/describe';
import { describeSurf, isBusy, runningChannel, useChannelSurf } from '@/channel-surfing/surf';
import { canRunUpdateActions, configuredRuntimePolicyExplanation } from '@/channel-surfing/updates';
import { useChannels, type ChannelListState } from '@/channel-surfing/use-channels';
import { useUpdateActions } from '@/channel-surfing/use-update-actions';
import { CopyableRow, KeyValueRow, NativeActionRow } from '@/components/field-rows';
import { AppIcons } from '@/constants/icons';
import { previewInfo } from '@/preview-info';
import { colors, monoFont, useAdaptiveLayout, useUiColors, variantAccent } from '@/theme';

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
    return 'These need expo-updates, which is disabled in Expo Go, web, and unconfigured builds. Install a release build to test channel surfing.';
  }
  return 'In a development build JavaScript comes from the dev server, so expo-updates rejects runtime update calls.';
}

export function ChannelsScreen() {
  const ui = useUiColors();
  const { isWide } = useAdaptiveLayout();
  const prInputRef = useRef<TextInputRef>(null);
  const [prInput, setPrInput] = useState('');
  const [manifestOpen, setManifestOpen] = useState(false);
  const [policySheetOpen, setPolicySheetOpen] = useState(false);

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
  const typedChannel = /^\d+$/.test(prInput.trim()) ? prChannel(Number(prInput.trim())) : null;
  const sourceLabel = describeSource(currentlyRunning, Updates.isEnabled, __DEV__);

  const surfMessage = describeSurf(surfState);
  const surfFailed =
    surfState.phase === 'error' || surfState.phase === 'no-update' || surfState.phase === 'emergency-launch';
  const activeFeedback = surfMessage
    ? { message: surfMessage, isError: surfFailed, busy: isBusy(surfState), clear: clearSurfState }
    : notice
      ? { message: notice.message, isError: notice.kind === 'error', busy: false, clear: clearNotice }
      : null;

  function openTypedChannel() {
    if (!typedChannel) return;
    prInputRef.current?.clear();
    setPrInput('');
    router.push({ pathname: '/surf', params: { channel: typedChannel } });
  }

  const headerSection = (
    <FieldGroup.Section>
      <Row alignment="center" spacing={12} style={{ width: '100%', paddingVertical: 4 }}>
        <Column
          alignment="center"
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: accent.accent,
            padding: 8,
          }}
        >
          <Icon name={pr ? AppIcons.channel : AppIcons.active} size={20} color={ui.onAccent} />
        </Column>
        <Column alignment="start" spacing={2}>
          <Text textStyle={{ color: ui.label, fontSize: 18, fontWeight: '700' }}>
            {pr ? `PR #${pr.prNumber} preview` : runningChannel ? `Channel "${runningChannel}"` : 'Production'}
          </Text>
          <Text textStyle={{ color: ui.secondaryLabel, fontSize: 14 }}>
            {pr
              ? `Commit ${pr.commitSha?.slice(0, 7) ?? 'unknown'} · ${runningChannel ?? `pr-${pr.prNumber}`}`
              : `${sourceLabel} · Runtime ${orNone(currentlyRunning.runtimeVersion)}`}
          </Text>
        </Column>
      </Row>

      {!canRunUpdateActions ? (
        <Row alignment="center" spacing={10} style={{ width: '100%', paddingVertical: 2 }}>
          <Icon name={AppIcons.warning} size={18} color={ui.warning} />
          <Text textStyle={{ color: ui.secondaryLabel, fontSize: 14 }}>
            {!Updates.isEnabled
              ? 'expo-updates is disabled. Install a release build to switch channels.'
              : 'Dev server build. Install a release build to switch update channels.'}
          </Text>
        </Row>
      ) : null}
    </FieldGroup.Section>
  );

  const feedbackSection = activeFeedback ? (
    <FieldGroup.Section title="Status">
      <Column alignment="start" spacing={8} style={{ width: '100%', paddingVertical: 2 }}>
        <Text
          textStyle={{
            color: activeFeedback.isError ? ui.destructive : ui.label,
            fontSize: 15,
          }}
        >
          {activeFeedback.message}
        </Text>
        {!activeFeedback.busy ? (
          <Button variant="text" label="Dismiss" onPress={activeFeedback.clear} />
        ) : null}
      </Column>
    </FieldGroup.Section>
  ) : null;

  const openPrSection = (
    <FieldGroup.Section title="Open a PR channel" testID="open-pr-section">
      <FieldGroup.SectionFooter>
        <Text textStyle={{ color: ui.secondaryLabel, fontSize: 13 }}>
          Scan a PR QR code or enter a PR number to switch to pr-&lt;number&gt;.
        </Text>
      </FieldGroup.SectionFooter>
      <Row alignment="center" spacing={10} style={{ width: '100%' }}>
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
          textStyle={{ color: ui.label, fontSize: 16 }}
        />
        <Button
          variant="filled"
          label="Go"
          disabled={typedChannel === null}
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
                ? 'Each pull request publishes to its own pr-<number> channel. Tap one to load its update.'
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
        </FieldGroup.Section>
      ) : null}
    </>
  );

  const actionsSection = (
    <FieldGroup.Section title="Actions">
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
        onInfo={() => setPolicySheetOpen(true)}
      />
      <KeyValueRow
        label="Published"
        value={formatDate(currentlyRunning.createdAt)}
        testID="detail-created-at"
      />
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
      <CopyableRow
        label="Update ID"
        value={currentlyRunning.isEmbeddedLaunch ? 'embedded' : orNone(currentlyRunning.updateId)}
        mono
        copyable={Boolean(currentlyRunning.updateId) && !currentlyRunning.isEmbeddedLaunch}
        testID="detail-update-id"
      />
    </FieldGroup.Section>
  );

  const extraDiagnosticsSections = (
    <>
      <FieldGroup.Section title="Last check">
        <FieldGroup.SectionFooter>
          <Text textStyle={{ color: ui.secondaryLabel, fontSize: 13 }}>
            These reset on every cold start and describe checks made since the app launched.
          </Text>
        </FieldGroup.SectionFooter>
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
        />
      </FieldGroup.Section>

      <FieldGroup.Section title="Configuration">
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
      </FieldGroup.Section>

      <FieldGroup.Section title="Manifest">
        <Collapsible
          isOpen={manifestOpen}
          onOpenChange={setManifestOpen}
          label={manifestOpen ? 'Hide raw manifest' : 'Show raw manifest'}
        >
          <Text textStyle={{ color: ui.secondaryLabel, fontFamily: monoFont, fontSize: 12 }}>
            {formatManifest(currentlyRunning.manifest)}
          </Text>
        </Collapsible>
      </FieldGroup.Section>
    </>
  );

  const policySheet = (
    <BottomSheet
      isPresented={policySheetOpen}
      onDismiss={() => setPolicySheetOpen(false)}
      showDragIndicator
    >
      <Column alignment="start" spacing={14} style={{ paddingBottom: 16 }}>
        <Row alignment="center" spacing={10}>
          <Icon name={AppIcons.info} size={22} color={ui.tint} />
          <Text textStyle={{ color: ui.label, fontSize: 20, fontWeight: '700' }}>
            Runtime Version Policy
          </Text>
        </Row>
        <Text textStyle={{ color: ui.secondaryLabel, fontSize: 15, lineHeight: 22 }}>
          {configuredRuntimePolicyExplanation()}
        </Text>
        <Text textStyle={{ color: ui.secondaryLabel, fontSize: 14, lineHeight: 20 }}>
          {`Channel surfing never bypasses native compatibility. A target channel must have an update built for this platform and runtime version (${orNone(currentlyRunning.runtimeVersion)}).`}
        </Text>
        <Button variant="filled" onPress={() => setPolicySheetOpen(false)}>
          <Row alignment="center" style={{ width: '100%', paddingVertical: 4 }}>
            <Spacer flexible />
            <Text textStyle={{ color: ui.onAccent, fontSize: 16, fontWeight: '600' }}>Done</Text>
            <Spacer flexible />
          </Row>
        </Button>
      </Column>
    </BottomSheet>
  );

  return (
    <>
      {isWide ? (
        <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.groupedBackground }}>
          <Host style={{ flex: 1 }}>
            <FieldGroup>
              {headerSection}
              {feedbackSection}
              {openPrSection}
              {channelsAndResetSections}
              {actionsSection}
            </FieldGroup>
            {policySheet}
          </Host>
          <View style={{ width: StyleSheet.hairlineWidth, backgroundColor: colors.separator }} />
          <Host style={{ flex: 1 }}>
            <FieldGroup>
              {runningNowSection}
              {extraDiagnosticsSections}
            </FieldGroup>
          </Host>
        </View>
      ) : (
        <Host style={{ flex: 1 }}>
          <FieldGroup>
            {headerSection}
            {feedbackSection}
            {openPrSection}
            {runningNowSection}
            {channelsAndResetSections}
            {actionsSection}
            {extraDiagnosticsSections}
          </FieldGroup>
          {policySheet}
        </Host>
      )}

      {process.env.EXPO_OS === 'ios' ? (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button icon="info.circle" onPress={() => setPolicySheetOpen(true)} />
        </Stack.Toolbar>
      ) : null}
    </>
  );
}
