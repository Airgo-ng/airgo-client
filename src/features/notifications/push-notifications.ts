import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { openUpdateFromNotification } from '@/features/app-update/app-update-prompt';
import { showIncomingCall } from '@/features/calls/calls-api';
import { openCarHire } from '@/features/car-hire/resume';
import { api } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import { useServiceStore } from '@/store/service-store';

const TOKEN_KEY = 'airgo-client-push-token';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Channel ids the server sends with each notification (see sendPushNotification on the backend).
async function configureAndroidChannels() {
  if (Platform.OS !== 'android') return;
  const channels = [
    ['airgo-urgent-alerts', 'Urgent Airgo updates', Notifications.AndroidImportance.MAX],
    ['rides', 'Ride updates', Notifications.AndroidImportance.HIGH],
    ['deliveries', 'Delivery updates', Notifications.AndroidImportance.HIGH],
    ['bookings', 'Booking updates', Notifications.AndroidImportance.HIGH],
    ['chat', 'Messages', Notifications.AndroidImportance.HIGH],
    ['default', 'General updates', Notifications.AndroidImportance.DEFAULT],
  ] as const;
  await Promise.all(channels.map(([id, name, importance]) =>
    Notifications.setNotificationChannelAsync(id, { name, importance, sound: 'default', vibrationPattern: [0, 250, 250, 250] })));
}

/** Asks for permission and registers this phone so the server can notify the signed-in customer. */
export async function registerClientPushToken() {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') return;
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return; // Expo Go cannot receive pushes
  try {
    await configureAndroidChannels();
    const current = await Notifications.getPermissionsAsync();
    const permission = current.status === 'granted' ? current : await Notifications.requestPermissionsAsync();
    if (permission.status !== 'granted') return;

    let token: string;
    let provider: 'fcm' | 'expo';
    if (Platform.OS === 'android') {
      token = String((await Notifications.getDevicePushTokenAsync()).data);
      provider = 'fcm';
    } else {
      const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
      if (!projectId) return;
      token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
      provider = 'expo';
    }

    const previous = await SecureStore.getItemAsync(TOKEN_KEY).catch(() => null);
    if (previous && previous !== token) {
      await api.delete(`user/push-tokens?app=client&token=${encodeURIComponent(previous)}`).catch(() => undefined);
    }
    await api.post('user/push-tokens', { app: 'client', platform: Platform.OS, provider, token });
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch (error) {
    console.warn('Could not register for push notifications:', error);
  }
}

/** Removes this phone's token on sign-out so the next person on it doesn't get someone else's alerts. */
export async function unregisterClientPushToken() {
  const token = await SecureStore.getItemAsync(TOKEN_KEY).catch(() => null);
  if (token) await api.delete(`user/push-tokens?app=client&token=${encodeURIComponent(token)}`).catch(() => undefined);
  await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => undefined);
}

/** Where tapping a notification takes the customer. */
function openFromNotification(data: Record<string, unknown> | undefined) {
  const type = String(data?.type ?? '');
  const requestType = String(data?.requestType ?? '');
  if (openUpdateFromNotification(data)) return;
  if (type === 'incoming_call' && data?.callId) {
    showIncomingCall(String(data.callId));
    return;
  }
  if (type === 'missed_call') {
    router.push('/active-ride');
    return;
  }
  if (type === 'chat_message' && data?.bookingId) {
    router.push({ pathname: '/chat', params: { bookingId: String(data.bookingId) } });
    return;
  }
  if (type.startsWith('driver_counter') || type === 'new_driver_bid' || type === 'driver_accepted') {
    router.push(requestType === 'delivery' ? '/rider-search' : '/active-ride');
    return;
  }
  // Car hire: the owner priced the request, accepted, declined, or the request closed. Load the latest
  // booking (the app may have been closed) and open the step it is at now.
  if (['hire_counter_offer', 'hire_accepted', 'hire_rejected', 'hire_expired'].includes(type) && data?.bookingId) {
    void openCarHire(String(data.bookingId));
    return;
  }
  // Flights: booking updates open the trip; a price drop opens the flight search.
  if (type === 'flight' && data?.flightOrderId) {
    router.push({ pathname: '/flight-trip', params: { id: String(data.flightOrderId) } });
    return;
  }
  if (type === 'flight_price_alert') {
    useServiceStore.getState().setActiveService('flights');
    router.replace('/');
    return;
  }
  router.push('/activity');
}

/** Registers while signed in and handles taps on notifications. Mount once near the app root. */
export function usePushNotifications() {
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (token) void registerClientPushToken();
  }, [token]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    // A call that comes in while the app is open goes straight to the call screen.
    const received = Notifications.addNotificationReceivedListener((notification) => {
      const data = notification.request.content.data as Record<string, unknown> | undefined;
      if (data?.type === 'incoming_call' && data.callId) showIncomingCall(String(data.callId));
    });
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      openFromNotification(response.notification.request.content.data as Record<string, unknown>);
    });
    // A tap that launched the app from closed.
    // Wait a moment so the navigator is mounted before routing.
    const launch = setTimeout(() => {
      void Notifications.getLastNotificationResponseAsync().then((response) => {
        if (response) openFromNotification(response.notification.request.content.data as Record<string, unknown>);
      }).catch(() => undefined);
    }, 800);
    return () => {
      clearTimeout(launch);
      received.remove();
      subscription.remove();
    };
  }, []);
}
