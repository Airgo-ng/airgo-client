import { StyleSheet, View } from "react-native";

import { tokens } from "@/theme/tokens";

type StepProgressProps = {
  totalSteps: number;
  currentStep: number; // 1-indexed
};

export function StepProgress({ totalSteps, currentStep }: StepProgressProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: totalSteps }, (_, index) => (
        <View
          key={index}
          style={[
            styles.segment,
            index < currentStep ? styles.segmentActive : styles.segmentInactive,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: tokens.spacing.sm },
  segment: { flex: 1, height: 4, borderRadius: tokens.radius.pill },
  segmentActive: { backgroundColor: tokens.color.navy[700] },
  segmentInactive: { backgroundColor: tokens.color.neutral[100] },
});
