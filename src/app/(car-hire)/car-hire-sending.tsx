import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import { Animated, View } from "react-native";
import { Text } from "react-native-paper";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

const victorAvatar =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-gbb8DGzLAaAHiblfXflPqzarfWm03C.png";

export default function CarHireSendingScreen() {
  const styles = useStyles();
  const tc = useColors();
  const [progress] = useState(() => new Animated.Value(0.38));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 2200,
      useNativeDriver: false,
    }).start();
    const timer = setTimeout(() => router.replace("/car-hire-offer"), 2200);
    return () => clearTimeout(timer);
  }, [progress]);

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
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
          <Animated.View
            style={[
              styles.progress,
              {
                width: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: "30%",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 72,
    backgroundColor: tc.bg.neutral[200],
    marginBottom: 6,
  },
  title: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 25,
    lineHeight: 30,
    textAlign: "center",
  },
  subtitle: {
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 10,
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    backgroundColor: tc.bg.neutral[200],
    overflow: "hidden",
    marginTop: 72,
  },
  progress: {
    width: "38%",
    height: "100%",
    backgroundColor: tc.bg.navy[700],
  },
}));
