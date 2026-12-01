import { Platform, type TextStyle } from 'react-native';

export const monoFont = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const type = {
  largeTitle: { fontSize: 34, fontWeight: '700', lineHeight: 41 },
  title: { fontSize: 22, fontWeight: '700', lineHeight: 28 },
  title3: { fontSize: 20, fontWeight: '600', lineHeight: 25 },
  headline: { fontSize: 17, fontWeight: '600', lineHeight: 22 },
  body: { fontSize: 17, fontWeight: '400', lineHeight: 22 },
  subhead: { fontSize: 15, fontWeight: '400', lineHeight: 20 },
  subheadStrong: { fontSize: 15, fontWeight: '600', lineHeight: 20 },
  footnote: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: '500', lineHeight: 16 },
} as const satisfies Record<string, TextStyle>;
