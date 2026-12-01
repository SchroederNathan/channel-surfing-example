/// <reference types="node" />
import { equal } from 'node:assert/strict';
import { test } from 'node:test';

import {
  describeError,
  describeNotAvailable,
  describeRuntimePolicy,
  describeSource,
  formatManifest,
  orNone,
} from './describe.ts';

test('describes every UpdateCheckResultNotAvailableReason', () => {
  equal(
    describeNotAvailable('noUpdateAvailableOnServer'),
    'The channel has no newer update for this platform and runtime version.',
  );
  equal(
    describeNotAvailable('updateRejectedBySelectionPolicy'),
    'The channel has an update, but it does not match this build.',
  );
  equal(
    describeNotAvailable('updatePreviouslyFailed'),
    'The newest update on the channel failed to launch on this device before.',
  );
  equal(
    describeNotAvailable('rollbackRejectedBySelectionPolicy'),
    'The channel has a rollback that does not match this build.',
  );
  equal(
    describeNotAvailable('rollbackNoEmbeddedConfiguration'),
    'The channel has a rollback, but this build has no embedded update.',
  );
  equal(describeNotAvailable(undefined), 'No update to load.');
});

test('describes the running bundle source accurately', () => {
  equal(describeSource({ isEmbeddedLaunch: true, updateId: null }, false, true), 'Dev server bundle');
  equal(describeSource({ isEmbeddedLaunch: false, updateId: 'dev-uuid' }, true, true), 'Dev server bundle');
  equal(describeSource({ isEmbeddedLaunch: true, updateId: 'abc' }, true, false), 'Embedded in the build');
  equal(describeSource({ isEmbeddedLaunch: false, updateId: 'abc' }, false, false), 'Embedded in the build');
  equal(describeSource({ isEmbeddedLaunch: false, updateId: 'abc' }, true, false), 'Downloaded update');
});

test('describes runtime policies and fallback values', () => {
  equal(
    describeRuntimePolicy('appVersion'),
    'The runtime version follows the app version, so every build of one app version shares it.',
  );
  equal(
    describeRuntimePolicy('fingerprint'),
    'The runtime version is a hash of the native state, so an update only reaches a build made from the same native code.',
  );
  equal(
    describeRuntimePolicy(undefined),
    'The runtime version is set by hand. An update only reaches a build with exactly this runtime version.',
  );
  equal(describeError(new Error('boom')), 'boom');
  equal(
    describeError(
      new Error("Call to function 'ExpoUpdates.checkForUpdateAsync' has been rejected.\n→ Caused by: HTTP 404: No channel"),
    ),
    'HTTP 404: No channel',
  );
  equal(describeError('oops'), 'oops');
  equal(orNone(null), 'None');
  equal(orNone(''), 'None');
  equal(orNone('production'), 'production');
  equal(formatManifest(null), 'None');
  equal(formatManifest({ id: '1' }), '{\n  "id": "1"\n}');
});
