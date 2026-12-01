import type { ButtonProps, FieldGroupProps, RowProps, TextInputProps, TextProps } from '@expo/ui';
import {
  defaultMinSize,
  fillMaxWidth,
  scrollDismissesKeyboard,
  semantics,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';

export const fullRowWidthStyle: RowProps['style'] = undefined;
export const fullRowWidthModifiers: RowProps['modifiers'] = [fillMaxWidth()];
export const fullRowHitModifiers: RowProps['modifiers'] = [fillMaxWidth()];
export const flexibleRowItemModifiers: RowProps['modifiers'] = [weight(1)];
export const fieldGroupModifiers: FieldGroupProps['modifiers'] = [scrollDismissesKeyboard()];
export const multilineTextModifiers: TextProps['modifiers'] = undefined;
export const filledButtonModifiers: ButtonProps['modifiers'] = [defaultMinSize({ minHeight: 44 })];

export function textInputModifiers(label: string): TextInputProps['modifiers'] {
  return [weight(1), semantics({ contentDescription: label })];
}

export function compactButtonModifiers(label?: string): ButtonProps['modifiers'] {
  return [
    defaultMinSize({ minWidth: 44, minHeight: 44 }),
    ...(label ? [semantics({ contentDescription: label })] : []),
  ];
}

export function testIdModifiers(_id?: string): TextProps['modifiers'] {
  return undefined;
}
