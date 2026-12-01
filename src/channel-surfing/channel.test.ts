/// <reference types="node" />
import { test } from 'node:test';
import { deepEqual, equal, ok } from 'node:assert/strict';
import {
  BUILD_CHANNEL,
  orderChannels,
  parseChannelName,
  parsePrInput,
  prChannel,
  surfLink,
  tagInitialSurfPath,
} from './channel.ts';

test('accepts production and pr-<positive integer>', () => {
  for (const name of ['production', 'pr-1', 'pr-12', 'pr-9999999']) {
    equal(parseChannelName(name), name);
  }
});

test('rejects anything outside the allowlist', () => {
  const rejected: unknown[] = [
    '',
    'pr-0',
    'pr-01',
    'pr-abc',
    'pr-',
    'PR-1',
    'Production',
    'pr-1; rm',
    'pr-1\n',
    ' pr-1',
    'pr-12345678',
    'staging',
    'main',
    12,
    null,
    undefined,
    ['pr-1'],
    { channel: 'pr-1' },
  ];
  for (const raw of rejected) {
    equal(parseChannelName(raw), null, `expected ${JSON.stringify(raw)} to be rejected`);
  }
});

test('builds PR channels only from positive integers', () => {
  equal(prChannel(42), 'pr-42');
  equal(prChannel(0), null);
  equal(prChannel(-3), null);
  equal(prChannel(1.5), null);
  equal(prChannel(Number.NaN), null);
});

test('parses typed or pasted PR numbers cleanly', () => {
  equal(parsePrInput('42'), 'pr-42');
  equal(parsePrInput(' 07 '), 'pr-7');
  equal(parsePrInput('#12'), 'pr-12');
  equal(parsePrInput('pr-9'), 'pr-9');
  equal(parsePrInput('PR-15'), 'pr-15');
  for (const bad of ['', '0', '-3', 'abc', 'pr-0', '12345678', 'production']) {
    equal(parsePrInput(bad), null, `expected ${JSON.stringify(bad)} to be rejected`);
  }
});

test('build channel is production', () => {
  equal(BUILD_CHANNEL, 'production');
});

test('surf link deep-links into the surf route', () => {
  const channel = parseChannelName('pr-12');
  ok(channel);
  equal(surfLink(channel), 'channelsurfing://surf?channel=pr-12');
  equal(surfLink(BUILD_CHANNEL), 'channelsurfing://surf?channel=production');
});

test('tags only the initial surf link and preserves fragments without double-tagging', () => {
  equal(tagInitialSurfPath('channelsurfing://surf?channel=pr-1', true), 'channelsurfing://surf?channel=pr-1&launch=1');
  equal(tagInitialSurfPath('channelsurfing:///surf?channel=pr-1', true), 'channelsurfing:///surf?channel=pr-1&launch=1');
  equal(tagInitialSurfPath('/surf?channel=pr-2', true), '/surf?channel=pr-2&launch=1');
  equal(
    tagInitialSurfPath('channelsurfing://surf?channel=pr-1#section', true),
    'channelsurfing://surf?channel=pr-1&launch=1#section',
  );
  equal(
    tagInitialSurfPath('channelsurfing://surf#section', true),
    'channelsurfing://surf?launch=1#section',
  );
  equal(
    tagInitialSurfPath('channelsurfing://surf?channel=pr-1&launch=1', true),
    'channelsurfing://surf?channel=pr-1&launch=1',
  );
  equal(tagInitialSurfPath('channelsurfing://surf?channel=pr-1', false), 'channelsurfing://surf?channel=pr-1');
  equal(tagInitialSurfPath('channelsurfing://remote', true), 'channelsurfing://remote');
  equal(tagInitialSurfPath('channelsurfing://surfboard', true), 'channelsurfing://surfboard');
});

test('orders channels with the active channel first and deduplicates the rest', () => {
  deepEqual(orderChannels(['pr-12', 'production', 'pr-2', 'pr-12'], 'pr-2'), ['pr-2', 'pr-12', 'production']);
  deepEqual(orderChannels(['pr-12', 'production'], 'e2e'), ['e2e', 'pr-12', 'production']);
  deepEqual(orderChannels(['pr-12', 'production'], null), ['pr-12', 'production']);
  deepEqual(orderChannels([], 'production'), ['production']);
});
