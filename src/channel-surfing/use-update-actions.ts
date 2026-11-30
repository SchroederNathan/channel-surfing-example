import * as Updates from 'expo-updates';
import { useCallback, useState } from 'react';

import { describeError, describeNotAvailable } from '@/channel-surfing/describe';
import { canRunUpdateActions, reloadApp, unavailableActionsMessage } from '@/channel-surfing/updates';

export type ActionNotice = {
  kind: 'info' | 'error';
  message: string;
};

export function useUpdateActions() {
  const [notice, setNotice] = useState<ActionNotice | null>(null);

  const check = useCallback(async () => {
    if (!canRunUpdateActions) {
      setNotice({ kind: 'error', message: unavailableActionsMessage() });
      return;
    }

    try {
      const checked = await Updates.checkForUpdateAsync();

      if (checked.isRollBackToEmbedded) {
        setNotice({
          kind: 'info',
          message: 'The server sent a rollback. Downloading it returns this app to the embedded bundle.',
        });
        return;
      }

      if (checked.isAvailable) {
        setNotice({
          kind: 'info',
          message: `Update ${checked.manifest.id} is available. Download it to run it.`,
        });
        return;
      }

      setNotice({ kind: 'info', message: describeNotAvailable(checked.reason) });
    } catch (error) {
      setNotice({ kind: 'error', message: describeError(error) });
    }
  }, []);

  const download = useCallback(async () => {
    if (!canRunUpdateActions) {
      setNotice({ kind: 'error', message: unavailableActionsMessage() });
      return;
    }

    try {
      const fetched = await Updates.fetchUpdateAsync();

      if (fetched.isRollBackToEmbedded) {
        setNotice({ kind: 'info', message: 'Rolled back to the embedded bundle. Reload to run it.' });
        return;
      }

      if (fetched.isNew) {
        setNotice({ kind: 'info', message: 'Update downloaded. Reload to run it.' });
        return;
      }

      setNotice({ kind: 'info', message: 'Nothing new to download. This app already runs the newest update.' });
    } catch (error) {
      setNotice({ kind: 'error', message: describeError(error) });
    }
  }, []);

  const reload = useCallback(async () => {
    if (!canRunUpdateActions) {
      setNotice({ kind: 'error', message: unavailableActionsMessage() });
      return;
    }

    if (Updates.isEmergencyLaunch) {
      setNotice({
        kind: 'error',
        message: 'This launch fell back to the embedded bundle, so reload cannot work. Close and reopen the app.',
      });
      return;
    }

    try {
      await reloadApp();
    } catch (error) {
      setNotice({ kind: 'error', message: describeError(error) });
    }
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  return { notice, clearNotice, check, download, reload };
}
