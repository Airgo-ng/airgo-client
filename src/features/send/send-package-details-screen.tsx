import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from "react-native";
import { ActivityIndicator, Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";
import { sendApi } from "./api";
import { useDeliveryStore, type PackageSize } from "@/store/delivery-store";

const PACKAGE_SIZES = [
  {
    label: "Document",
    limit: "Up to 0.5 kg",
    detail: "Envelope, papers, ID cards",
  },
  { label: "Small", limit: "Up to 2 kg", detail: "Fits in a small bag" },
  { label: "Medium", limit: "Up to 8 kg", detail: "Shoebox to small carton" },
  {
    label: "Large",
    limit: "Up to 20 kg",
    detail: "Big box, may need both hands",
  },
];

export function SendPackageDetailsScreen() {
  const pickup = useDeliveryStore((state) => state.pickupLocation);
  const dropoff = useDeliveryStore((state) => state.dropoffLocation);
  const setDraft = useDeliveryStore((state) => state.setDraft);
  const setRequestId = useDeliveryStore((state) => state.setRequestId);
  const [packageSize, setPackageSize] = useState<PackageSize>("Small");
  const [fragile, setFragile] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [description, setDescription] = useState("");
  const [payer, setPayer] = useState<"pickup" | "dropoff">("pickup");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  async function requestRider() {
    if (!pickup || !dropoff) {
      setError("Choose a destination and allow pickup location access first.");
      return;
    }
    if (!recipientName.trim() || !recipientPhone.trim()) {
      setError("Enter the recipient's name and phone number.");
      return;
    }

    const details = {
      packageSize,
      fragile,
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      description: description.trim(),
      payer,
    };
    setError(undefined);
    setSubmitting(true);
    try {
      const response = await sendApi.create(pickup, dropoff, details);
      setDraft(details);
      setRequestId(response.rideRequestId);
      router.replace("./rider-search");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "We could not request a rider.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Icon
            source="arrow-left"
            size={28}
            color={tokens.color.neutral[900]}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Package details</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionTitle}>Package size</Text>
        <Text style={styles.sectionHint}>
          Riders see this before bidding, so be accurate
        </Text>
        <View style={styles.sizeList}>
          {PACKAGE_SIZES.map((item) => {
            const selected = packageSize === item.label;
            return (
              <Pressable
                key={item.label}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setPackageSize(item.label as PackageSize)}
                style={[styles.sizeCard, selected && styles.selectedCard]}
              >
                <View style={[styles.boxIcon, selected && styles.selectedIcon]}>
                  <Icon
                    source="cube-outline"
                    size={19}
                    color={
                      selected
                        ? tokens.color.neutral[0]
                        : tokens.color.neutral[500]
                    }
                  />
                </View>
                <View style={styles.sizeCopy}>
                  <Text
                    style={[styles.sizeTitle, selected && styles.selectedText]}
                  >
                    {item.label}{" "}
                    <Text
                      style={[
                        styles.sizeLimit,
                        selected && styles.selectedText,
                      ]}
                    >
                      {item.limit}
                    </Text>
                  </Text>
                  <Text
                    style={[styles.sizeDetail, selected && styles.selectedText]}
                  >
                    {item.detail}
                  </Text>
                </View>
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected && <View style={styles.radioDot} />}
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.fragileCard}>
          <View>
            <Text style={styles.fragileTitle}>This package is fragile</Text>
            <Text style={styles.fieldHint}>
              Rider handles it with extra care
            </Text>
          </View>
          <Switch
            value={fragile}
            onValueChange={setFragile}
            trackColor={{
              false: tokens.color.neutral[200],
              true: tokens.color.navy[200],
            }}
            thumbColor={tokens.color.neutral[0]}
          />
        </View>

        <Text style={styles.sectionTitle}>Recipient</Text>
        <Field
          label="RECIPIENT NAME"
          value={recipientName}
          onChangeText={setRecipientName}
          placeholder="Recipient name"
        />
        <Field
          label="RECIPIENT PHONE"
          value={recipientPhone}
          onChangeText={setRecipientPhone}
          placeholder="e.g. 0803 000 0000"
          keyboardType="phone-pad"
        />
        <Field
          label="DESCRIPTION OF PACKAGE"
          value={description}
          onChangeText={setDescription}
          placeholder="e.g. Documents, no special handling"
        />

        <Text style={styles.sectionTitle}>Who pays the rider?</Text>
        <PayerCard
          selected={payer === "pickup"}
          title="I pay at pickup"
          detail="Cash or transfer to the rider when they collect"
          onPress={() => setPayer("pickup")}
        />
        <PayerCard
          selected={payer === "dropoff"}
          title="Recipient pays at drop-off"
          detail="Recipient pays the rider when she receives it"
          onPress={() => setPayer("dropoff")}
        />
      </ScrollView>
      <View style={styles.footer}>
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <Pressable
          accessibilityRole="button"
          disabled={submitting}
          style={[styles.requestButton, submitting && styles.disabled]}
          onPress={() => void requestRider()}
        >
          {submitting ? <ActivityIndicator color={tokens.color.neutral[900]} /> : <Text style={styles.requestText}>Request a rider</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: "phone-pad";
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={tokens.color.neutral[400]}
        style={styles.input}
        keyboardType={keyboardType}
      />
    </View>
  );
}

function PayerCard({
  selected,
  title,
  detail,
  onPress,
}: {
  selected: boolean;
  title: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.payerCard, selected && styles.selectedCard]}
    >
      <View style={styles.payerCopy}>
        <Text style={[styles.payerTitle, selected && styles.selectedText]}>
          {title}
        </Text>
        <Text style={[styles.payerDetail, selected && styles.selectedText]}>
          {detail}
        </Text>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioDot} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  header: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 28,
    paddingHorizontal: 28,
    backgroundColor: tokens.color.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
  },
  headerTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 22,
  },
  content: { padding: 28, paddingBottom: 32, gap: 14 },
  sectionTitle: {
    marginTop: 9,
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 25,
    lineHeight: 25,
  },
  sectionHint: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 2,
  },
  sizeList: { gap: 14 },
  sizeCard: {
    minHeight: 57,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  selectedCard: {
    borderColor: tokens.color.navy[700],
    backgroundColor: tokens.color.navy[50],
  },
  boxIcon: {
    width: 33,
    height: 33,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    backgroundColor: tokens.color.neutral[50],
  },
  selectedIcon: { backgroundColor: tokens.color.navy[700] },
  sizeCopy: { flex: 1 },
  sizeTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 31,
  },
  sizeLimit: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 13,
  },
  sizeDetail: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 25,
  },
  selectedText: { color: tokens.color.navy[700] },
  radio: {
    width: 17,
    height: 17,
    borderRadius: 17,
    borderWidth: 3,
    borderColor: tokens.color.neutral[200],
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: tokens.color.navy[700],
    backgroundColor: tokens.color.navy[700],
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.neutral[0],
  },
  fragileCard: {
    minHeight: 114,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  fragileTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
  },
  fieldHint: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    marginTop: 3,
  },
  field: { gap: 8, marginTop: 8 },
  fieldLabel: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.medium,
    fontSize: 13,
  },
  input: {
    minHeight: 50,
    paddingHorizontal: 20,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  payerCard: {
    minHeight: 90,
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    gap: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  payerCopy: { flex: 1 },
  payerTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  payerDetail: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    marginTop: 4,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  requestButton: {
    minHeight: 58,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.amber[400],
  },
  requestText: {
    color: tokens.color.neutral[950],
    fontFamily: fontFamily.bold,
    fontSize: 18,
  },
  error: { color: tokens.color.danger, fontFamily: fontFamily.regular, fontSize: 13, textAlign: "center" },
  disabled: { opacity: 0.65 },
});

export default SendPackageDetailsScreen;
