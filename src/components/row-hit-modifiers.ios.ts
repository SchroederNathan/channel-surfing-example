import type { ButtonProps, FieldGroupProps, RowProps, TextInputProps, TextProps } from '@expo/ui';
import {
  accessibilityIdentifier,
  accessibilityLabel,
  contentShape,
  fixedSize,
  frame,
  scrollDismissesKeyboard,
  shapes,
} from '@expo/ui/swift-ui/modifiers';

// On iOS, omitting percentage width inside Form/Section/DisclosureGroup lets SwiftUI
// propagate the real row width proposal so flexible Spacers stretch edge-to-edge.
export const fullRowWidthStyle: RowProps['style'] = undefined;
export const fullRowWidthModifiers: RowProps['modifiers'] = undefined;
export const fullRowHitModifiers: RowProps['modifiers'] = [contentShape(shapes.rectangle())];
export const flexibleRowItemModifiers: RowProps['modifiers'] = undefined;
export const fieldGroupModifiers: FieldGroupProps['modifiers'] = [
  scrollDismissesKeyboard('interactively'),
];
export const multilineTextModifiers: TextProps['modifiers'] = [fixedSize({ vertical: true })];
export const filledButtonModifiers: ButtonProps['modifiers'] = [frame({ minHeight: 44 })];

export function textInputModifiers(_label: string): TextInputProps['modifiers'] {
  return undefined;
}

export function compactButtonModifiers(label?: string): ButtonProps['modifiers'] {
  return [
    frame({ minWidth: 44, minHeight: 44 }),
    contentShape(shapes.rectangle()),
    ...(label ? [accessibilityLabel(label)] : []),
  ];
}

// @expo/ui registers SwiftUI TextView directly without UIBaseView, so its testID prop
// is not applied natively; forward it via the accessibilityIdentifier modifier.
export function testIdModifiers(id?: string): TextProps['modifiers'] {
  return id ? [accessibilityIdentifier(id)] : undefined;
}
