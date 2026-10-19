import Constants from 'expo-constants';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import { nearbySummary, useNearbyDrivers, type NearbyKind } from '@/components/maps/nearby-drivers';
import { fetchRoadRoute, type RoadRoute } from '@/components/maps/road-route';
import { fontFamily } from '@/theme/typography';

import { tokens } from '@/theme/tokens';

type Point = { latitude: number; longitude: number };
type Place = Point & { label?: string };

// Kaduna, where Airgo rides start out, until we know where the customer is.
const DEFAULT_CENTER: Point = { latitude: 10.5222, longitude: 7.4383 };
const EDGE_PADDING = { top: 70, right: 60, bottom: 70, left: 60 };
// Bright enough to read on both the light and the dark (night) map.
const ROUTE_COLOR = '#2563EB';

/**
 * Google Maps needs an Android key built into the app (GOOGLE_MAPS_ANDROID_API_KEY on EAS). Builds made
 * without it keep the drawn map, so a missing key never shows customers a blank grey box.
 */
export const liveMapsEnabled =
  Platform.OS === 'ios' || Boolean((Constants.expoConfig?.extra as { googleMapsEnabled?: boolean } | undefined)?.googleMapsEnabled);

const usable = (place?: Place | null): place is Place =>
  Boolean(place) && Number.isFinite(place!.latitude) && Number.isFinite(place!.longitude) &&
  !(place!.latitude === 0 && place!.longitude === 0);

const CAR_MARKER = require('../../../assets/images/map/nearby-car.png');
const BIKE_MARKER = require('../../../assets/images/map/nearby-bike.png');

type RouteMapProps = {
  pickup?: Place | null;
  dropoff?: Place | null;
  fallback?: ReactNode;
  /** Show the available drivers ('ride') or dispatch riders ('delivery') around the pickup. */
  nearby?: NearbyKind;
  /** Also show a "3 drivers nearby · about 4 min away" label on the map. */
  nearbyLabel?: boolean;
};

/** A real road map with the pickup and drop-off pinned. Falls back to `fallback` when maps are off. */
export function RouteMapLayer({ pickup, dropoff, fallback, nearby, nearbyLabel }: RouteMapProps) {
  if (!liveMapsEnabled) return <>{fallback}</>;
  return (
    <LiveRouteMap
      pickup={usable(pickup) ? pickup : null}
      dropoff={usable(dropoff) ? dropoff : null}
      nearby={nearby}
      nearbyLabel={nearbyLabel}
    />
  );
}

function LiveRouteMap({ pickup, dropoff, nearby: nearbyKind, nearbyLabel }: { pickup: Place | null; dropoff: Place | null; nearby?: NearbyKind; nearbyLabel?: boolean }) {
  const map = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  // Where the customer is (blue dot), for showing nearby drivers before a pickup is chosen.
  const [userSpot, setUserSpot] = useState<Point | null>(null);
  const nearbyCentre = pickup ?? userSpot;
  const nearby = useNearbyDrivers(nearbyCentre, nearbyKind);
  // The first time drivers show up around a pickup (and no drop-off yet), widen the view just enough to
  // include the closest one, so the customer sees a car coming rather than an empty map.
  const framedNearest = useRef('');
  const points = useMemo(
    () => [pickup, dropoff].filter((place): place is Place => Boolean(place)).map(({ latitude, longitude }) => ({ latitude, longitude })),
    [pickup, dropoff],
  );
  const pointsKey = points.map((point) => `${point.latitude.toFixed(5)},${point.longitude.toFixed(5)}`).join('|');
  // The real road between pickup and drop-off, once Mapbox answers; a dashed straight line until then.
  const [road, setRoad] = useState<{ key: string; route: RoadRoute } | null>(null);
  const roadRoute = road?.key === pointsKey ? road.route : null;
  // Until a pickup is set, the map follows the customer's blue dot once instead of staying on Kaduna.
  const centredOnUser = useRef(false);

  useEffect(() => {
    if (!pickup || !dropoff) return;
    const controller = new AbortController();
    void fetchRoadRoute(pickup, dropoff, controller.signal).then((route) => {
      if (route && !controller.signal.aborted) setRoad({ key: pointsKey, route });
    });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointsKey]);

  const frame = useCallback(() => {
    if (!map.current) return;
    if (points.length > 1) map.current.fitToCoordinates(roadRoute?.coordinates ?? points, { edgePadding: EDGE_PADDING, animated: true });
    else if (points.length === 1) map.current.animateToRegion({ ...points[0], latitudeDelta: 0.02, longitudeDelta: 0.02 }, 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointsKey, roadRoute]);

  useEffect(() => {
    if (ready) frame();
  }, [ready, frame]);

  useEffect(() => {
    const closest = nearby?.drivers[0];
    if (!ready || !map.current || !pickup || dropoff || !closest) return;
    const key = `${pickup.latitude.toFixed(4)},${pickup.longitude.toFixed(4)}`;
    if (framedNearest.current === key) return;
    framedNearest.current = key;
    map.current.fitToCoordinates([pickup, closest], { edgePadding: EDGE_PADDING, animated: true });
  }, [ready, nearby, pickup, dropoff]);

  const followUser = (coordinate?: { latitude: number; longitude: number }) => {
    if (coordinate && (!userSpot || Math.abs(coordinate.latitude - userSpot.latitude) + Math.abs(coordinate.longitude - userSpot.longitude) > 0.0008)) {
      setUserSpot({ latitude: coordinate.latitude, longitude: coordinate.longitude });
    }
    if (centredOnUser.current || points.length || !coordinate || !map.current) return;
    centredOnUser.current = true;
    map.current.animateToRegion({ latitude: coordinate.latitude, longitude: coordinate.longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 500);
  };

  const start = points[0] ?? DEFAULT_CENTER;
  const markerImage = nearbyKind === 'delivery' ? BIKE_MARKER : CAR_MARKER;
  return (
    <>
    <MapView
      ref={map}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      style={StyleSheet.absoluteFill}
      initialRegion={{ ...start, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
      mapType="standard"
      onMapReady={() => setReady(true)}
      showsUserLocation
      onUserLocationChange={(event) => followUser(event.nativeEvent.coordinate)}
      showsMyLocationButton={false}
      showsCompass={false}
      toolbarEnabled={false}
      accessibilityLabel="Route map"
    >
      {pickup && dropoff && roadRoute ? (
        <>
          <Polyline coordinates={roadRoute.coordinates} strokeColor="#FFFFFF" strokeWidth={7} lineCap="round" lineJoin="round" zIndex={1} />
          <Polyline coordinates={roadRoute.coordinates} strokeColor={ROUTE_COLOR} strokeWidth={4} lineCap="round" lineJoin="round" zIndex={2} />
        </>
      ) : pickup && dropoff ? (
        <Polyline
          coordinates={[pickup, dropoff]}
          strokeColor={tokens.color.navy[700]}
          strokeWidth={3}
          lineDashPattern={[10, 8]}
          geodesic
        />
      ) : null}
      {nearby?.drivers.map((driver) => (
        <Marker
          key={driver.id}
          coordinate={driver}
          image={markerImage}
          anchor={{ x: 0.5, y: 0.5 }}
          tracksViewChanges={false}
          zIndex={0}
          title={nearbyKind === 'delivery' ? 'Dispatch rider' : 'Available driver'}
        />
      ))}
      {pickup ? <Marker coordinate={pickup} title="Pickup" description={pickup.label} pinColor={tokens.color.success[600]} /> : null}
      {dropoff ? <Marker coordinate={dropoff} title="Drop-off" description={dropoff.label} pinColor={tokens.color.navy[700]} /> : null}
    </MapView>
    {nearbyLabel && nearbyKind && nearby ? (
      <View pointerEvents="none" style={styles.nearbyChip}>
        <View style={[styles.nearbyDot, !nearby.count && styles.nearbyDotIdle]} />
        <Text numberOfLines={1} style={styles.nearbyText}>{nearbySummary(nearby, nearbyKind)}</Text>
      </View>
    ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  nearbyChip: {
    position: 'absolute', top: 12, left: 12, maxWidth: '86%', flexDirection: 'row', alignItems: 'center', gap: 7,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 18, backgroundColor: '#FFFFFF',
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  nearbyDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#12B76A' },
  nearbyDotIdle: { backgroundColor: '#98A2B3' },
  nearbyText: { flexShrink: 1, color: '#1A1A18', fontFamily: fontFamily.medium, fontSize: 13, lineHeight: 17 },
});
