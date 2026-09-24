import { ChevronDown, Search, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { NIGERIAN_BANKS, type Bank } from "@/features/auth/banks";
import { tokens } from "@/theme/tokens";

type BankSelectFieldProps = {
  value?: string; // bank code
  onSelect: (bank: Bank) => void;
  error?: string;
};

export function BankSelectField({
  value,
  onSelect,
  error,
}: BankSelectFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedBank = NIGERIAN_BANKS.find((bank) => bank.code === value);
  const filteredBanks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return NIGERIAN_BANKS;
    return NIGERIAN_BANKS.filter((bank) =>
      bank.name.toLowerCase().includes(normalized),
    );
  }, [query]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>BANK (WHERE WE PAY YOU)</Text>
      <Pressable
        onPress={() => setIsOpen(true)}
        style={[styles.trigger, Boolean(error) && styles.triggerError]}
      >
        <Text style={selectedBank ? styles.valueText : styles.placeholderText}>
          {selectedBank?.name ?? "Choose your bank"}
        </Text>
        <ChevronDown size={18} color={tokens.color.neutral[600]} />
      </Pressable>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Modal
        visible={isOpen}
        animationType="slide"
        onRequestClose={() => setIsOpen(false)}
      >
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose your bank</Text>
            <Pressable
              onPress={() => setIsOpen(false)}
              hitSlop={8}
              accessibilityLabel="Close"
            >
              <X size={22} color={tokens.color.neutral[900]} />
            </Pressable>
          </View>
          <View style={styles.searchWrapper}>
            <Search size={18} color={tokens.color.neutral[400]} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search banks"
              placeholderTextColor={tokens.color.neutral[400]}
              style={styles.searchInput}
              autoCapitalize="none"
            />
          </View>
          <FlatList
            data={filteredBanks}
            keyExtractor={(bank) => bank.code}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                style={styles.row}
                onPress={() => {
                  onSelect(item);
                  setIsOpen(false);
                  setQuery("");
                }}
              >
                <Text style={styles.rowText}>{item.name}</Text>
              </Pressable>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: tokens.spacing.xs },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    letterSpacing: 0.4,
    color: tokens.color.neutral[600],
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.small,
    backgroundColor: tokens.color.neutral[0],
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 14,
  },
  triggerError: { borderColor: tokens.color.danger },
  placeholderText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: tokens.color.neutral[400],
  },
  valueText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: tokens.color.neutral[900],
  },
  errorText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: tokens.color.danger,
  },
  modal: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.md,
  },
  modalTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: tokens.color.neutral[900],
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing.sm,
    marginHorizontal: tokens.spacing.md,
    marginBottom: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.small,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
  },
  row: { paddingHorizontal: tokens.spacing.md, paddingVertical: 14 },
  rowText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: tokens.color.neutral[900],
  },
  separator: { height: 1, backgroundColor: tokens.color.neutral[100] },
});
