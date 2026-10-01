import { Animated, View } from 'react-native';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';

type SearchSkeletonCardProps = { opacity: Animated.Value };

export function SearchSkeletonCard({ opacity }: SearchSkeletonCardProps) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <Animated.View style={[styles.image, { opacity }]} />
      <View style={styles.copy}>
        <Animated.View style={[styles.shortLine, { opacity }]} />
        <Animated.View style={[styles.longLine, { opacity }]} />
        <Animated.View style={[styles.priceLine, { opacity }]} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  card: {
    width: '100%',
    height: 120,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.neutral[0],
  },
  image: {
    width: 96,
    height: 96,
    borderRadius: tokens.radius.small,
    backgroundColor: tc.bg.neutral[100],
  },
  copy: { flex: 1, alignSelf: 'stretch', paddingTop: 0, gap: 8 },
  shortLine: { width: 100, height: 12, borderRadius: 4, backgroundColor: tc.bg.neutral[100] },
  longLine: { width: '85%', height: 12, borderRadius: 4, backgroundColor: tc.bg.neutral[100] },
  priceLine: { width: 80, height: 12, borderRadius: 4, backgroundColor: tc.bg.neutral[100] },
}));
