import { Image, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function LocationMapCard() {
  return (
    <View style={styles.container}>
      <View style={styles.map}>
        <Image source={require('@/assets/images/ogb-location-map.png')} resizeMode="cover" style={styles.image} />
        <View style={styles.pinRing}>
          <View style={styles.pin}>
            <Icon source="map-marker-outline" size={20} color={tokens.color.neutral[0]} />
          </View>
        </View>
      </View>
      <Text style={styles.address}>St John Street, Garki, Abuja</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  map: {
    width: '100%',
    height: 224,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.medium,
  },
  image: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' },
  pinRing: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: tokens.color.neutral[0],
  },
  pin: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: tokens.color.neutral[900],
  },
  address: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
});
