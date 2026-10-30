import { useWindowDimensions, View } from 'react-native';
import { Icon } from 'react-native-paper';

import { liveMapsEnabled, RouteMapLayer } from '@/components/maps/route-map';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';

const roads = [
  { left: -22, top: 76, width: 246, rotate: '20deg' },
  { left: 51, top: 12, width: 292, rotate: '78deg' },
  { left: 143, top: 148, width: 344, rotate: '-27deg' },
  { left: -80, top: 194, width: 450, rotate: '-7deg' },
  { left: 178, top: 170, width: 300, rotate: '4deg' },
  { left: 169, top: 65, width: 154, rotate: '67deg' },
  { left: 249, top: -5, width: 330, rotate: '89deg' },
  { left: 83, top: 280, width: 340, rotate: '7deg' },
  { left: 286, top: 178, width: 185, rotate: '69deg' },
] as const;

const routeDots = [
  [120, 250], [128, 240], [137, 230], [147, 220], [157, 211], [168, 201],
  [180, 192], [192, 184], [204, 175], [216, 166], [227, 156], [238, 146],
  [248, 135], [257, 123], [265, 111], [272, 99], [278, 87],
] as const;

const searchingRouteDots = [
  [120, 387], [128, 375], [137, 363], [146, 351], [155, 339], [164, 327],
  [173, 315], [182, 303], [192, 291], [202, 279], [212, 267], [222, 255],
  [232, 242], [242, 229], [251, 215], [259, 201], [266, 187], [273, 173], [279, 159],
] as const;

type RideMapProps = {
  height?: number;
  variant?: 'standard' | 'searching';
  /** Show available drivers around the pickup; `'label'` also adds the "3 drivers nearby" label. */
  nearby?: 'markers' | 'label';
  /** Take whatever height is left on the screen (at least 160) instead of a fixed height, so the panel under it always fits. */
  fill?: boolean;
};

export function RideMap({ height = 330, variant = 'standard', nearby, fill = false }: RideMapProps) {
  const tc = useColors();
  const styles = useStyles();
  const dots = variant === 'searching' ? searchingRouteDots : routeDots;
  // Designs are drawn for an 844pt-tall phone; give shorter phones a proportionally shorter map
  // so the panel underneath still fits.
  const { height: screenHeight } = useWindowDimensions();
  const mapHeight = Math.round(Math.min(height, (height * screenHeight) / 844));
  const size = fill ? { flex: 1, minHeight: 160, height: 'auto' as const } : { height: mapHeight };
  const pickup = useRideStore((state) => state.pickupLocation);
  const dropoff = useRideStore((state) => state.dropoffLocation);
  if (liveMapsEnabled) {
    return (
      <View style={[styles.map, styles.liveMap, size]}>
        <RouteMapLayer pickup={pickup} dropoff={dropoff} nearby={nearby ? 'ride' : undefined} nearbyLabel={nearby === 'label'} />
      </View>
    );
  }
  return (
    <View style={[styles.map, size]} accessibilityLabel="Route map">
      <View style={styles.blockOne} />
      <View style={styles.blockTwo} />
      <View style={styles.blockThree} />
      <View style={styles.river} />
      {roads.map((road, index) => (
        <View key={index} style={[styles.road, {
          left: road.left, top: road.top, width: road.width, transform: [{ rotate: road.rotate }],
        }]} />
      ))}
      {dots.map(([left, top], index) => <View key={index} style={[styles.routeDot, { left, top }]} />)}
      <View style={[styles.currentHalo, variant === 'searching' && styles.searchingCurrent]}>
        <View style={styles.currentPoint} />
      </View>
      <View style={[styles.destinationPin, variant === 'searching' && styles.searchingDestination]}>
        <Icon source="map-marker" size={56} color={tc.fg.navy[700]} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  map: {
    width: '100%', maxWidth: 390, height: 330, alignSelf: 'center', overflow: 'hidden',
    backgroundColor: '#E8EFE5',
  },
  liveMap: { maxWidth: undefined },
  blockOne: { position: 'absolute', left: 40, top: 0, width: 120, height: 70, borderRadius: 4, backgroundColor: '#E3EBE0' },
  blockTwo: { position: 'absolute', right: 0, top: 55, width: 104, height: 75, backgroundColor: '#DDE8D8' },
  blockThree: { position: 'absolute', right: 0, bottom: 18, width: 90, height: 72, backgroundColor: '#E1EADD' },
  river: {
    position: 'absolute', left: -72, top: 165, width: 540, height: 55,
    backgroundColor: '#C4D8E9', transform: [{ rotate: '22deg' }], borderRadius: 45,
  },
  road: { position: 'absolute', height: 6, borderRadius: 4, backgroundColor: tc.bg.neutral[0] },
  routeDot: { position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: tc.bg.navy[700] },
  currentHalo: {
    position: 'absolute', left: 109, top: 239, width: 23, height: 23, alignItems: 'center', justifyContent: 'center',
    borderRadius: 12, backgroundColor: '#B9DFC9',
  },
  currentPoint: {
    width: 10, height: 10, borderWidth: 2, borderColor: tc.bg.neutral[0],
    borderRadius: 5, backgroundColor: tc.bg.success[600],
  },
  destinationPin: { position: 'absolute', left: 252, top: 61 },
  searchingCurrent: { top: 376 },
  searchingDestination: { top: 113 },
}));
