import * as Application from 'expo-application';
import { Platform } from 'react-native';

let cached: Promise<string> | null = null;

/**
 * A stable id for this app install on this phone (Android ID / iOS vendor id). Used only so the Airgo
 * welcome offer can be claimed once per phone. Empty on the website.
 */
export function getDeviceId(): Promise<string> {
  if (!cached) {
    cached = (async () => {
      try {
        if (Platform.OS === 'android') return Application.getAndroidId() || '';
        if (Platform.OS === 'ios') return (await Application.getIosIdForVendorAsync()) || '';
      } catch {
        /* no id: the offer just isn't shown */
      }
      return '';
    })();
  }
  return cached;
}
