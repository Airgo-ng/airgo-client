import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { type PropsWithChildren, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { registerForPushNotifications } from './push-notifications';
import { useAuthStore } from '@/store/auth-store';
import { useDeliveryStore } from '@/store/delivery-store';
import { usePreferencesStore } from '@/store/preferences-store';
import { useRideStore } from '@/store/ride-store';

type NotificationData = Record<string, unknown>;

function asString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function openNotification(data: NotificationData) {
  const type = asString(data.type);
  const id = asString(data.bookingId);

  if (type === 'new_driver_bid' && id) {
    if (asString(data.requestType) === 'delivery') {
      useDeliveryStore.getState().setRequestId(id);
      router.push('/rider-search');
    } else {
      useRideStore.getState().setRideRequestId(id);
      router.push('/driver-bids');
    }
    return;
  }

  if (['driver_arrived', 'trip_started', 'trip_start_pending', 'trip_end_pending', 'trip_completed'].includes(type) && id) {
    useRideStore.getState().setRideBookingId(id);
    router.push({ pathname: '/trip-details', params: { bookingId: id } });
    return;
  }

  if (['booking_confirmed', 'payment_confirmed'].includes(type) && id && asString(data.itemType) === 'hotel') {
    router.push({ pathname: '/booking-details', params: { bookingId: id } });
    return;
  }

  router.push('/activity');
}

export function NotificationProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const authToken = useAuthStore((state) => state.token);
  const userId = useAuthStore((state) => state.user?.id);
  const enabled = usePreferencesStore((state) => state.pushNotificationsEnabled);
  const handledResponse = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!hasHydrated || !authToken || !userId || !enabled) return;
    void registerForPushNotifications();
    const tokenChanged = Notifications.addPushTokenListener(() => {
      void registerForPushNotifications();
    });
    return () => tokenChanged.remove();
  }, [authToken, enabled, hasHydrated, userId]);

  useEffect(() => {
    const received = Notifications.addNotificationReceivedListener(() => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['ride-requests'] });
    });
    const respond = (response: Notifications.NotificationResponse | null) => {
      if (!response || !hasHydrated || !authToken) return;
      const identifier = response.notification.request.identifier;
      if (handledResponse.current === identifier) return;
      handledResponse.current = identifier;
      openNotification(response.notification.request.content.data ?? {});
    };
    const responseReceived = Notifications.addNotificationResponseReceivedListener(respond);
    void Notifications.getLastNotificationResponseAsync().then(respond).catch(() => undefined);
    return () => {
      received.remove();
      responseReceived.remove();
    };
  }, [authToken, hasHydrated, queryClient]);

  return children;
}
