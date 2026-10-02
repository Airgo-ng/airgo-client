import { router } from 'expo-router';
import { Linking, View } from 'react-native';
import { Divider, RadioButton, Surface, Switch, Text } from 'react-native-paper';
import { useEffect, useState } from 'react';

import { Screen } from '@/components/ui/screen';
import { type ThemePreference, usePreferencesStore } from '@/store/preferences-store';
import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import {
  getPushPermissionStatus,
  registerForPushNotifications,
  unregisterPushNotifications,
} from '@/features/notifications/push-notifications';

const options: { label: string; value: ThemePreference }[] = [
  { label: 'Use device setting', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function SettingsScreen() {
  const styles = useStyles();
  const theme = usePreferencesStore((state) => state.theme);
  const setTheme = usePreferencesStore((state) => state.setTheme);
  const pushEnabled = usePreferencesStore((state) => state.pushNotificationsEnabled);
  const setPushEnabled = usePreferencesStore((state) => state.setPushNotificationsEnabled);
  const [pushMessage, setPushMessage] = useState('Checking notification permission…');
  const [changingPush, setChangingPush] = useState(false);

  useEffect(() => {
    void getPushPermissionStatus().then((status) => {
      if (status === 'unsupported') setPushMessage('Use an installed AirGo build to receive remote notifications.');
      else if (status === 'granted') setPushMessage('Ride, delivery, booking, and payment updates are enabled.');
      else if (status === 'denied') setPushMessage('Notifications are blocked in your device settings.');
      else setPushMessage('AirGo will ask for permission when notifications are enabled.');
    });
  }, []);

  async function changePushNotifications(enabled: boolean) {
    if (changingPush) return;
    setChangingPush(true);
    try {
      if (!enabled) {
        await unregisterPushNotifications();
        setPushEnabled(false);
        setPushMessage('Push notifications are turned off for this device.');
        return;
      }
      const result = await registerForPushNotifications();
      if (result.status === 'registered') {
        setPushEnabled(true);
        setPushMessage('Ride, delivery, booking, and payment updates are enabled.');
      } else {
        setPushEnabled(false);
        setPushMessage(result.message);
      }
    } finally {
      setChangingPush(false);
    }
  }
  return (
    <Screen title="Settings" onBack={() => router.back()}>
      <Text variant="titleMedium" style={styles.label}>Appearance</Text>
      <Surface style={styles.surface} elevation={0}>
        <RadioButton.Group value={theme} onValueChange={(value) => setTheme(value as ThemePreference)}>
          {options.map((option, index) => (
            <View key={option.value}>
              <RadioButton.Item label={option.label} value={option.value} position="leading" />
              {index < options.length - 1 ? <Divider /> : null}
            </View>
          ))}
        </RadioButton.Group>
      </Surface>
      <Text variant="bodySmall" style={styles.hint}>
        Your preference is stored on this device and applied to navigation and components.
      </Text>
      <Text variant="titleMedium" style={styles.notificationLabel}>Notifications</Text>
      <Surface style={styles.surface} elevation={0}>
        <View style={styles.notificationRow}>
          <View style={styles.notificationCopy}>
            <Text variant="bodyLarge">Push notifications</Text>
            <Text variant="bodySmall" style={styles.notificationHint}>{pushMessage}</Text>
          </View>
          <Switch disabled={changingPush} value={pushEnabled} onValueChange={(value) => void changePushNotifications(value)} />
        </View>
      </Surface>
      {pushMessage.includes('device settings') ? (
        <Text accessibilityRole="link" onPress={() => void Linking.openSettings()} style={styles.settingsLink}>
          Open device settings
        </Text>
      ) : null}
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  label: { fontWeight: '700', marginBottom: tokens.spacing.sm },
  surface: { borderRadius: tokens.radius.medium, overflow: 'hidden' },
  hint: { marginTop: tokens.spacing.md, opacity: 0.7 },
  notificationLabel: { fontWeight: '700', marginTop: tokens.spacing.xl, marginBottom: tokens.spacing.sm },
  notificationRow: { minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: 12, padding: tokens.spacing.md },
  notificationCopy: { flex: 1, gap: 3 },
  notificationHint: { opacity: 0.7 },
  settingsLink: { marginTop: tokens.spacing.sm, color: tokens.color.navy[700] },
}));
