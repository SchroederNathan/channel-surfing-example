import { Button, Column, Icon, Row, Spacer, Text, type IconProps } from '@expo/ui';

import { AppIcons } from '@/constants/icons';
import { useCopy } from '@/hooks/use-copy';
import { monoFont, useUiColors } from '@/theme';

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
    <Row alignment="center" spacing={6} style={{ width: '100%' }}>
      <Text textStyle={{ color: ui.label, fontSize: 15 }}>{label}</Text>
      {onInfo ? (
        <Button variant="text" onPress={onInfo} testID={`${label.toLowerCase().replaceAll(' ', '-')}-info`}>
          <Icon name={AppIcons.info} size={15} color={ui.tint} />
        </Button>
      ) : null}
      <Spacer flexible />
      <Text
        testID={testID}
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
  testID,
}: {
  label: string;
  value: string;
  mono?: boolean;
  copyable?: boolean;
  color?: string;
  testID?: string;
}) {
  const ui = useUiColors();
  const { copied, copy } = useCopy();

  return (
    <Column alignment="start" spacing={4} style={{ width: '100%', paddingVertical: 2 }}>
      <Row alignment="center" spacing={8} style={{ width: '100%' }}>
        <Text numberOfLines={1} textStyle={{ color: ui.label, fontSize: 16 }}>
          {label}
        </Text>
        <Spacer flexible />
        {copyable ? (
          <Button variant="text" onPress={() => copy(value)}>
            <Row alignment="center" spacing={4}>
              <Icon name={copied ? AppIcons.copied : AppIcons.copy} size={13} color={ui.tint} />
              <Text textStyle={{ color: ui.tint, fontSize: 14, fontWeight: '500' }}>
                {copied ? 'Copied' : 'Copy'}
              </Text>
            </Row>
          </Button>
        ) : null}
      </Row>
      <Text
        testID={testID}
        numberOfLines={2}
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
  label,
  detail,
  disabled,
  destructive,
  accentColor,
  testID,
  onPress,
}: {
  icon?: IconProps['name'];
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
    <Button variant="text" disabled={disabled} onPress={onPress} testID={testID}>
      <Row alignment="center" spacing={10} style={{ width: '100%' }}>
        {icon ? <Icon name={icon} size={18} color={resolvedColor} /> : null}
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
    </Button>
  );
}
