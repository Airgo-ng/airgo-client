import { type ImageSourcePropType, type StyleProp, type ViewStyle, Image, Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type PropertyCardProps = {
  image: ImageSourcePropType;
  name: string;
  location: string;
  price: string;
  refundable: boolean;
  /** Caption under the price, e.g. "total for 3 nights". */
  priceCaption?: string;
  onPress?: () => void;
  /** Overrides the card size, e.g. a fluid width inside a two-column grid. */
  style?: StyleProp<ViewStyle>;
};

export function PropertyCard({ image, name, location, price, refundable, priceCaption = "per night", onPress, style }: PropertyCardProps) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable onPress={onPress} style={[styles.card, style]} accessibilityRole="button">
      <View>
        <Image source={image} style={styles.image} resizeMode="cover" />
        <View style={styles.badge}>
          <Icon source="shield-check-outline" size={10} color={tc.fg.neutral[0]} />
          <Text style={styles.badgeText}>Escrow</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.type}>HOTEL</Text>
        <Text numberOfLines={1} style={styles.name}>{name}</Text>
        <Text numberOfLines={1} style={styles.location}>{location}</Text>
        <Text style={styles.price}>{price}</Text>
        <Text style={styles.nights}>{priceCaption}</Text>
        <Text style={styles.refund}>{refundable ? '70% refundable' : 'Non-refundable'}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  card: {
    width: 173, height: 258, overflow: 'hidden', borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.neutral[0], borderWidth: 1, borderColor: tc.bg.neutral[100],
    shadowColor: tokens.color.neutral[900], shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 5, elevation: 2,
  },
  image: { width: '100%', height: 103 },
  badge: {
    position: 'absolute', left: 9, bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 2,
    backgroundColor: tc.bg.navy[700], borderRadius: tokens.radius.pill, paddingHorizontal: 8, paddingVertical: 4,
  },
  badgeText: { color: tc.fg.neutral[0], fontFamily: fontFamily.medium, fontSize: 10, lineHeight: 14 },
  body: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12 },
  type: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 10, lineHeight: 14 },
  name: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 21 },
  location: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 17 },
  price: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 21, marginTop: 8 },
  nights: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 11, lineHeight: 15 },
  refund: { color: tc.fg.neutral[400], fontFamily: fontFamily.regular, fontSize: 11, lineHeight: 15, marginTop: 6 },
}));
