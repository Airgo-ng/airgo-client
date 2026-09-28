import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { Text } from "react-native-paper";

import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

export type RiderBid = {
  id: string;
  name: string;
  car: string;
  fare: number;
  phone?: string;
};

type Props = {
  bid: RiderBid;
  onCounter: (bid: RiderBid) => void;
  onAccept: (bid: RiderBid) => void;
  style?: StyleProp<ViewStyle>;
};

export function SendRiderBidCard({ bid, onCounter, onAccept, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.topRow}>
        <View style={styles.avatar} />
        <View style={styles.info}>
          <Text style={styles.name}>
            {bid.name}
          </Text>
          <Text style={styles.muted}>{bid.car}</Text>
        </View>
        <Text style={styles.price}>{`₦${bid.fare.toLocaleString("en-NG")}`}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onCounter(bid)}
          style={styles.counter}
        >
          <Text style={styles.actionText}>Counter</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onAccept(bid)}
          style={styles.accept}
        >
          <Text style={styles.actionText}>Accept</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 22,
    padding: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: tokens.color.neutral[200],
  },
  topRow: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 36,
    backgroundColor: "#cbd2e1",
  },
  info: { flex: 1, marginLeft: 18 },
  name: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 17,
  },
  star: { color: "#cc8a00", fontSize: 13 },
  muted: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 13,
  },
  price: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 23,
  },
  actions: { flexDirection: "row", gap: 16, marginTop: 18 },
  counter: {
    flex: 1,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: tokens.color.neutral[200],
  },
  accept: {
    flex: 1,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: tokens.color.amber[400],
  },
  actionText: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 15,
  },
});

export default SendRiderBidCard;
