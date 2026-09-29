import { router } from "expo-router";
import { Linking, Pressable, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

const HELP_NUMBER = "+2348000000000";

export function SendDeliveryReceiptScreen() {
  const tc = useColors();
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.content}>
        <View style={styles.successIcon}>
          <Icon source="check" size={34} color={tc.fg.success[600]} />
        </View>
        <Text style={styles.title}>Package delivered</Text>
        <Text style={styles.subtitle}>
          Jabi · Chidinma confirmed with her code
        </Text>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Paid to Tunde at pickup</Text>
          <Text style={styles.amount}>₦2,150</Text>
          <View style={styles.proof}>
            <Icon source="bank" size={32} color={tc.fg.neutral[500]} />
            <View style={styles.proofText}>
              <Text style={styles.proofTitle}>Proof of delivery</Text>
              <Text style={styles.proofBody}>
                Chidinma confirmed with her delivery code
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.ratingCard}>
          <Text style={styles.ratingPrompt}>
            How was your delivery with Tunde?
          </Text>
          <Text style={styles.stars}>
            ★★★★<Text style={styles.emptyStar}>☆</Text>
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => Linking.openURL(`tel:${HELP_NUMBER}`)}
          style={styles.helpButton}
        >
          <Text style={styles.helpText}>Get help with this delivery</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("./send")}
          style={styles.doneButton}
        >
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 64,
  },
  successIcon: {
    width: 128,
    height: 128,
    borderRadius: 64,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.success[50],
  },
  title: {
    marginTop: 32,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 42,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 24,
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 20,
    textAlign: "center",
  },
  card: {
    width: "100%",
    marginTop: 56,
    padding: 32,
    borderRadius: 24,
    backgroundColor: "#fff",
  },
  cardLabel: {
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 20,
    textAlign: "center",
  },
  amount: {
    marginTop: 18,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 52,
    textAlign: "center",
  },
  proof: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    marginTop: 24,
    padding: 20,
    borderRadius: 18,
    backgroundColor: tc.bg.neutral[50],
  },
  proofText: { flex: 1 },
  proofTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 22,
  },
  proofBody: {
    marginTop: 6,
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 17,
  },
  ratingCard: {
    width: "100%",
    marginTop: 32,
    padding: 34,
    borderRadius: 24,
    alignItems: "center",
    backgroundColor: "#fff",
  },
  ratingPrompt: {
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 20,
  },
  stars: {
    marginTop: 20,
    color: tc.fg.amber[400],
    fontSize: 38,
    letterSpacing: 6,
  },
  emptyStar: { color: tc.fg.neutral[300] },
  actions: {
    gap: 14,
    padding: 32,
    borderTopWidth: 1,
    borderTopColor: tc.bg.neutral[200],
    backgroundColor: "#fff",
  },
  helpButton: {
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: tc.bg.neutral[200],
  },
  helpText: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 20,
  },
  doneButton: {
    height: 72,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: tc.bg.amber[400],
  },
  doneText: {
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
    fontFamily: fontFamily.medium,
    fontSize: 22,
  },
}));

export default SendDeliveryReceiptScreen;
