import { Column, Icon, Row, Spacer, Text, type IconProps } from '@expo/ui';

import { ActionRowButton } from '@/components/action-row-button';
import {
  fullRowHitModifiers,
  fullRowWidthModifiers,
  fullRowWidthStyle,
  testIdModifiers,
} from '@/components/row-hit-modifiers';
import { AppIcons } from '@/constants/icons';
import { useCopy } from '@/hooks/use-copy';
import { monoFont, spacing, useUiColors } from '@/theme';

export const DEFAULT_ICON_SLOT_WIDTH = 24;

export function LeadingIconSlot({
  name,
  size = 18,
  color,
  width = DEFAULT_ICON_SLOT_WIDTH,
}: {
  name: IconProps['name'];
  size?: number;
  color: string;
  width?: number;
}) {
  return (
    <Row alignment="center" style={{ width }}>
      <Spacer flexible />
      <Icon name={name} size={size} color={color} />
      <Spacer flexible />
    </Row>
  );
}

export function KeyValueRow({
  label,
  value,
  mono,
  valueColor,
  testID,
  onInfo,
}: {
  label: string;
  value: string;
  mono?: boolean;
  valueColor?: string;
  testID?: string;
  onInfo?: () => void;
}) {
  const ui = useUiColors();

  return (
    <Row
      alignment="center"
      spacing={spacing.sm}
      style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
      modifiers={fullRowWidthModifiers}
    >
      <Text textStyle={{ color: ui.label, fontSize: 15 }}>{label}</Text>
      {onInfo ? (
        <ActionRowButton
          compact
          onPress={onInfo}
          testID={`${label.toLowerCase().replaceAll(' ', '-')}-info`}
          accessibilityLabel={`About ${label.toLowerCase()}`}
        >
          <Icon name={AppIcons.info} size={16} color={ui.tint} />
        </ActionRowButton>
      ) : null}
      <Spacer flexible />
      <Text
        testID={testID}
        modifiers={testIdModifiers(testID)}
        numberOfLines={1}
        textStyle={{
          color: valueColor ?? ui.secondaryLabel,
          fontSize: mono ? 13 : 15,
          fontFamily: mono ? monoFont : undefined,
          textAlign: 'right',
        }}
      >
        {value}
      </Text>
    </Row>
  );
}

export function CopyableRow({
  label,
  value,
  mono,
  copyable,
  color,
  numberOfLines = 2,
  testID,
}: {
  label: string;
  value: string;
  mono?: boolean;
  copyable?: boolean;
  color?: string;
  numberOfLines?: number;
  testID?: string;
}) {
  const ui = useUiColors();
  const { copied, copy } = useCopy();

  return (
    <Column
      alignment="start"
      spacing={spacing.xs}
      style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
      modifiers={fullRowWidthModifiers}
    >
      <Row
        alignment="center"
        spacing={spacing.sm}
        style={fullRowWidthStyle}
        modifiers={fullRowWidthModifiers}
      >
        <Text numberOfLines={1} textStyle={{ color: ui.label, fontSize: 15 }}>
          {label}
        </Text>
        <Spacer flexible />
        {copyable ? (
          <ActionRowButton
            compact
            onPress={() => copy(value)}
            accessibilityLabel={copied ? `${label} copied` : `Copy ${label.toLowerCase()}`}
          >
            <Row alignment="center" spacing={spacing.xs}>
              <Icon name={copied ? AppIcons.copied : AppIcons.copy} size={13} color={ui.tint} />
              <Text textStyle={{ color: ui.tint, fontSize: 14, fontWeight: '500' }}>
                {copied ? 'Copied' : 'Copy'}
              </Text>
            </Row>
          </ActionRowButton>
        ) : null}
      </Row>
      <Text
        testID={testID}
        modifiers={testIdModifiers(testID)}
        numberOfLines={numberOfLines}
        textStyle={{
          color: color ?? ui.secondaryLabel,
          fontSize: 13,
          fontFamily: mono ? monoFont : undefined,
        }}
      >
        {value}
      </Text>
    </Column>
  );
}

export function NativeActionRow({
  icon,
  iconSize = 18,
  iconSlotWidth = DEFAULT_ICON_SLOT_WIDTH,
  label,
  detail,
  disabled,
  destructive,
  accentColor,
  testID,
  onPress,
}: {
  icon?: IconProps['name'];
  iconSize?: number;
  iconSlotWidth?: number;
  label: string;
  detail?: string;
  disabled?: boolean;
  destructive?: boolean;
  accentColor?: string;
  testID?: string;
  onPress: () => void;
}) {
  const ui = useUiColors();
  const activeColor = destructive ? ui.destructive : (accentColor ?? ui.tint);
  const resolvedColor = disabled ? ui.tertiaryLabel : activeColor;

  return (
    <ActionRowButton disabled={disabled} onPress={onPress} testID={testID}>
      <Row
        alignment="center"
        spacing={spacing.control}
        style={{ ...fullRowWidthStyle, paddingVertical: spacing.xs }}
        modifiers={fullRowHitModifiers}
      >
        {icon ? (
          <LeadingIconSlot name={icon} size={iconSize} color={resolvedColor} width={iconSlotWidth} />
        ) : null}
        <Text numberOfLines={1} textStyle={{ color: resolvedColor, fontSize: 16, fontWeight: '500' }}>
          {label}
        </Text>
        <Spacer flexible />
        {detail ? (
          <Text numberOfLines={1} textStyle={{ color: ui.secondaryLabel, fontSize: 15 }}>
            {detail}
          </Text>
        ) : null}
      </Row>
    </ActionRowButton>
  );
}
