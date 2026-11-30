import { Color } from 'expo-router';
import { Platform, useColorScheme } from 'react-native';

export type Variant = 'production' | 'pr';

// Platform-native semantic colors for React Native views.
export const colors = {
  label: Platform.select({
    ios: Color.ios.label,
    android: Color.android.dynamic.onSurface,
    default: '#111111',
  })!,
  secondaryLabel: Platform.select({
    ios: Color.ios.secondaryLabel,
    android: Color.android.dynamic.onSurfaceVariant,
    default: '#636366',
  })!,
  tertiaryLabel: Platform.select({
    ios: Color.ios.tertiaryLabel,
    android: Color.android.dynamic.outline,
    default: '#8E8E93',
  })!,
  separator: Platform.select({
    ios: Color.ios.separator,
    android: Color.android.dynamic.outlineVariant,
    default: '#D1D1D6',
  })!,
  systemBackground: Platform.select({
    ios: Color.ios.systemBackground,
    android: Color.android.dynamic.surface,
    default: '#FFFFFF',
  })!,
  secondaryBackground: Platform.select({
    ios: Color.ios.secondarySystemBackground,
    android: Color.android.dynamic.surfaceContainer,
    default: '#F2F2F7',
  })!,
  groupedBackground: Platform.select({
    ios: Color.ios.systemGroupedBackground,
    android: Color.android.dynamic.surfaceContainerLow,
    default: '#F2F2F7',
  })!,
  cellBackground: Platform.select({
    ios: Color.ios.secondarySystemGroupedBackground,
    android: Color.android.dynamic.surfaceContainerLowest,
    default: '#FFFFFF',
  })!,
  fill: Platform.select({
    ios: Color.ios.tertiarySystemFill,
    android: Color.android.dynamic.surfaceContainerHigh,
    default: '#E5E5EA',
  })!,
  tint: Platform.select({
    ios: Color.ios.systemBlue,
    android: Color.android.dynamic.primary,
    default: '#007AFF',
  })!,
  destructive: Platform.select({
    ios: Color.ios.systemRed,
    android: Color.android.dynamic.error,
    default: '#FF3B30',
  })!,
  success: Platform.select({
    ios: Color.ios.systemGreen,
    default: '#34C759',
  })!,
  warning: Platform.select({
    ios: Color.ios.systemOrange,
    default: '#FF9500',
  })!,
  onAccent: '#FFFFFF',
};

// Concrete hex tokens for native @expo/ui (SwiftUI / Jetpack Compose) modifiers,
// which expect resolved string colors rather than opaque PlatformColor values.
const uiPalettes = {
  light: {
    label: '#111111',
    secondaryLabel: '#636366',
    tertiaryLabel: '#8E8E93',
    tint: '#007AFF',
    destructive: '#D92D20',
    success: '#1E8E3E',
    warning: '#C25E00',
    productionAccent: '#007AFF',
    productionSoft: '#E8F3FF',
    productionSurface: '#0B63CE',
    prAccent: '#D9480F',
    prSoft: '#FFF0EA',
    prSurface: '#C9440D',
    inputBackground: '#F2F2F7',
    inputBorder: '#D1D1D6',
    cardBackground: '#FFFFFF',
    groupedBackground: '#F2F2F7',
    onAccent: '#FFFFFF',
  },
  dark: {
    label: '#F2F2F7',
    secondaryLabel: '#98989F',
    tertiaryLabel: '#636366',
    tint: '#0A84FF',
    destructive: '#FF453A',
    success: '#30D158',
    warning: '#FF9F0A',
    productionAccent: '#0A84FF',
    productionSoft: '#0F2744',
    productionSurface: '#0E4D9C',
    prAccent: '#FF6B35',
    prSoft: '#3B1E12',
    prSurface: '#B83D0B',
    inputBackground: '#2C2C2E',
    inputBorder: '#3A3A3C',
    cardBackground: '#1C1C1E',
    groupedBackground: '#000000',
    onAccent: '#FFFFFF',
  },
} as const;

export type UiPalette = (typeof uiPalettes)['light'] | (typeof uiPalettes)['dark'];

export function useUiColors(): UiPalette {
  const scheme = useColorScheme();
  return uiPalettes[scheme === 'dark' ? 'dark' : 'light'];
}

export function variantAccent(variant: Variant, ui: UiPalette): {
  accent: string;
  soft: string;
  surface: string;
} {
  return variant === 'pr'
    ? { accent: ui.prAccent, soft: ui.prSoft, surface: ui.prSurface }
    : { accent: ui.productionAccent, soft: ui.productionSoft, surface: ui.productionSurface };
}
