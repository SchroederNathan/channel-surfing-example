import * as Updates from 'expo-updates';
import { useCallback, useRef, useState } from 'react';

import type { ChannelName } from '@/channel-surfing/channel';
import { describeError, describeNotAvailable } from '@/channel-surfing/describe';
import {
  canRunUpdateActions,
  embeddedChannel,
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

export { embeddedChannel, runningChannel };

export function isBusy(
  state: SurfState,
): state is Extract<SurfState, { phase: 'checking' | 'downloading' | 'reloading' }> {
  return state.phase === 'checking' || state.phase === 'downloading' || state.phase === 'reloading';
}

function restoreRunningChannel(): void {
  const override =
    runningChannel && runningChannel !== embeddedChannel
      ? { 'expo-channel-name': runningChannel }
      : null;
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
  const label = embeddedChannel;
  if (!canRunUpdateActions) {
    emit({ phase: 'error', channel: label, message: unavailableActionsMessage() });
    return;
  }

  const leavingOverride = runningChannel !== null && runningChannel !== embeddedChannel;

  try {
    Updates.setUpdateRequestHeadersOverride(null);
    emit({ phase: 'checking', channel: label, reset: true });

    try {
      const check = await Updates.checkForUpdateAsync();
      if (check.isAvailable || check.isRollBackToEmbedded) {
        emit({ phase: 'downloading', channel: label, reset: true });
        await Updates.fetchUpdateAsync();
      }
    } catch (networkError) {
      // If leaving an overridden PR channel while offline, still reload onto the cleared
      // override so the user is never trapped on a PR preview without network access.
      if (!leavingOverride) {
        throw networkError;
      }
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
    restoreRunningChannel();
    emit({ phase: 'error', channel: label, message: describeError(error) });
  }
}

export function useChannelSurf() {
  const [state, setState] = useState<SurfState>({ phase: 'idle' });
  const inFlight = useRef(false);
  const queuedDeepLink = useRef<ChannelName | null>(null);

  const runTask = useCallback((initialTask: () => Promise<void>) => {
    if (inFlight.current) return false;
    inFlight.current = true;
    (async () => {
      try {
        await initialTask();
        while (queuedDeepLink.current) {
          const next = queuedDeepLink.current;
          queuedDeepLink.current = null;
          if (next === embeddedChannel && Updates.channel !== embeddedChannel) {
            await runResetToBuildChannel(setState);
          } else {
            await runSurfTo(next, setState);
          }
        }
      } finally {
        inFlight.current = false;
      }
    })();
    return true;
  }, []);

  const resetToBuildChannel = useCallback(() => {
    runTask(() => runResetToBuildChannel(setState));
  }, [runTask]);

  const surfTo = useCallback(
    (channel: string) => {
      if (channel === embeddedChannel && Updates.channel !== embeddedChannel) {
        resetToBuildChannel();
      } else {
        runTask(() => runSurfTo(channel, setState));
      }
    },
    [resetToBuildChannel, runTask],
  );

  const surfDeepLink = useCallback(
    (channel: ChannelName) => {
      if (inFlight.current) {
        queuedDeepLink.current = channel;
        return;
      }
      surfTo(channel);
    },
    [surfTo],
  );

  const clearState = useCallback(() => {
    if (!inFlight.current) {
      queuedDeepLink.current = null;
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
