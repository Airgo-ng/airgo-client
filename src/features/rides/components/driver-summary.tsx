import { Image, View } from 'react-native';
import { Text } from 'react-native-paper';

import { type RideDriver } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function DriverSummary({ card = false, driver }: { card?: boolean; driver: RideDriver }) {
  const styles = useStyles();
  return (
    <View style={[styles.summary, card && styles.card]}>
      {driver.photo ? <Image source={{ uri: driver.photo }} style={styles.avatar} /> : <View style={styles.avatar} />}
      <View style={styles.copy}>
        <Text style={styles.name}>{driver.rating ? `${driver.name} · ★ ${driver.rating}` : driver.name}</Text>
        <Text style={styles.meta}>{[driver.car, driver.plate, driver.arrival].filter(Boolean).join(' · ')}</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  summary: { minHeight: 58, flexDirection: 'row', alignItems: 'center' },
  card: { minHeight: 65, paddingHorizontal: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[50] },
  avatar: { width: 44, height: 44, marginRight: 12, borderRadius: 22, backgroundColor: tc.bg.neutral[200] },
  copy: { flex: 1 },
  name: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  meta: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
}));
