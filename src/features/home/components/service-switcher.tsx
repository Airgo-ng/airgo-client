import { Pressable, View } from "react-native";
import { Icon, Text } from "react-native-paper";

import { useServiceStore, type HomeService } from "@/store/service-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

// Order follows the Figma home screen: Flights, Stays, Rides, Send, Car hire.
const services = [
  { label: "Flights", icon: "airplane", key: "flights" as HomeService, enabled: true },
  { label: "Stays", icon: "bed", key: "stays" as HomeService, enabled: true },
  { label: "Rides", icon: "train-car", key: "rides" as HomeService, enabled: true },
  { label: "Send", icon: "bike-fast", key: "send" as HomeService, enabled: true },
  { label: "Car hire", icon: "car-outline", key: "car-hire" as HomeService, enabled: true },
] as const;

export function ServiceSwitcher() {
  const tc = useColors();
  const styles = useStyles();
  const activeService = useServiceStore((state) => state.activeService);
  const setActiveService = useServiceStore((state) => state.setActiveService);

  return (
    <View style={styles.container}>
      {services.map((service) => {
        const active = service.key === activeService;
        return (
          <Pressable
            key={service.label}
            accessibilityRole="tab"
            accessibilityState={{
              selected: active,
              disabled: !service.enabled,
            }}
            disabled={!service.enabled}
            onPress={() => setActiveService(service.key)}
            style={[styles.item, active && styles.activeItem, !service.enabled && styles.disabled]}
          >
            <View style={styles.iconSlot}>
              <Icon
                source={service.icon}
                size={18}
                color={
                  active ? tc.fg.navy[700] : tc.fg.neutral[600]
                }
              />
            </View>
            <Text numberOfLines={1} style={[styles.label, active && styles.activeLabel]}>
              {service.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  container: {
    width: "100%",
    height: 66,
    flexDirection: "row",
    alignItems: "stretch",
    gap: 8,
  },
  item: {
    flex: 1,
    minWidth: 0,
    height: 66,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 4,
    gap: 6,
    borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.neutral[0],
  },
  iconSlot: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: { opacity: 0.45 },
  label: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
    flexShrink: 0,
  },
  activeItem: { backgroundColor: tc.bg.navy[50] },
  activeLabel: { color: tc.fg.navy[700], fontFamily: fontFamily.medium },
}));
