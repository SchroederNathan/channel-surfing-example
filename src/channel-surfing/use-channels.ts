import * as Updates from 'expo-updates';
import { useCallback, useEffect, useState } from 'react';

import { orderChannels } from '@/channel-surfing/channel';

export type ChannelListState = 'unconfigured' | 'loading' | 'ready' | 'error';

function resolvePreviewsUrl(): string | null {
  const origin = process.env.EXPO_PUBLIC_PREVIEWS_ORIGIN?.trim().replace(/\/+$/, '');
  if (origin) {
    return `${origin}/api/previews`;
  }
  if (process.env.EXPO_OS === 'web') {
    return '/api/previews';
  }
  return null;
}

async function fetchChannels(url: string): Promise<string[] | null> {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) return null;
    return payload
      .map((entry) => (entry && typeof entry === 'object' && 'name' in entry ? (entry as { name: unknown }).name : null))
      .filter((name): name is string => typeof name === 'string' && name.length > 0);
  } catch {
    return null;
  }
}

export function useChannels(runningChannel: string | null) {
  const endpoint = resolvePreviewsUrl();
  const [fetched, setFetched] = useState<string[]>([]);
  const [state, setState] = useState<ChannelListState>(() => {
    if (!endpoint) return 'unconfigured';
    return Updates.isEnabled ? 'loading' : 'ready';
  });

  const apply = useCallback((result: string[] | null) => {
    if (!result) {
      setState('error');
      return;
    }
    setFetched(result);
    setState('ready');
  }, []);

  const reload = useCallback(async () => {
    if (!endpoint) {
      setState('unconfigured');
      return;
    }
    setState('loading');
    apply(await fetchChannels(endpoint));
  }, [apply, endpoint]);

  useEffect(() => {
    if (!endpoint || !Updates.isEnabled) return;
    let active = true;
    fetchChannels(endpoint).then((result) => {
      if (active) apply(result);
    });
    return () => {
      active = false;
    };
  }, [apply, endpoint]);

  return {
    channels: orderChannels(fetched, runningChannel),
    state,
    isConfigured: endpoint !== null,
    reload,
  };
}
