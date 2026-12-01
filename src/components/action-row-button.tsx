import { Button } from '@expo/ui';
import type { ReactNode } from 'react';

import { compactButtonModifiers } from '@/components/row-hit-modifiers';

export type ActionRowButtonProps = {
  children: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
  accessibilityLabel?: string;
  compact?: boolean;
};

export function ActionRowButton({
  children,
  onPress,
  disabled,
  testID,
  accessibilityLabel,
  compact,
}: ActionRowButtonProps) {
  return (
    <Button
      variant="text"
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      modifiers={compact ? compactButtonModifiers(accessibilityLabel) : undefined}
    >
      {children}
    </Button>
  );
}
