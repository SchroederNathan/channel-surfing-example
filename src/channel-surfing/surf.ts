import * as Updates from 'expo-updates';
import { useCallback, useRef, useState } from 'react';

import { BUILD_CHANNEL, type ChannelName } from '@/channel-surfing/channel';
import { describeError, describeNotAvailable } from '@/channel-surfing/describe';
import {
  canRunUpdateActions,
  reloadApp,
  runningChannel,
  unavailableActionsMessage,
} from '@/channel-surfing/updates';

export type SurfState =
  | { phase: 'idle' }
  | { phase: 'checking'; channel: string; reset?: boolean }
  | { phase: 'downloading'; channel: string; reset?: boolean }
  | { phase: 'reloading'; channel: string; reset?: boolean }
  | { phase: 'up-to-date'; channel: string }
  | { phase: 'no-update'; channel: string; message: string }
  | { phase: 'emergency-launch'; channel: string; message: string }
  | { phase: 'error'; channel: string; message: string };

export { runningChannel };

export function isBusy(
  state: SurfState,
): state is Extract<SurfState, { phase: 'checking' | 'downloading' | 'reloading' }> {
  return state.phase === 'checking' || state.phase === 'downloading' || state.phase === 'reloading';
}

function restoreRunningChannel(): void {
  const override = runningChannel ? { 'expo-channel-name': runningChannel } : null;
  Updates.setUpdateRequestHeadersOverride(override);
}

async function runSurfTo(target: string, emit: (state: SurfState) => void): Promise<void> {
  if (!canRunUpdateActions) {
    emit({ phase: 'error', channel: target, message: unavailableActionsMessage() });
    return;
  }

  try {
    Updates.setUpdateRequestHeadersOverride({ 'expo-channel-name': target });
    emit({ phase: 'checking', channel: target });
    const check = await Updates.checkForUpdateAsync();

    if (!check.isAvailable && !check.isRollBackToEmbedded) {
      restoreRunningChannel();

      // After reloadAsync, iOS can deliver the same initial deep link again. Landing here
      // instead of reloading stops that pass from looping.
      if (target === Updates.channel) {
        emit({ phase: 'up-to-date', channel: target });
        return;
      }

      const reason = describeNotAvailable(check.reason);
      emit({
        phase: 'no-update',
        channel: target,
        message: `${reason} The app stays on "${runningChannel ?? 'its build'}".`,
      });
      return;
    }

    emit({ phase: 'downloading', channel: target });
    await Updates.fetchUpdateAsync();

    if (Updates.isEmergencyLaunch) {
      emit({
        phase: 'emergency-launch',
        channel: target,
        message: 'This launch fell back to the embedded bundle, so reload cannot work. Close and reopen the app to finish.',
      });
      return;
    }

    emit({ phase: 'reloading', channel: target });
    await reloadApp();
  } catch (error) {
    restoreRunningChannel();
    emit({ phase: 'error', channel: target, message: describeError(error) });
  }
}

async function runResetToBuildChannel(emit: (state: SurfState) => void): Promise<void> {
  const label = "the build's own channel";
  if (!canRunUpdateActions) {
    emit({ phase: 'error', channel: label, message: unavailableActionsMessage() });
    return;
  }

  try {
    Updates.setUpdateRequestHeadersOverride(null);
    emit({ phase: 'checking', channel: label, reset: true });
    const check = await Updates.checkForUpdateAsync();

    if (check.isAvailable || check.isRollBackToEmbedded) {
      emit({ phase: 'downloading', channel: label, reset: true });
      await Updates.fetchUpdateAsync();
    }

    if (Updates.isEmergencyLaunch) {
      emit({
        phase: 'emergency-launch',
        channel: label,
        message: 'This launch fell back to the embedded bundle, so reload cannot work. Close and reopen the app to finish.',
      });
      return;
    }

    // Leaving an overridden channel must reload even with nothing new to download so the cleared
    // override takes effect on the build's own channel.
    emit({ phase: 'reloading', channel: label, reset: true });
    await reloadApp();
  } catch (error) {
    emit({ phase: 'error', channel: label, message: describeError(error) });
  }
}

export function useChannelSurf() {
  const [state, setState] = useState<SurfState>({ phase: 'idle' });
  const inFlight = useRef(false);

  const surfTo = useCallback((channel: string) => {
    if (inFlight.current) return;
    inFlight.current = true;
    runSurfTo(channel, setState).finally(() => {
      inFlight.current = false;
    });
  }, []);

  const resetToBuildChannel = useCallback(() => {
    if (inFlight.current) return;
    inFlight.current = true;
    runResetToBuildChannel(setState).finally(() => {
      inFlight.current = false;
    });
  }, []);

  const surfDeepLink = useCallback(
    (channel: ChannelName) => {
      if (channel === BUILD_CHANNEL && Updates.channel !== BUILD_CHANNEL) {
        resetToBuildChannel();
      } else {
        surfTo(channel);
      }
    },
    [resetToBuildChannel, surfTo],
  );

  const clearState = useCallback(() => {
    if (!inFlight.current) {
      setState({ phase: 'idle' });
    }
  }, []);

  const pendingChannel = isBusy(state) ? state.channel : null;

  return {
    state,
    pendingChannel,
    surfTo,
    resetToBuildChannel,
    surfDeepLink,
    clearState,
  };
}

export function describeSurf(state: SurfState): string | null {
  switch (state.phase) {
    case 'idle':
      return null;
    case 'checking':
      return state.reset
        ? "Checking the build's own channel for an update…"
        : `Checking ${state.channel} for an update…`;
    case 'downloading':
      return state.reset
        ? "Downloading the build channel's latest update…"
        : `Downloading the latest ${state.channel} update…`;
    case 'reloading':
      return state.reset
        ? "Reloading into the build's own channel…"
        : `Reloading into ${state.channel}…`;
    case 'up-to-date':
      return `Already running the latest ${state.channel} update.`;
    case 'no-update':
    case 'emergency-launch':
    case 'error':
      return state.message;
  }
}
