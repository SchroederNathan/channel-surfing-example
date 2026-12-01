import { TextButton } from '@expo/ui/jetpack-compose';
import {
  defaultMinSize,
  fillMaxWidth,
  semantics,
  testID as testIDModifier,
} from '@expo/ui/jetpack-compose/modifiers';

import type { ActionRowButtonProps } from '@/components/action-row-button';

// On Android, Material 3 TextButton defaults to 12dp horizontal content padding,
// which indents action rows relative to static rows inside FieldGroup.Section.
// Zeroing horizontal contentPadding on full-width rows aligns icons and text flush.
export function ActionRowButton({
  children,
  onPress,
  disabled,
  testID,
  accessibilityLabel,
  compact,
}: ActionRowButtonProps) {
  return (
    <TextButton
      enabled={!disabled}
      onClick={disabled ? undefined : onPress}
      contentPadding={
        compact
          ? { start: 8, top: 6, end: 8, bottom: 6 }
          : { start: 0, top: 4, end: 0, bottom: 4 }
      }
      modifiers={[
        ...(compact ? [defaultMinSize({ minWidth: 44, minHeight: 44 })] : [fillMaxWidth()]),
        ...(testID ? [testIDModifier(testID)] : []),
        ...(accessibilityLabel ? [semantics({ contentDescription: accessibilityLabel })] : []),
      ]}
    >
      {children}
    </TextButton>
  );
}
