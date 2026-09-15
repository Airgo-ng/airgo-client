import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { z } from 'zod';

const environmentSchema = z.object({
  apiUrl: z.url().refine((url) => url.startsWith('http://') || url.startsWith('https://'), {
    message: 'EXPO_PUBLIC_API_URL must use http:// or https://',
  }),
});

function resolveApiUrl(configuredUrl: string) {
  if (!__DEV__ || Platform.OS === 'web') return configuredUrl;

  const url = new URL(configuredUrl);
  if (url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') return configuredUrl;

  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  if (!hostUri) return configuredUrl;

  try {
    const packagerHost = new URL(hostUri.includes('://') ? hostUri : `http://${hostUri}`).hostname;
    if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(packagerHost)) {
      url.hostname = packagerHost;
    } else if (Platform.OS === 'android' && (packagerHost === 'localhost' || packagerHost === '127.0.0.1')) {
      url.hostname = '10.0.2.2';
    }
  } catch { /* Keep the configured URL if Expo does not supply a local host. */ }

  return url.toString();
}

export const env = environmentSchema.parse({
  apiUrl: resolveApiUrl(process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000/api/'),
});
