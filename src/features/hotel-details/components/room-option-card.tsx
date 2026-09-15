import { Image, ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export type RoomOption = {
  id: string;
  name: string;
  description: string;
  price: number;
  roomsLeft: number;
  refundable: boolean;
  image: ImageSourcePropType;
};

type RoomOptionCardProps = RoomOption & {
  nights: number;
  selected: boolean;
  onSelect: () => void;
};

export function RoomOptionCard({
  description,
  image,
  name,
  nights,
  onSelect,
  price,
  roomsLeft,
  refundable,
  selected,
}: RoomOptionCardProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onSelect}
      style={({ pressed }) => [styles.card, selected && styles.selectedCard, pressed && styles.pressed]}>
      {selected ? <Text style={styles.selectedLabel}>SELECTED</Text> : null}
      <View style={styles.roomHeader}>
        <View style={styles.roomCopy}>
          <Text numberOfLines={1} style={styles.name}>{name}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
        <View style={styles.priceCopy}>
          <Text style={styles.price}>₦{price.toLocaleString('en-NG')}</Text>
          <Text style={styles.total}>total for {nights} nights</Text>
        </View>
      </View>
      <Image source={image} resizeMode="cover" style={styles.image} />
      <View style={styles.roomFooter}>
        <View style={styles.refundable}>
          <Icon source="check-circle-outline" size={18} color="#13915F" />
          <Text style={styles.refundableText}>{refundable ? '70% refundable' : 'Non-refundable'}</Text>
        </View>
        <Text style={styles.roomsLeft}>{roomsLeft} rooms left</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: 11,
    gap: 10,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.neutral[0],
  },
  selectedCard: { padding: 10, borderWidth: 2, borderColor: tokens.color.navy[700] },
  pressed: { opacity: 0.85 },
  selectedLabel: {
    alignSelf: 'flex-start',
    paddingVertical: 3,
    paddingHorizontal: 8,
    overflow: 'hidden',
    borderRadius: tokens.radius.pill,
    color: tokens.color.neutral[0],
    backgroundColor: tokens.color.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 10,
    lineHeight: 14,
  },
  roomHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  roomCopy: { flex: 1 },
  priceCopy: { alignItems: 'flex-end' },
  name: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  description: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  price: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  total: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 11,
    lineHeight: 16,
  },
  image: { width: '100%', height: 148, borderRadius: tokens.radius.small },
  roomFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  refundable: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  refundableText: {
    color: '#13915F',
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  roomsLeft: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
});
