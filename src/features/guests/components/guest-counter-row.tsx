import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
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
  const styles = useStyles();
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
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.counterButton, disabled && styles.disabledButton, pressed && styles.pressedButton]}>
      <Icon source={icon} size={23} color={disabled ? tc.fg.neutral[400] : tc.fg.neutral[900]} />
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  row: {
    height: 74,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: { borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200] },
  copy: { flex: 1, gap: 1 },
  label: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 17,
    lineHeight: 23,
  },
  description: {
    color: tc.fg.neutral[600],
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
    borderColor: tc.bg.neutral[400],
    borderRadius: 17,
  },
  disabledButton: { borderColor: tc.bg.neutral[200] },
  pressedButton: { backgroundColor: tc.bg.neutral[100] },
  value: {
    width: 30,
    textAlign: 'center',
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 17,
    lineHeight: 23,
  },
}));
