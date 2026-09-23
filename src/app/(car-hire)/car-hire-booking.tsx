import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from "react-native";
import { Icon, Text } from "react-native-paper";

import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

export default function CarHireBookingScreen() {
  const [duration, setDuration] = useState<"hour" | "day">("day");
  const [days, setDays] = useState(1);
  const [interstate, setInterstate] = useState(false);
  const [stops, setStops] = useState<string[]>([]);
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [picker, setPicker] = useState<"date" | "time" | null>(null);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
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
            color={tokens.color.neutral[900]}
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
        <Input icon="crosshairs-gps" placeholder="e.g. Wuse 2, Abuja" />
        <FieldLabel label="DESTINATION" />
        <Input icon="map-marker-outline" placeholder="e.g. Kaduna" />
        {stops.map((_, index) => (
          <Input
            key={index}
            icon="map-marker-outline"
            placeholder={`Stop ${index + 1}`}
          />
        ))}
        <Pressable
          style={styles.addStop}
          accessibilityRole="button"
          onPress={() => setStops((current) => [...current, ""])}
        >
          <View style={styles.plus}>
            <Icon source="plus" size={20} color={tokens.color.neutral[500]} />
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
                placeholder={pickupDate || "Select date"}
                editable={false}
              />
            </Pressable>
          </View>
          <View style={styles.column}>
            <FieldLabel label="PICKUP TIME" />
            <Pressable onPress={() => setPicker("time")}>
              <Input
                icon="clock-outline"
                placeholder={pickupTime || "Select time"}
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
              false: tokens.color.neutral[200],
              true: tokens.color.green[700],
            }}
            thumbColor={tokens.color.neutral[0]}
          />
        </View>
        <FieldLabel label="PASSENGERS" />
        <Input
          icon="account-outline"
          placeholder="e.g. 2"
          keyboardType="number-pad"
        />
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
          <View style={styles.pickerCard}>
            <Text style={styles.pickerTitle}>
              {picker === "date" ? "Select pickup date" : "Select pickup time"}
            </Text>
            {(picker === "date"
              ? ["Fri, 19 Sep 2026", "Sat, 20 Sep 2026", "Sun, 21 Sep 2026"]
              : ["8:00 AM", "10:00 AM", "12:00 PM", "3:00 PM"]
            ).map((option) => (
              <Pressable
                key={option}
                style={styles.pickerOption}
                onPress={() => {
                  picker === "date"
                    ? setPickupDate(option)
                    : setPickupTime(option);
                  setPicker(null);
                }}
              >
                <Text style={styles.pickerOptionText}>{option}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/car-hire-sending")}
          style={styles.submit}
        >
          <Text style={styles.submitText}>Send to owner</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function FieldLabel({ label }: { label: string }) {
  return <Text style={styles.label}>{label}</Text>;
}
function Input({
  icon,
  placeholder,
  keyboardType,
  editable = true,
}: {
  icon: string;
  placeholder: string;
  keyboardType?: "number-pad";
  editable?: boolean;
}) {
  return (
    <View style={styles.input}>
      <Icon source={icon} size={20} color={tokens.color.neutral[500]} />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={tokens.color.neutral[400]}
        style={styles.inputText}
        keyboardType={keyboardType}
        editable={editable}
      />
    </View>
  );
}
function RoundButton({ icon, onPress }: { icon: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.roundButton}
    >
      <Icon source={icon} size={20} color={tokens.color.neutral[900]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  header: {
    height: 80,
    backgroundColor: tokens.color.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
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
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 20,
  },
  content: { padding: 32, gap: 16, paddingBottom: 28 },
  pageTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 20,
    marginTop: 10,
    marginBottom: 2,
  },
  label: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 13,
    marginTop: 2,
  },
  input: {
    minHeight: 55,
    borderWidth: 1.5,
    borderColor: tokens.color.neutral[200],
    borderRadius: 18,
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    gap: 16,
  },
  inputText: {
    flex: 1,
    color: tokens.color.neutral[900],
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
    borderColor: tokens.color.neutral[200],
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
  },
  addStopText: {
    color: tokens.color.navy[700],
    fontFamily: fontFamily.regular,
    fontSize: 18,
  },
  twoColumns: { flexDirection: "row", gap: 20 },
  column: { flex: 1, gap: 10 },
  segmented: {
    flexDirection: "row",
    backgroundColor: tokens.color.neutral[0],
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
    borderColor: tokens.color.neutral[200],
  },
  segmentActive: {
    borderColor: tokens.color.navy[700],
    backgroundColor: tokens.color.navy[50],
  },
  segmentText: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  activeText: { color: tokens.color.navy[700] },
  counter: {
    height: 90,
    borderWidth: 1.5,
    borderColor: tokens.color.neutral[200],
    borderRadius: 20,
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  roundButton: {
    width: 40,
    height: 40,
    borderWidth: 3,
    borderColor: tokens.color.neutral[200],
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  count: {
    textAlign: "center",
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 30,
    lineHeight: 30,
  },
  unit: {
    textAlign: "center",
    color: tokens.color.neutral[400],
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
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 18,
  },
  toggleHint: {
    color: tokens.color.neutral[600],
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
    backgroundColor: tokens.color.neutral[0],
    borderRadius: 24,
    padding: 24,
  },
  pickerTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 20,
    color: tokens.color.neutral[900],
    marginBottom: 12,
  },
  pickerOption: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
  },
  pickerOptionText: {
    fontFamily: fontFamily.regular,
    fontSize: 17,
    color: tokens.color.neutral[900],
  },
  footer: {
    padding: 32,
    borderTopWidth: 1,
    borderTopColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  submit: {
    height: 52,
    borderRadius: 18,
    backgroundColor: tokens.color.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
});
