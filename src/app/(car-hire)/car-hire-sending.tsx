import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

const victorAvatar =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-gbb8DGzLAaAHiblfXflPqzarfWm03C.png";

export default function CarHireSendingScreen() {
  useEffect(() => {
    const timer = setTimeout(() => router.replace("/car-hire-offer"), 2200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Image
          source={{ uri: victorAvatar }}
          style={styles.avatar}
          contentFit="cover"
          accessibilityLabel="Victor"
        />
        <Text style={styles.title}>Sending to Victor</Text>
        <Text style={styles.subtitle}>
          Waiting for Victor to price your hire from{`\n`}Wuse 2 to Kaduna.
        </Text>
        <View
          style={styles.progressTrack}
          accessibilityLabel="Request progress"
        >
          <View style={styles.progress} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: "30%",
  },
  avatar: {
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: tokens.color.neutral[200],
    marginBottom: 34,
  },
  title: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 52,
    lineHeight: 62,
    textAlign: "center",
  },
  subtitle: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 28,
    lineHeight: 42,
    textAlign: "center",
    marginTop: 34,
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    backgroundColor: tokens.color.neutral[200],
    overflow: "hidden",
    marginTop: 72,
  },
  progress: {
    width: "38%",
    height: "100%",
    backgroundColor: tokens.color.navy[700],
  },
});
