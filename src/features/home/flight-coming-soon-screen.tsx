import { useServiceStore } from "@/store/service-store";

import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon, Text } from "react-native-paper";

import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

export function FlightComingSoonScreen() {
  const setActiveService = useServiceStore((state) => state.setActiveService);

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <Pressable
        accessibilityLabel="Go back"
        accessibilityRole="button"
        onPress={() => setActiveService("car-hire")}
        style={styles.backButton}
      >
        <Icon source="arrow-left" size={24} color={tokens.color.neutral[900]} />
        <Text style={styles.backLabel}>Back</Text>
      </Pressable>

      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Icon source="airplane" size={42} color={tokens.color.navy[700]} />
        </View>
        <Text style={styles.title}>Flights are coming soon</Text>
        <Text style={styles.description}>
          We&apos;re working on making flight bookings simple and reliable.
          Check back soon.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.color.neutral[50],
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  backLabel: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 16,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingBottom: 80,
  },
  iconCircle: {
    width: 112,
    height: 112,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    borderRadius: 56,
    backgroundColor: tokens.color.navy[50],
  },
  title: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 30,
    textAlign: "center",
  },
  description: {
    maxWidth: 340,
    marginTop: 14,
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 17,
    lineHeight: 25,
    textAlign: "center",
  },
});
