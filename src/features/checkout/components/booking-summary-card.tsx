import { Image, ImageSourcePropType, View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type BookingSummaryCardProps = {
  image: ImageSourcePropType;
  roomName: string;
  hotelName: string;
  staySummary: string;
};

export function BookingSummaryCard({ image, roomName, hotelName, staySummary }: BookingSummaryCardProps) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <Image source={image} resizeMode="cover" style={styles.image} />
      <View style={styles.copy}>
        <Text style={styles.type}>HOTEL</Text>
        <Text style={styles.hotelName}>{hotelName}</Text>
        <Text style={styles.roomName}>{roomName}</Text>
        <Text numberOfLines={1} style={styles.summary}>{staySummary}</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  card: {
    width: '100%',
    height: 101,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.neutral[0],
    shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  image: { width: 64, height: 64, borderRadius: tokens.radius.small },
  copy: { flex: 1 },
  type: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 10,
    lineHeight: 14,
  },
  hotelName: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 21,
  },
  roomName: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  summary: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
}));
