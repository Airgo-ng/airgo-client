import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Icon, Text } from "react-native-paper";

import { useServiceStore, type HomeService } from "@/store/service-store";
import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

const services = [
  { label: "Stays", icon: "bed", key: "stays" as HomeService, enabled: true },
  {
    label: "Rides",
    icon: "train-car",
    key: "rides" as HomeService,
    enabled: true,
  },
  {
    label: "Car hire",
    icon: "car-outline",
    key: "car-hire" as HomeService,
    enabled: true,
  },
  {
    label: "Flights",
    icon: "airplane",
    key: "flights" as HomeService,
    enabled: false,
  },
  {
    label: "Send",
    icon: "bike-fast",
    key: "send" as HomeService,
    enabled: true,
  },
] as const;

export function ServiceSwitcher() {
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
            onPress={() => {
              setActiveService(service.key);
              if (service.key === "send") router.push("/send");
            }}
            style={[
              styles.item,
              active && styles.active,
              !service.enabled && styles.disabled,
            ]}
          >
            <Icon
              source={service.icon}
              size={18}
              color={
                active ? tokens.color.navy[700] : tokens.color.neutral[600]
              }
            />
            <Text
              numberOfLines={1}
              style={[styles.label, active && styles.activeLabel]}
            >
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
  },
  active: { backgroundColor: tokens.color.navy[50] },
  disabled: { opacity: 0.45 },
  label: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
    flexShrink: 0,
  },
  activeLabel: { color: tokens.color.navy[700], fontFamily: fontFamily.medium },
});
