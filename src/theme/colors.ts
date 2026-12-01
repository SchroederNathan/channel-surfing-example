import { Color } from 'expo-router';
import { Platform, useColorScheme, type ColorValue } from 'react-native';

export type Variant = 'production' | 'pr';

export type NativeColors = {
  label: ColorValue;
  secondaryLabel: ColorValue;
  tertiaryLabel: ColorValue;
  separator: ColorValue;
  systemBackground: ColorValue;
  secondaryBackground: ColorValue;
  groupedBackground: ColorValue;
  cellBackground: ColorValue;
  fill: ColorValue;
  tint: ColorValue;
  destructive: ColorValue;
  success: ColorValue;
  warning: ColorValue;
  onAccent: string;
};

// Evaluate Android's dynamic Material 3 colors on demand rather than at module load,
// because Color.android.dynamic.* reads Appearance.getColorScheme() when accessed.
function resolveNativeColors(scheme: 'light' | 'dark'): NativeColors {
  const fallback = uiPalettes[scheme];
  return {
    label: Platform.select({
      ios: Color.ios.label,
      android: Color.android.dynamic.onSurface,
      default: fallback.label,
    })!,
    secondaryLabel: Platform.select({
      ios: Color.ios.secondaryLabel,
      android: Color.android.dynamic.onSurfaceVariant,
      default: fallback.secondaryLabel,
    })!,
    tertiaryLabel: Platform.select({
      ios: Color.ios.tertiaryLabel,
      android: Color.android.dynamic.outline,
      default: fallback.tertiaryLabel,
    })!,
    separator: Platform.select({
      ios: Color.ios.separator,
      android: Color.android.dynamic.outlineVariant,
      default: fallback.inputBorder,
    })!,
    systemBackground: Platform.select({
      ios: Color.ios.systemBackground,
      android: Color.android.dynamic.surface,
      default: fallback.cardBackground,
    })!,
    secondaryBackground: Platform.select({
      ios: Color.ios.secondarySystemBackground,
      android: Color.android.dynamic.surfaceContainer,
      default: fallback.groupedBackground,
    })!,
    groupedBackground: Platform.select({
      ios: Color.ios.systemGroupedBackground,
      android: Color.android.dynamic.surface,
      default: fallback.groupedBackground,
    })!,
    cellBackground: Platform.select({
      ios: Color.ios.secondarySystemGroupedBackground,
      android: Color.android.dynamic.surfaceContainer,
      default: fallback.cardBackground,
    })!,
    fill: Platform.select({
      ios: Color.ios.tertiarySystemFill,
      android: Color.android.dynamic.surfaceContainerHigh,
      default: fallback.inputBackground,
    })!,
    tint: Platform.select({
      ios: Color.ios.systemBlue,
      android: Color.android.dynamic.primary,
      default: fallback.tint,
    })!,
    destructive: Platform.select({
      ios: Color.ios.systemRed,
      android: Color.android.dynamic.error,
      default: fallback.destructive,
    })!,
    success: Platform.select({
      ios: Color.ios.systemGreen,
      default: fallback.success,
    })!,
    warning: Platform.select({
      ios: Color.ios.systemOrange,
      default: fallback.warning,
    })!,
    onAccent: fallback.onAccent,
  };
}

// Concrete hex tokens for native @expo/ui (SwiftUI / Jetpack Compose) modifiers,
// which expect resolved string colors rather than opaque PlatformColor values.
const uiPalettes = {
  light: {
    label: '#111111',
    secondaryLabel: '#555558',
    tertiaryLabel: '#76767A',
    tint: '#0062CC',
    destructive: '#C92A2A',
    success: '#1E8E3E',
    warning: '#9E4A00',
    productionAccent: '#0062CC',
    productionSoft: '#E8F3FF',
    productionSurface: '#0B63CE',
    prAccent: '#C23B0A',
    prSoft: '#FFF0EA',
    prSurface: '#B8360A',
    inputBackground: '#F2F2F7',
    inputBorder: '#D1D1D6',
    cardBackground: '#FFFFFF',
    groupedBackground: '#F2F2F7',
    onAccent: '#FFFFFF',
  },
  dark: {
    label: '#F2F2F7',
    secondaryLabel: '#A1A1A8',
    tertiaryLabel: '#7C7C82',
    tint: '#4DA3FF',
    destructive: '#FF6961',
    success: '#30D158',
    warning: '#FF9F0A',
    productionAccent: '#4DA3FF',
    productionSoft: '#0F2744',
    productionSurface: '#0E4D9C',
    prAccent: '#FF7849',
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

export function useResolvedColorScheme(): 'light' | 'dark' {
  return useColorScheme() === 'dark' ? 'dark' : 'light';
}

export function useColors(): NativeColors {
  const scheme = useResolvedColorScheme();
  return resolveNativeColors(scheme);
}

export function useUiColors(): UiPalette {
  const scheme = useResolvedColorScheme();
  return uiPalettes[scheme];
}

export function variantAccent(
  variant: Variant,
  ui: UiPalette,
): {
  accent: string;
  soft: string;
  surface: string;
} {
  return variant === 'pr'
    ? { accent: ui.prAccent, soft: ui.prSoft, surface: ui.prSurface }
    : { accent: ui.productionAccent, soft: ui.productionSoft, surface: ui.productionSurface };
}
