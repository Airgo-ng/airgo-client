import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Divider, RadioButton, Surface, Text } from 'react-native-paper';

import { Screen } from '@/components/ui/screen';
import { type ThemePreference, usePreferencesStore } from '@/store/preferences-store';
import { tokens } from '@/theme/tokens';

const options: { label: string; value: ThemePreference }[] = [
  { label: 'Use device setting', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function SettingsScreen() {
  const theme = usePreferencesStore((state) => state.theme);
  const setTheme = usePreferencesStore((state) => state.setTheme);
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: '700', marginBottom: tokens.spacing.sm },
  surface: { borderRadius: tokens.radius.medium, overflow: 'hidden' },
  hint: { marginTop: tokens.spacing.md, opacity: 0.7 },
});
