import type { RowProps, TextProps } from '@expo/ui';
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';

export const fullRowWidthStyle: RowProps['style'] = undefined;
export const fullRowWidthModifiers = [fillMaxWidth()];
export const fullRowHitModifiers = [fillMaxWidth()];
export const multilineTextModifiers: TextProps['modifiers'] = undefined;
