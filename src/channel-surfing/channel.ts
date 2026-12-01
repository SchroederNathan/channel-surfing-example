export type ChannelName = string & { readonly __brand: 'ChannelName' };

const CHANNEL_PATTERN = /^(production|pr-[1-9]\d{0,6})$/;

export function parseChannelName(raw: unknown): ChannelName | null {
  return typeof raw === 'string' && CHANNEL_PATTERN.test(raw) ? (raw as ChannelName) : null;
}

export const BUILD_CHANNEL = 'production' as ChannelName;

export function prChannel(prNumber: number): ChannelName | null {
  return parseChannelName(`pr-${prNumber}`);
}

// Accepts a typed or pasted PR number ("42", "#42", "pr-42", "PR-42").
export function parsePrInput(raw: string): ChannelName | null {
  const trimmed = raw.trim();
  const match = /^(?:pr-|#)?(\d+)$/i.exec(trimmed);
  if (!match) return null;
  return prChannel(Number(match[1]));
}

export function surfLink(channel: ChannelName): string {
  return `channelsurfing://surf?channel=${channel}`;
}

export const INITIAL_LAUNCH_PARAM = 'launch';

// The surf route as a full link (channelsurfing://surf?…, channelsurfing:///surf?…) or a path (/surf?…).
const SURF_PATH = /^(?:[a-z][a-z0-9+.-]*:\/\/)?\/?surf(?:[/?#]|$)/i;
const LAUNCH_PARAM_PATTERN = new RegExp(`(?:[?&])${INITIAL_LAUNCH_PARAM}=`);

// Tags the link that cold-started the app. Other paths pass through unchanged.
export function tagInitialSurfPath(path: string, initial: boolean): string {
  if (!initial || !SURF_PATH.test(path)) return path;
  const hashIndex = path.indexOf('#');
  const withoutHash = hashIndex === -1 ? path : path.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : path.slice(hashIndex);
  if (LAUNCH_PARAM_PATTERN.test(withoutHash)) return path;
  const sep = withoutHash.includes('?') ? '&' : '?';
  return `${withoutHash}${sep}${INITIAL_LAUNCH_PARAM}=1${hash}`;
}

export function orderChannels(fetched: readonly string[], first?: string | null): string[] {
  const uniqueOthers = Array.from(new Set(fetched.filter((name) => name && name !== first))).sort((a, b) =>
    a.localeCompare(b),
  );
  return first ? [first, ...uniqueOthers] : uniqueOthers;
}
