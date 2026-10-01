import { View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type BookingHeaderProps = { title: string; onBack: () => void };

export function BookingHeader({ title, onBack }: BookingHeaderProps) {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}> 
      <View style={styles.inner}>
        <IconButton icon="arrow-left" iconColor={tc.fg.neutral[900]} size={24} onPress={onBack} style={styles.back} />
        <Text style={styles.title}>{title}</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  header: { width: '100%', backgroundColor: tc.bg.neutral[0], borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200] },
  inner: { width: '100%', maxWidth: 390, height: 64, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  back: { margin: 0 },
  title: { marginLeft: 8, color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 18, lineHeight: 24 },
}));
