import type { ButtonProps, FieldGroupProps, RowProps, TextInputProps, TextProps } from '@expo/ui';

export const fullRowWidthStyle: RowProps['style'] = { width: '100%' };
export const fullRowWidthModifiers: RowProps['modifiers'] = undefined;
export const fullRowHitModifiers: RowProps['modifiers'] = undefined;
export const flexibleRowItemModifiers: RowProps['modifiers'] = undefined;
export const fieldGroupModifiers: FieldGroupProps['modifiers'] = undefined;
export const multilineTextModifiers: TextProps['modifiers'] = undefined;
export const filledButtonModifiers: ButtonProps['modifiers'] = undefined;

export function textInputModifiers(_label: string): TextInputProps['modifiers'] {
  return undefined;
}

export function compactButtonModifiers(_label?: string): ButtonProps['modifiers'] {
  return undefined;
}

export function testIdModifiers(_id?: string): TextProps['modifiers'] {
  return undefined;
}
