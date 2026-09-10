import { Image, ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export type SearchResultProperty = {
  id: string;
  type: string;
  name: string;
  location: string;
  amenities: string;
  price: number;
  image: ImageSourcePropType;
  refundable: boolean;
};

type ResultPropertyCardProps = SearchResultProperty & { nights: number; onPress: () => void };

export function ResultPropertyCard({ amenities, image, location, name, nights, onPress, price, type }: ResultPropertyCardProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.imageContainer}>
        <Image source={image} resizeMode="cover" style={styles.image} />
        <View style={styles.badge}>
          <Icon source="shield-check-outline" size={16} color={tokens.color.neutral[0]} />
          <Text style={styles.badgeText}>Escrow</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.type}>{type.toUpperCase()}</Text>
        <Text numberOfLines={1} style={styles.name}>{name}</Text>
        <Text numberOfLines={1} style={styles.secondary}>{location}</Text>
        <Text numberOfLines={1} style={styles.amenities}>{amenities}</Text>
        <Text style={styles.price}>₦{price.toLocaleString('en-NG')}</Text>
        <Text numberOfLines={1} style={styles.total}>total for {nights} nights, incl. taxes &amp; fees</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: 156,
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.neutral[0],
    shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  pressed: { opacity: 0.9 },
  imageContainer: { width: 112, height: '100%' },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: 8,
    left: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color.navy[700],
  },
  badgeText: {
    color: tokens.color.neutral[0],
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  body: { flex: 1, paddingVertical: 12, paddingHorizontal: 12 },
  type: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 10,
    lineHeight: 14,
  },
  name: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  secondary: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  amenities: {
    marginTop: 7,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  price: {
    marginTop: 8,
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  total: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
});
