import { type ImageSourcePropType, ImageBackground, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type DestinationCardProps = { image: ImageSourcePropType; name: string; price: string; onPress?: () => void };

export function DestinationCard({ image, name, price, onPress }: DestinationCardProps) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <ImageBackground source={image} style={styles.card} imageStyle={styles.image}>
      <View style={styles.overlay} />
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.name}>{name}</Text>
        <Text numberOfLines={1} style={styles.price}>From {price}</Text>
      </View>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 144, height: 160, justifyContent: 'flex-end', overflow: 'hidden',
    borderRadius: tokens.radius.small, padding: 12,
  },
  image: { borderRadius: tokens.radius.small },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(1, 1, 30, 0.16)' },
  copy: { gap: 1 },
  name: { color: tokens.color.neutral[0], fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22 },
  price: { color: tokens.color.neutral[0], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
});
