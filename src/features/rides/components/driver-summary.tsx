import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { type RideDriver } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function DriverSummary({ card = false, driver }: { card?: boolean; driver: RideDriver }) {
  return (
    <View style={[styles.summary, card && styles.card]}>
      <View style={styles.avatar} />
      <View style={styles.copy}>
        <Text style={styles.name}>{driver.name} · ★ {driver.rating}</Text>
        <Text style={styles.meta}>{driver.car} · {driver.arrival}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { minHeight: 58, flexDirection: 'row', alignItems: 'center' },
  card: { minHeight: 65, paddingHorizontal: 12, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.neutral[50] },
  avatar: { width: 44, height: 44, marginRight: 12, borderRadius: 22, backgroundColor: '#C8CFDD' },
  copy: { flex: 1 },
  name: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  meta: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
});
