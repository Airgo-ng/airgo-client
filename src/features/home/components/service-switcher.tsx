import { Pressable, View, useWindowDimensions } from "react-native";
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
  // Five tabs share one row, so narrow phones get tighter spacing and a slightly smaller label.
  const compact = useWindowDimensions().width < 380;

  return (
    <View style={styles.wrap}>
    <View style={[styles.container, compact && styles.containerCompact]}>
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
            style={[styles.item, compact && styles.itemCompact, active && styles.activeItem, !service.enabled && styles.disabled]}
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
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              maxFontSizeMultiplier={1.15}
              style={[styles.label, compact && styles.labelCompact, active && styles.activeLabel]}
            >
              {service.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  // Same inset on every service home; on tablets the row stays phone-width and centred.
  wrap: { width: "100%", alignItems: "center", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  container: {
    maxWidth: tokens.contentWidth,
    width: "100%",
    minHeight: 66,
    flexDirection: "row",
    alignItems: "stretch",
    gap: 8,
  },
  item: {
    flex: 1,
    minWidth: 0,
    minHeight: 66,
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
    flexShrink: 1,
  },
  containerCompact: { gap: 4 },
  itemCompact: { paddingHorizontal: 2, gap: 4 },
  labelCompact: { fontSize: 12, lineHeight: 16 },
  activeItem: { backgroundColor: tc.bg.navy[50] },
  activeLabel: { color: tc.fg.navy[700], fontFamily: fontFamily.medium },
}));
