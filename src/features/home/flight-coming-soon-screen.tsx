import { StyleSheet, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { BottomNavigation } from "@/features/home/components/bottom-navigation";
import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

export function FlightComingSoonScreen() {
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Icon source="airplane" size={42} color={tokens.color.navy[700]} />
        </View>
        <Text style={styles.title}>Flights are coming soon</Text>
        <Text style={styles.description}>
          We are preparing a better way to discover and book your next flight.
        </Text>
        <View style={styles.notice}>
          <Icon
            source="bell-outline"
            size={22}
            color={tokens.color.navy[700]}
          />
          <Text style={styles.noticeText}>
            We&apos;ll let you know when flights are available.
          </Text>
        </View>
      </View>
      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  iconCircle: {
    width: 92,
    height: 92,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 46,
    backgroundColor: tokens.color.navy[50],
    marginBottom: 24,
  },
  title: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 28,
    lineHeight: 36,
    textAlign: "center",
    letterSpacing: -0.4,
  },
  description: {
    maxWidth: 320,
    marginTop: 12,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 28,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.neutral[0],
  },
  noticeText: {
    flex: 1,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default FlightComingSoonScreen;
