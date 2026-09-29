import { View } from "react-native";

import { tokens } from "@/theme/tokens";

import { makeStyles } from '@/theme/use-colors';

type StepProgressProps = {
  totalSteps: number;
  currentStep: number; // 1-indexed
};

export function StepProgress({ totalSteps, currentStep }: StepProgressProps) {
  const styles = useStyles();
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

const useStyles = makeStyles((tc) => ({
  row: { flexDirection: "row", gap: tokens.spacing.sm },
  segment: { flex: 1, height: 4, borderRadius: tokens.radius.pill },
  segmentActive: { backgroundColor: tc.bg.navy[700] },
  segmentInactive: { backgroundColor: tc.bg.neutral[100] },
}));
