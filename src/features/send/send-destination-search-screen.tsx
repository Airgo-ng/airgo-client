import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Text } from "react-native-paper";

import { SearchHeader } from "@/features/destination-search/components/search-header";
import { SuggestionRow } from "@/features/destination-search/components/suggestion-row";
import { useStaySearchStore } from "@/store/stay-search-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

const LOCATIONS = [
  {
    title: "Jabi Motor Park",
    subtitle: "Bimbo Akintola Way, Abuja",
    icon: "map-marker-outline",
  },
  {
    title: "Jabi Lake Mall",
    subtitle: "Jabi, Abuja",
    icon: "map-marker-outline",
  },
  {
    title: "Jabi District",
    subtitle: "Abuja",
    icon: "office-building-outline",
  },
  {
    title: "Jabi Boat Club",
    subtitle: "Jabi Lake, Abuja",
    icon: "map-marker-outline",
  },
];

export function SendDestinationSearchScreen() {
  const styles = useStyles();
  const tc = useColors();
  const destination = useStaySearchStore((state) => state.destination);
  const setDestination = useStaySearchStore((state) => state.setDestination);
  const [query, setQuery] = useState(destination);
  const filteredLocations = LOCATIONS.filter((location) =>
    `${location.title} ${location.subtitle}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  function selectLocation(location: string) {
    setDestination(location);
    router.back();
  }

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <SearchHeader
        query={query}
        placeholder="Where to?"
        onBack={() => router.back()}
        onChangeQuery={setQuery}
        onSubmit={() => query.trim() && selectLocation(query.trim())}
      />
      <View style={styles.pickupRow}>
        <View style={styles.pickupDot} />
        <View style={styles.pickupCopy}>
          <Text style={styles.pickupLabel}>PICKUP</Text>
          <Text style={styles.pickupValue}>Wuse 2, Abuja</Text>
        </View>
        <Text style={styles.change}>Change</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.results}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {filteredLocations.map((location) => (
          <SuggestionRow
            key={location.title}
            icon={location.icon}
            title={location.title}
            subtitle={location.subtitle}
            onPress={() => selectLocation(location.title)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  pickupRow: {
    minHeight: 86,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 32,
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
  },
  pickupDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: tc.bg.success[600],
  },
  pickupCopy: { flex: 1, minWidth: 0 },
  pickupLabel: {
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  pickupValue: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 23,
  },
  change: {
    color: tc.fg.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 15,
  },
  results: { paddingBottom: 24 },
}));
