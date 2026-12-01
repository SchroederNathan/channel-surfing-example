export function describeError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  // Android Expo Modules wrap native errors with "Call to function '...' has been rejected.\n→ Caused by: ...".
  const causedBy = raw.indexOf('→ Caused by:');
  if (causedBy !== -1) {
    const unwrapped = raw.slice(causedBy + '→ Caused by:'.length).trim();
    if (unwrapped.length > 0) return unwrapped;
  }
  return raw;
}

export function describeNotAvailable(reason?: string): string {
  switch (reason) {
    case 'noUpdateAvailableOnServer':
      return 'The channel has no newer update for this platform and runtime version.';
    case 'updateRejectedBySelectionPolicy':
      return 'The channel has an update, but it does not match this build.';
    case 'updatePreviouslyFailed':
      return 'The newest update on the channel failed to launch on this device before.';
    case 'rollbackRejectedBySelectionPolicy':
      return 'The channel has a rollback that does not match this build.';
    case 'rollbackNoEmbeddedConfiguration':
      return 'The channel has a rollback, but this build has no embedded update.';
    default:
      return 'No update to load.';
  }
}

export function describeSource(
  currentlyRunning: { isEmbeddedLaunch: boolean; updateId?: string | null },
  isEnabled: boolean,
  isDev: boolean,
): string {
  if (isDev) {
    return 'Dev server bundle';
  }
  if (!isEnabled || currentlyRunning.isEmbeddedLaunch) {
    return 'Embedded in the build';
  }
  return 'Downloaded update';
}

export function describeRuntimePolicy(policy?: string): string {
  switch (policy) {
    case 'fingerprint':
      return 'The runtime version is a hash of the native state, so an update only reaches a build made from the same native code.';
    case 'appVersion':
      return 'The runtime version follows the app version, so every build of one app version shares it.';
    case 'sdkVersion':
      return 'The runtime version follows the Expo SDK major version.';
    case 'nativeVersion':
      return 'The runtime version follows the native version string.';
    default:
      return 'The runtime version is set by hand. An update only reaches a build with exactly this runtime version.';
  }
}

export function formatDate(date?: Date | null): string {
  return date ? date.toLocaleString() : 'None';
}

export function formatManifest(manifest: unknown): string {
  return manifest ? JSON.stringify(manifest, null, 2) : 'None';
}

export function orNone(value?: string | null): string {
  return value || 'None';
}
