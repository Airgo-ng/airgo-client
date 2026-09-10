import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type GuestCounterRowProps = {
  label: string;
  description?: string;
  value: number;
  minimum: number;
  maximum: number;
  showDivider?: boolean;
  onChange: (value: number) => void;
};

export function GuestCounterRow({
  description,
  label,
  maximum,
  minimum,
  onChange,
  showDivider = false,
  value,
}: GuestCounterRowProps) {
  const canDecrease = value > minimum;
  const canIncrease = value < maximum;

  return (
    <View style={[styles.row, showDivider && styles.divider]}>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      <View style={styles.controls}>
        <CounterButton
          accessibilityLabel={`Decrease ${label.toLowerCase()}`}
          disabled={!canDecrease}
          icon="minus"
          onPress={() => onChange(value - 1)}
        />
        <Text accessibilityLiveRegion="polite" style={styles.value}>{value}</Text>
        <CounterButton
          accessibilityLabel={`Increase ${label.toLowerCase()}`}
          disabled={!canIncrease}
          icon="plus"
          onPress={() => onChange(value + 1)}
        />
      </View>
    </View>
  );
}

type CounterButtonProps = {
  accessibilityLabel: string;
  disabled: boolean;
  icon: 'minus' | 'plus';
  onPress: () => void;
};

function CounterButton({ accessibilityLabel, disabled, icon, onPress }: CounterButtonProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.counterButton, disabled && styles.disabledButton, pressed && styles.pressedButton]}>
      <Icon source={icon} size={23} color={disabled ? tokens.color.neutral[400] : tokens.color.neutral[900]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 74,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: { borderBottomWidth: 1, borderBottomColor: tokens.color.neutral[200] },
  copy: { flex: 1, gap: 1 },
  label: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 17,
    lineHeight: 23,
  },
  description: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  counterButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: tokens.color.neutral[400],
    borderRadius: 17,
  },
  disabledButton: { borderColor: tokens.color.neutral[200] },
  pressedButton: { backgroundColor: tokens.color.neutral[100] },
  value: {
    width: 30,
    textAlign: 'center',
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 17,
    lineHeight: 23,
  },
});
