import { View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type AmenityItemProps = { icon: string; label: string };

/** Picks an icon for a free-text facility name, matching the Figma facility list. */
export function amenityIcon(label: string): string {
  const text = label.toLowerCase();
  const rules: [RegExp, string][] = [
    [/pool|swim/, 'pool'], [/generator|power|electric/, 'lightning-bolt-outline'],
    [/parking|car park/, 'parking'], [/restaurant|dining|food|breakfast/, 'silverware-fork-knife'],
    [/wi-?fi|internet/, 'wifi'], [/security|guard|cctv/, 'shield-check-outline'],
    [/gym|fitness/, 'dumbbell'], [/air ?con|a\/c|\bac\b/, 'snowflake'], [/kitchen/, 'stove'],
    [/bar|lounge/, 'glass-cocktail'], [/laundry/, 'washing-machine'], [/spa/, 'spa-outline'],
    [/tv|television/, 'television'], [/lift|elevator/, 'elevator'], [/airport|shuttle/, 'airplane'],
  ];
  return rules.find(([pattern]) => pattern.test(text))?.[1] ?? 'check-circle-outline';
}

export function AmenityItem({ icon, label }: AmenityItemProps) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={styles.item}>
      <Icon source={icon} size={18} color={tc.fg.neutral[600]} />
      <Text numberOfLines={1} style={styles.label}>{label}</Text>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  item: { width: '50%', height: 30, flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: {
    flex: 1,
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
}));
