import { type ImageSourcePropType, Image, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type PropertyCardProps = {
  image: ImageSourcePropType;
  name: string;
  location: string;
  price: string;
  refundable: boolean;
  onPress?: () => void;
};

export function PropertyCard({ image, name, location, price, refundable, onPress }: PropertyCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.card} accessibilityRole="button">
      <View>
        <Image source={image} style={styles.image} resizeMode="cover" />
        <View style={styles.badge}>
          <Icon source="tag-outline" size={9} color={tokens.color.neutral[0]} />
          <Text style={styles.badgeText}>Escrow</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.type}>HOTEL</Text>
        <Text numberOfLines={1} style={styles.name}>{name}</Text>
        <Text numberOfLines={1} style={styles.location}>{location}</Text>
        <Text style={styles.price}>{price}</Text>
        <Text style={styles.nights}>per night</Text>
        <Text style={styles.refund}>{refundable ? '70% refundable' : 'Non-refundable'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 173, height: 258, overflow: 'hidden', borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.neutral[0], borderWidth: 1, borderColor: tokens.color.neutral[100],
    shadowColor: tokens.color.neutral[900], shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 5, elevation: 2,
  },
  image: { width: '100%', height: 103 },
  badge: {
    position: 'absolute', left: 9, bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 2,
    backgroundColor: tokens.color.navy[700], borderRadius: tokens.radius.pill, paddingHorizontal: 8, paddingVertical: 4,
  },
  badgeText: { color: tokens.color.neutral[0], fontFamily: fontFamily.medium, fontSize: 10, lineHeight: 14 },
  body: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12 },
  type: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 10, lineHeight: 14 },
  name: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 21 },
  location: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 17 },
  price: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 21, marginTop: 8 },
  nights: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 11, lineHeight: 15 },
  refund: { color: tokens.color.neutral[400], fontFamily: fontFamily.regular, fontSize: 11, lineHeight: 15, marginTop: 6 },
});
