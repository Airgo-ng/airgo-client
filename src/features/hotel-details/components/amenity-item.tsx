import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type AmenityItemProps = { icon: string; label: string };

export function AmenityItem({ icon, label }: AmenityItemProps) {
  return (
    <View style={styles.item}>
      <Icon source={icon} size={18} color={tokens.color.neutral[600]} />
      <Text numberOfLines={1} style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { width: '50%', height: 30, flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: {
    flex: 1,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
});
