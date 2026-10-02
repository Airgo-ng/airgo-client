import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { notificationsApi } from './notifications-api';

const TOKEN_STORAGE_KEY = 'airgo-client-expo-push-token';

export type PushRegistrationResult =
  | { status: 'registered'; token: string }
  | { status: 'denied' | 'unsupported' | 'error'; message: string };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function configureAndroidChannels() {
  if (Platform.OS !== 'android') return;
  const channels = [
    { id: 'airgo-urgent-alerts', name: 'Urgent AirGo updates', importance: Notifications.AndroidImportance.MAX },
    { id: 'rides', name: 'Ride updates', importance: Notifications.AndroidImportance.HIGH },
    { id: 'deliveries', name: 'Delivery updates', importance: Notifications.AndroidImportance.HIGH },
    { id: 'bookings', name: 'Booking updates', importance: Notifications.AndroidImportance.HIGH },
    { id: 'default', name: 'General updates', importance: Notifications.AndroidImportance.DEFAULT },
  ];
  await Promise.all(channels.map((channel) => Notifications.setNotificationChannelAsync(channel.id, {
    name: channel.name,
    importance: channel.importance,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
  })));
}

export async function registerForPushNotifications(): Promise<PushRegistrationResult> {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
    return { status: 'unsupported', message: 'Push notifications are available in the Android and iOS apps.' };
  }
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return { status: 'unsupported', message: 'Remote push notifications require an installed AirGo development or production build.' };
  }

  try {
    await configureAndroidChannels();
    const current = await Notifications.getPermissionsAsync();
    const permission = current.status === 'granted' ? current : await Notifications.requestPermissionsAsync();
    if (permission.status !== 'granted') {
      return { status: 'denied', message: 'Notifications are disabled in your device settings.' };
    }

    const provider = Platform.OS === 'android' ? 'fcm' : 'expo';
    const token = provider === 'fcm'
      ? (await Notifications.getDevicePushTokenAsync()).data
      : (await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId,
      })).data;
    const previousToken = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
    if (previousToken && previousToken !== token) {
      await notificationsApi.removeToken(previousToken).catch(() => undefined);
    }
    await notificationsApi.registerToken(token, Platform.OS, provider);
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
    return { status: 'registered', token };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Could not enable push notifications.',
    };
  }
}

export async function unregisterPushNotifications() {
  const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
  await notificationsApi.removeToken(token || undefined).catch(() => undefined);
  await Notifications.unregisterForNotificationsAsync().catch(() => undefined);
  await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function getPushPermissionStatus() {
  if ((Platform.OS !== 'android' && Platform.OS !== 'ios') || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return 'unsupported' as const;
  }
  return (await Notifications.getPermissionsAsync()).status;
}
