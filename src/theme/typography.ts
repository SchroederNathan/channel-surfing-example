import { Platform, type TextStyle } from 'react-native';

import { colors } from './colors';

export const monoFont = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const type = {
  largeTitle: { fontSize: 34, fontWeight: '700', lineHeight: 41, color: colors.label },
  title: { fontSize: 22, fontWeight: '700', lineHeight: 28, color: colors.label },
  title3: { fontSize: 20, fontWeight: '600', lineHeight: 25, color: colors.label },
  headline: { fontSize: 17, fontWeight: '600', lineHeight: 22, color: colors.label },
  body: { fontSize: 17, fontWeight: '400', lineHeight: 22, color: colors.label },
  subhead: { fontSize: 15, fontWeight: '400', lineHeight: 20, color: colors.secondaryLabel },
  subheadStrong: { fontSize: 15, fontWeight: '600', lineHeight: 20, color: colors.label },
  footnote: { fontSize: 13, fontWeight: '400', lineHeight: 18, color: colors.secondaryLabel },
  caption: { fontSize: 12, fontWeight: '500', lineHeight: 16, color: colors.secondaryLabel },
} as const satisfies Record<string, TextStyle>;
