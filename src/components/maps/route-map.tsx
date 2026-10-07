import Constants from 'expo-constants';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import { tokens } from '@/theme/tokens';

type Point = { latitude: number; longitude: number };
type Place = Point & { label?: string };

// Kaduna, where Airgo rides start out, until we know where the customer is.
const DEFAULT_CENTER: Point = { latitude: 10.5222, longitude: 7.4383 };
const EDGE_PADDING = { top: 70, right: 60, bottom: 70, left: 60 };

/**
 * Google Maps needs an Android key built into the app (GOOGLE_MAPS_ANDROID_API_KEY on EAS). Builds made
 * without it keep the drawn map, so a missing key never shows customers a blank grey box.
 */
export const liveMapsEnabled =
  Platform.OS === 'ios' || Boolean((Constants.expoConfig?.extra as { googleMapsEnabled?: boolean } | undefined)?.googleMapsEnabled);

const usable = (place?: Place | null): place is Place =>
  Boolean(place) && Number.isFinite(place!.latitude) && Number.isFinite(place!.longitude) &&
  !(place!.latitude === 0 && place!.longitude === 0);

/** A real road map with the pickup and drop-off pinned. Falls back to `fallback` when maps are off. */
export function RouteMapLayer({ pickup, dropoff, fallback }: { pickup?: Place | null; dropoff?: Place | null; fallback?: ReactNode }) {
  if (!liveMapsEnabled) return <>{fallback}</>;
  return <LiveRouteMap pickup={usable(pickup) ? pickup : null} dropoff={usable(dropoff) ? dropoff : null} />;
}

function LiveRouteMap({ pickup, dropoff }: { pickup: Place | null; dropoff: Place | null }) {
  const map = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const points = useMemo(
    () => [pickup, dropoff].filter((place): place is Place => Boolean(place)).map(({ latitude, longitude }) => ({ latitude, longitude })),
    [pickup, dropoff],
  );
  const pointsKey = points.map((point) => `${point.latitude.toFixed(5)},${point.longitude.toFixed(5)}`).join('|');

  const frame = useCallback(() => {
    if (!map.current) return;
    if (points.length > 1) map.current.fitToCoordinates(points, { edgePadding: EDGE_PADDING, animated: true });
    else if (points.length === 1) map.current.animateToRegion({ ...points[0], latitudeDelta: 0.02, longitudeDelta: 0.02 }, 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointsKey]);

  useEffect(() => {
    if (ready) frame();
  }, [ready, frame]);

  const start = points[0] ?? DEFAULT_CENTER;
  return (
    <MapView
      ref={map}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      style={StyleSheet.absoluteFill}
      initialRegion={{ ...start, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
      mapType="standard"
      onMapReady={() => setReady(true)}
      showsUserLocation
      showsMyLocationButton={false}
      showsCompass={false}
      toolbarEnabled={false}
      accessibilityLabel="Route map"
    >
      {pickup && dropoff ? (
        <Polyline
          coordinates={[pickup, dropoff]}
          strokeColor={tokens.color.navy[700]}
          strokeWidth={3}
          lineDashPattern={[10, 8]}
          geodesic
        />
      ) : null}
      {pickup ? <Marker coordinate={pickup} title="Pickup" description={pickup.label} pinColor={tokens.color.success[600]} /> : null}
      {dropoff ? <Marker coordinate={dropoff} title="Drop-off" description={dropoff.label} pinColor={tokens.color.navy[700]} /> : null}
    </MapView>
  );
}
