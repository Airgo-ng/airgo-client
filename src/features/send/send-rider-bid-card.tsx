import {
  Image,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";
import { Text } from "react-native-paper";

import { tokens } from "@/theme/tokens";

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

export type RiderBid = {
  id: string;
  name: string;
  car: string;
  fare: number;
  phone?: string;
  photo?: string;
};

type Props = {
  bid: RiderBid;
  onCounter: (bid: RiderBid) => void;
  onAccept: (bid: RiderBid) => void;
  style?: StyleProp<ViewStyle>;
};

export function SendRiderBidCard({ bid, onCounter, onAccept, style }: Props) {
  const styles = useStyles();
  return (
    <View style={[styles.card, style]}>
      <View style={styles.topRow}>
        {bid.photo ? (
          <Image source={{ uri: bid.photo }} style={styles.avatar} accessibilityLabel={`${bid.name}'s photo`} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Text style={styles.avatarInitial}>{bid.name.charAt(0).toUpperCase()}</Text>
          </View>
        )}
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
          <Text style={[styles.actionText, styles.onAction]}>Accept</Text>
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  card: {
    marginTop: 22,
    padding: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: tc.bg.neutral[200],
  },
  topRow: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 36,
    backgroundColor: tc.bg.neutral[200],
  },
  avatarFallback: { alignItems: "center", justifyContent: "center", backgroundColor: tc.bg.navy[50] },
  avatarInitial: { color: tc.fg.navy[700], fontFamily: fontFamily.semibold, fontSize: 16 },
  info: { flex: 1, marginLeft: 18 },
  name: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 17,
  },
  star: { color: tc.fg.amber[600], fontSize: 13 },
  muted: {
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 13,
  },
  price: {
    color: tc.fg.neutral[900],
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
    borderColor: tc.bg.neutral[200],
  },
  accept: {
    flex: 1,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: tc.bg.amber[400],
  },
  onAction: { color: tokens.color.neutral[900] },
  actionText: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 15,
  },
}));

export default SendRiderBidCard;
