import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GuestCounterRow } from '@/features/guests/components/guest-counter-row';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function GuestsScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const savedRooms = useStaySearchStore((state) => state.rooms);
  const savedAdults = useStaySearchStore((state) => state.adults);
  const savedChildren = useStaySearchStore((state) => state.children);
  const setGuests = useStaySearchStore((state) => state.setGuests);
  const [rooms, setRooms] = useState(savedRooms);
  const [adults, setAdults] = useState(savedAdults);
  const [children, setChildren] = useState(savedChildren);

  function applyGuests() {
    setGuests(rooms, adults, children);
    router.back();
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Pressable accessibilityLabel="Close guest selector" onPress={() => router.back()} style={StyleSheet.absoluteFill} />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>Who is coming?</Text>
          <IconButton accessibilityLabel="Close" icon="close" iconColor={tc.fg.neutral[900]} size={27} onPress={() => router.back()} />
        </View>
        <View style={styles.counters}>
          <GuestCounterRow label="Rooms" value={rooms} minimum={1} maximum={10} onChange={setRooms} showDivider />
          <GuestCounterRow label="Adults" description="Ages 13 or above" value={adults} minimum={1} maximum={20} onChange={setAdults} showDivider />
          <GuestCounterRow label="Children" description="Ages 0 to 12" value={children} minimum={0} maximum={10} onChange={setChildren} />
        </View>
        <Button
          mode="contained"
          buttonColor={tc.bg.amber[400]}
          textColor={tokens.color.neutral[900]}
          style={styles.applyButton}
          contentStyle={styles.applyButtonContent}
          labelStyle={styles.applyButtonLabel}
          onPress={applyGuests}>
          Apply
        </Button>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(5, 5, 12, 0.96)' },
  sheet: {
    width: '100%',
    maxWidth: 390,
    minHeight: 378,
    paddingHorizontal: 16,
    backgroundColor: tc.bg.neutral[0],
    borderTopLeftRadius: tokens.radius.large,
    borderTopRightRadius: tokens.radius.large,
  },
  handle: {
    width: 36,
    height: 4,
    alignSelf: 'center',
    marginTop: 10,
    borderRadius: tokens.radius.pill,
    backgroundColor: tc.bg.neutral[200],
  },
  header: {
    height: 61,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.04,
  },
  counters: { marginBottom: 16 },
  applyButton: { borderRadius: tokens.radius.small },
  applyButtonContent: { height: 52 },
  applyButtonLabel: { fontFamily: fontFamily.medium, fontSize: 18, lineHeight: 24 },
}));
