import { router } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Modal,
  Alert,
  Pressable,
  ScrollView,
  Switch,
  TextInput,
  View,
} from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";
import { carHireApi, estimateHire, money } from "@/features/car-hire/api";
import { CalendarMonth } from "@/features/date-picker/components/calendar-month";
import {
  type CalendarDate,
  dateKey,
  getDateLabel,
  parseCalendarDate,
  serializeCalendarDate,
} from "@/features/date-picker/date-utils";
import { useAuthStore } from "@/store/auth-store";
import { useCarHireStore } from "@/store/car-hire-store";

// Local calendar dates (not UTC) so late-night bookings don't land on the wrong day.
function localDate(date: Date): CalendarDate {
  return { year: date.getFullYear(), month: date.getMonth(), day: date.getDate() };
}
const MAX_MONTHS_AHEAD = 6;
// Pickup slots every 30 minutes, 5:00am to 10:30pm.
const TIME_SLOTS = Array.from({ length: 36 }, (_, index) => {
  const minutes = 5 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
});

function timeLabel(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  const suffix = hours >= 12 ? "pm" : "am";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function defaultPickupDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return serializeCalendarDate(localDate(tomorrow));
}

// Slots at least an hour from now, so the owner has time to respond.
function availableSlots(pickupDate: string) {
  const soonest = Date.now() + 60 * 60 * 1000;
  return TIME_SLOTS.filter((slot) => new Date(`${pickupDate}T${slot}:00`).getTime() >= soonest);
}

export default function CarHireBookingScreen() {
  const tc = useColors();
  const styles = useStyles();
  const [duration, setDuration] = useState<"hour" | "day">("day");
  const [days, setDays] = useState(1);
  const [interstate, setInterstate] = useState(false);
  const [stops, setStops] = useState<string[]>([]);
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [pickupDate, setPickupDate] = useState(defaultPickupDate);
  const [pickupTime, setPickupTime] = useState("09:00");
  const [picker, setPicker] = useState<"date" | "time" | null>(null);
  const today = localDate(new Date());
  const [shownMonth, setShownMonth] = useState({ year: today.year, month: today.month });
  const monthsAhead = (shownMonth.year - today.year) * 12 + shownMonth.month - today.month;
  const moveMonth = (step: number) =>
    setShownMonth(({ year, month }) => {
      const next = new Date(year, month + step, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  const chooseDate = (date: CalendarDate) => {
    if (dateKey(date) < dateKey(today)) return;
    const value = serializeCalendarDate(date);
    setPickupDate(value);
    const slots = availableSlots(value);
    if (!slots.includes(pickupTime)) setPickupTime(slots[0] ?? "");
    setPicker(slots.length ? "time" : null);
  };
  const car = useCarHireStore((state) => state.selectedCar);
  const setDraft = useCarHireStore((state) => state.setDraft);
  const setBooking = useCarHireStore((state) => state.setBooking);
  const user = useAuthStore((state) => state.user);
  const createBooking = useMutation({
    mutationFn: async () => {
      if (!car || !user) throw new Error("Please sign in and select a car first.");
      const passengerCount = Number(passengers);
      if (!pickup.trim() || !destination.trim()) throw new Error("Enter a pickup and destination.");
      if (!Number.isInteger(passengerCount) || passengerCount < 1) throw new Error("Enter a valid passenger count.");
      const pickupAt = new Date(`${pickupDate}T${pickupTime}:00`);
      if (!pickupTime || Number.isNaN(pickupAt.getTime()) || pickupAt <= new Date()) throw new Error("Choose a future pickup date and time.");
      const draft = {
        pickupAddress: pickup.trim(),
        destinationAddress: destination.trim(),
        stops: stops.map((stop) => stop.trim()).filter(Boolean),
        pickupAt: pickupAt.toISOString(),
        durationUnit: duration,
        durationValue: days,
        passengers: passengerCount,
        interstate,
      } as const;
      setDraft(draft);
      const created = await carHireApi.createBooking({
        userId: user.id,
        car,
        draft,
        clientName: user.name,
        clientEmail: user.email,
        clientPhone: user.phone,
      });
      return carHireApi.getBooking(created.bookingId);
    },
    onSuccess: (booking) => {
      setBooking(booking);
      // Figma CH5: the owner now prices the request before anything is paid.
      router.replace("/car-hire-sending");
    },
    onError: (error) => Alert.alert("Could not send your request", error.message),
  });

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Icon
            source="arrow-left"
            size={29}
            color={tc.fg.neutral[900]}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Booking details</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Where to</Text>
        <FieldLabel label="PICKUP LOCATION" />
        <Input icon="crosshairs-gps" placeholder="e.g. Wuse 2, Abuja" value={pickup} onChangeText={setPickup} />
        <FieldLabel label="DESTINATION" />
        <Input icon="map-marker-outline" placeholder="e.g. Kaduna" value={destination} onChangeText={setDestination} />
        {stops.map((stop, index) => (
          <Input
            key={index}
            icon="map-marker-outline"
            placeholder={`Stop ${index + 1}`}
            value={stop}
            onChangeText={(value) => setStops((current) => current.map((item, itemIndex) => itemIndex === index ? value : item))}
          />
        ))}
        <Pressable
          style={styles.addStop}
          accessibilityRole="button"
          onPress={() => setStops((current) => [...current, ""])}
        >
          <View style={styles.plus}>
            <Icon source="plus" size={20} color={tc.fg.neutral[500]} />
          </View>
          <Text style={styles.addStopText}>Add another stop</Text>
        </Pressable>

        <Text style={styles.pageTitle}>When</Text>
        <View style={styles.twoColumns}>
          <View style={styles.column}>
            <FieldLabel label="PICKUP DATE" />
            <Pressable onPress={() => setPicker("date")}>
              <Input
                icon="calendar-blank-outline"
                placeholder={pickupDate ? getDateLabel(parseCalendarDate(pickupDate)) : "Select date"}
                editable={false}
              />
            </Pressable>
          </View>
          <View style={styles.column}>
            <FieldLabel label="PICKUP TIME" />
            <Pressable onPress={() => setPicker("time")}>
              <Input
                icon="clock-outline"
                placeholder={pickupTime ? timeLabel(pickupTime) : "Select time"}
                editable={false}
              />
            </Pressable>
          </View>
        </View>
        <FieldLabel label="DURATION TYPE" />
        <View style={styles.segmented}>
          <Pressable
            onPress={() => setDuration("hour")}
            style={[
              styles.segment,
              duration === "hour" && styles.segmentActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                duration === "hour" && styles.activeText,
              ]}
            >
              Per hour
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setDuration("day")}
            style={[styles.segment, duration === "day" && styles.segmentActive]}
          >
            <Text
              style={[
                styles.segmentText,
                duration === "day" && styles.activeText,
              ]}
            >
              Per day
            </Text>
          </Pressable>
        </View>
        <FieldLabel
          label={duration === "day" ? "NUMBER OF DAYS" : "NUMBER OF HOURS"}
        />
        <View style={styles.counter}>
          <RoundButton
            icon="minus"
            onPress={() => setDays(Math.max(1, days - 1))}
          />
          <View>
            <Text style={styles.count}>{days}</Text>
            <Text style={styles.unit}>
              {duration === "day" ? "day" : "hour"}
            </Text>
          </View>
          <RoundButton icon="plus" onPress={() => setDays(days + 1)} />
        </View>
        <View style={styles.toggleRow}>
          <View>
            <Text style={styles.toggleTitle}>This trip goes out of state</Text>
            <Text style={styles.toggleHint}>
              Owners may bid differently for interstate trips
            </Text>
          </View>
          <Switch
            value={interstate}
            onValueChange={setInterstate}
            trackColor={{
              false: tc.bg.neutral[200],
              true: tc.bg.green[700],
            }}
            thumbColor={tc.bg.neutral[0]}
          />
        </View>
        <FieldLabel label="PASSENGERS" />
        <Input
          icon="account-outline"
          placeholder="e.g. 2"
          keyboardType="number-pad"
          value={passengers}
          onChangeText={setPassengers}
        />
        {car ? (
          <View style={styles.ownerNote}>
            <Icon source="shield-check-outline" size={18} color={tc.fg.navy[700]} />
            <Text style={styles.ownerNoteText}>
              The owner will review these details and send you a price. Your estimate is{" "}
              {money(estimateHire(car, { durationUnit: duration, durationValue: days, interstate }))}. Nothing is charged until you accept.
            </Text>
          </View>
        ) : null}
      </ScrollView>
      <Modal
        visible={picker !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPicker(null)}
      >
        <Pressable
          style={styles.pickerBackdrop}
          onPress={() => setPicker(null)}
        >
          <Pressable style={styles.pickerCard} onPress={() => {}}>
            <Text style={styles.pickerTitle}>
              {picker === "date" ? "Select pickup date" : "Select pickup time"}
            </Text>
            {picker === "date" ? (
              <View>
                <View style={styles.monthNav}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Previous month"
                    disabled={monthsAhead <= 0}
                    onPress={() => moveMonth(-1)}
                    style={[styles.monthArrow, monthsAhead <= 0 && styles.monthArrowDisabled]}
                  >
                    <Icon source="chevron-left" size={24} color={tc.fg.neutral[900]} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Next month"
                    disabled={monthsAhead >= MAX_MONTHS_AHEAD}
                    onPress={() => moveMonth(1)}
                    style={[styles.monthArrow, monthsAhead >= MAX_MONTHS_AHEAD && styles.monthArrowDisabled]}
                  >
                    <Icon source="chevron-right" size={24} color={tc.fg.neutral[900]} />
                  </Pressable>
                </View>
                <CalendarMonth
                  year={shownMonth.year}
                  month={shownMonth.month}
                  start={parseCalendarDate(pickupDate)}
                  end={null}
                  onSelect={chooseDate}
                  showWeekdays
                />
                <Text style={styles.pickerHint}>Past dates can&apos;t be chosen.</Text>
              </View>
            ) : (
              <ScrollView style={styles.timeScroll} contentContainerStyle={styles.timeGrid}>
                {availableSlots(pickupDate).length === 0 ? (
                  <Text style={styles.pickerHint}>No pickup times left on this day. Choose another date.</Text>
                ) : (
                  availableSlots(pickupDate).map((slot) => (
                    <Pressable
                      key={slot}
                      accessibilityRole="button"
                      onPress={() => {
                        setPickupTime(slot);
                        setPicker(null);
                      }}
                      style={[styles.timeChip, slot === pickupTime && styles.timeChipActive]}
                    >
                      <Text style={[styles.timeChipText, slot === pickupTime && styles.timeChipTextActive]}>
                        {timeLabel(slot)}
                      </Text>
                    </Pressable>
                  ))
                )}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={() => createBooking.mutate()}
          disabled={createBooking.isPending || !car}
          style={[styles.submit, (createBooking.isPending || !car) && styles.submitDisabled]}
        >
          <Text style={styles.submitText}>{createBooking.isPending ? "Sending…" : "Send to owner"}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function FieldLabel({ label }: { label: string }) {
  const styles = useStyles();
  return <Text style={styles.label}>{label}</Text>;
}
function Input({
  icon,
  placeholder,
  keyboardType,
  editable = true,
  value,
  onChangeText,
}: {
  icon: string;
  placeholder: string;
  keyboardType?: "number-pad";
  editable?: boolean;
  value?: string;
  onChangeText?: (value: string) => void;
}) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={styles.input}>
      <Icon source={icon} size={20} color={tc.fg.neutral[500]} />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={tc.fg.neutral[400]}
        style={styles.inputText}
        keyboardType={keyboardType}
        editable={editable}
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}
function RoundButton({ icon, onPress }: { icon: string; onPress: () => void }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.roundButton}
    >
      <Icon source={icon} size={20} color={tc.fg.neutral[900]} />
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  ownerNote: { flexDirection: 'row', gap: 10, marginTop: 16, padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.navy[50] },
  ownerNoteText: { flex: 1, color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  header: {
    height: 80,
    backgroundColor: tc.bg.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 15,
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 20,
  },
  content: { padding: 32, gap: 16, paddingBottom: 28 },
  pageTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 20,
    marginTop: 10,
    marginBottom: 2,
  },
  label: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 13,
    marginTop: 2,
  },
  input: {
    minHeight: 55,
    borderWidth: 1.5,
    borderColor: tc.bg.neutral[200],
    borderRadius: 18,
    backgroundColor: tc.bg.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    gap: 16,
  },
  inputText: {
    flex: 1,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  addStop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginVertical: 10,
  },
  plus: {
    width: 40,
    height: 40,
    borderWidth: 1.5,
    borderColor: tc.bg.neutral[200],
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
  },
  addStopText: {
    color: tc.fg.navy[700],
    fontFamily: fontFamily.regular,
    fontSize: 18,
  },
  twoColumns: { flexDirection: "row", gap: 20 },
  column: { flex: 1, gap: 10 },
  segmented: {
    flexDirection: "row",
    backgroundColor: tc.bg.neutral[0],
    borderRadius: 36,
    gap: 10,
  },
  segment: {
    flex: 1,
    height: 40,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    // gap: 5,
    borderColor: tc.bg.neutral[200],
  },
  segmentActive: {
    borderColor: tc.bg.navy[700],
    backgroundColor: tc.bg.navy[50],
  },
  segmentText: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  activeText: { color: tc.fg.navy[700] },
  counter: {
    height: 90,
    borderWidth: 1.5,
    borderColor: tc.bg.neutral[200],
    borderRadius: 20,
    backgroundColor: tc.bg.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  roundButton: {
    width: 40,
    height: 40,
    borderWidth: 3,
    borderColor: tc.bg.neutral[200],
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  count: {
    textAlign: "center",
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 30,
    lineHeight: 30,
  },
  unit: {
    textAlign: "center",
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 14,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginVertical: 18,
  },
  toggleTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 18,
  },
  toggleHint: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    marginTop: 3,
  },
  pickerBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 28,
  },
  pickerCard: {
    backgroundColor: tc.bg.neutral[0],
    borderRadius: 24,
    padding: 24,
  },
  pickerTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 20,
    color: tc.fg.neutral[900],
    marginBottom: 12,
  },
  pickerHint: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tc.fg.neutral[500],
    marginTop: 8,
  },
  monthNav: {
    position: "absolute",
    right: 0,
    top: 42,
    flexDirection: "row",
    gap: 4,
    zIndex: 1,
  },
  monthArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  monthArrowDisabled: { opacity: 0.3 },
  timeScroll: { maxHeight: 360 },
  timeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  timeChip: {
    width: "31%",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    alignItems: "center",
  },
  timeChipActive: {
    backgroundColor: tc.bg.navy[700],
    borderColor: tc.bg.navy[700],
  },
  timeChipText: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: tc.fg.neutral[900],
  },
  timeChipTextActive: { color: tc.fg.neutral[0] },
  pickerOption: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
  },
  pickerOptionText: {
    fontFamily: fontFamily.regular,
    fontSize: 17,
    color: tc.fg.neutral[900],
  },
  footer: {
    padding: 32,
    borderTopWidth: 1,
    borderTopColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
  },
  submit: {
    height: 52,
    borderRadius: 18,
    backgroundColor: tc.bg.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  submitDisabled: { opacity: 0.5 },
  submitText: {
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
}));
