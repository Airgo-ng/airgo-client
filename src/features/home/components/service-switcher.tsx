import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

const services = [
  { label: 'Flights', icon: 'airplane' },
  { label: 'Stays', icon: 'bed' },
  { label: 'Rides', icon: 'train-car' },
  { label: 'Send', icon: 'bike-fast' },
  { label: 'Car hire', icon: 'car-outline' },
] as const;

export function ServiceSwitcher() {
  return (
    <View style={styles.container}>
      {services.map((service) => {
        const active = service.label === 'Stays';
        return (
          <Pressable key={service.label} accessibilityRole="tab" accessibilityState={{ selected: active }} style={[styles.item, active && styles.active]}>
            <Icon source={service.icon} size={18} color={active ? tokens.color.navy[700] : tokens.color.neutral[600]} />
            <Text numberOfLines={1} style={[styles.label, active && styles.activeLabel]}>
              {service.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%', height: 66, flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  item: {
    flex: 1, height: 66, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, paddingHorizontal: 8, gap: 6, borderRadius: tokens.radius.medium,
  },
  active: { backgroundColor: tokens.color.navy[50] },
  label: {
    color: tokens.color.neutral[600], fontFamily: fontFamily.regular,
    fontSize: 13, lineHeight: 18, letterSpacing: 0, flexShrink: 0,
  },
  activeLabel: { color: tokens.color.navy[700], fontFamily: fontFamily.medium },
});
