import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { useStaySearchStore } from "@/store/stay-search-store";
import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

type SearchState = "loading" | "available" | "empty";
const bids = [
  {
    name: "Tunde K.",
    rating: "4.9",
    car: "Honda motorcycle · 4 min away",
    price: "₦2,300",
  },
  {
    name: "Musa I.",
    rating: "4.91",
    car: "Bajaj motorcycle · 9 min away",
    price: "₦2,600",
  },
  {
    name: "Chidi O.",
    rating: "4.77",
    car: "TVS motorcycle · 2 min away",
    price: "₦2,450",
  },
];

export function SendRiderSearchScreen() {
  const { noRiders } = useLocalSearchParams<{ noRiders?: string }>();
  const destination =
    useStaySearchStore((state) => state.destination) || "Jabi Motor Park";
  const [state, setState] = useState<SearchState>("loading");

  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(
      () => setState(noRiders === "1" ? "empty" : "available"),
      3000,
    );
    return () => clearTimeout(timer);
  }, [noRiders, state]);

  if (state === "empty")
    return <EmptyState onRetry={() => setState("loading")} />;

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <View style={styles.map} accessibilityLabel="Delivery route map">
        <View style={styles.water} />
        <View style={styles.roadOne} />
        <View style={styles.roadTwo} />
        <View style={styles.roadThree} />
        <View style={styles.route} />
        <View style={styles.origin}>
          <View style={styles.originDot} />
        </View>
        <Icon
          source="map-marker"
          size={48}
          color={tokens.color.navy[700]}
          style={styles.destination}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.back}
        >
          <Icon
            source="arrow-left"
            size={30}
            color={tokens.color.neutral[900]}
          />
        </Pressable>
      </View>
      <View style={styles.panel}>
        {state === "loading" ? (
          <LoadingPanel
            destination={destination}
            onCancel={() => router.back()}
          />
        ) : (
          <BidsPanel />
        )}
      </View>
    </SafeAreaView>
  );
}

function LoadingPanel({
  destination,
  onCancel,
}: {
  destination: string;
  onCancel: () => void;
}) {
  return (
    <View>
      <View style={styles.panelHeading}>
        <Text style={styles.title}>Finding a rider</Text>
        <Text style={styles.timer}>1:58</Text>
      </View>
      <Text style={styles.subtitle}>
        Sending your delivery to nearby riders
      </Text>
      <View style={styles.progress}>
        <View style={styles.progressFill} />
      </View>
      <View style={styles.seeing}>
        <View style={styles.avatarStack}>
          <View />
          <View />
          <View />
        </View>
        <Text style={styles.muted}>4 riders are seeing your request</Text>
      </View>
      <View style={styles.verified}>
        <Icon
          source="shield-check-outline"
          size={24}
          color={tokens.color.navy[700]}
        />
        <Text style={styles.muted}>All drivers verified by FCT VIO & FRSC</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onCancel}
        style={styles.cancel}
      >
        <Text style={styles.link}>Cancel</Text>
      </Pressable>
    </View>
  );
}

function BidsPanel() {
  const [selectedBid, setSelectedBid] = useState<(typeof bids)[number] | null>(
    null,
  );
  const [modalState, setModalState] = useState<
    "counter" | "waiting" | "countered" | "declined" | null
  >(null);
  const [offer, setOffer] = useState(2150);

  const openCounter = (bid: (typeof bids)[number]) => {
    setSelectedBid(bid);
    setOffer(Number(bid.price.replace(/[^0-9]/g, "")) - 150);
    setModalState("counter");
  };

  const sendOffer = () => {
    setModalState("waiting");
    setTimeout(
      () => setModalState(Math.random() > 0.45 ? "countered" : "declined"),
      2800,
    );
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.bidsContent}>
        <View style={styles.panelHeading}>
          <Text style={styles.title}>3 riders bid</Text>
          <Text style={styles.timer}>1:24 left</Text>
        </View>
        <Text style={styles.subtitle}>Accept a price or send your own</Text>
        {bids.map((bid) => (
          <View key={bid.name} style={styles.bidCard}>
            <View style={styles.bidTop}>
              <View style={styles.avatar} />
              <View style={styles.bidInfo}>
                <Text style={styles.bidName}>
                  {bid.name} · <Text style={styles.star}>★</Text> {bid.rating}
                </Text>
                <Text style={styles.muted}>{bid.car}</Text>
              </View>
              <Text style={styles.price}>{bid.price}</Text>
            </View>
            <View style={styles.bidActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => openCounter(bid)}
                style={styles.counter}
              >
                <Text style={styles.actionText}>Counter</Text>
              </Pressable>
              <Pressable accessibilityRole="button" style={styles.accept}>
                <Text style={styles.actionText}>Accept</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
      {selectedBid && modalState && (
        <OfferModal
          bid={selectedBid}
          state={modalState}
          offer={offer}
          onOfferChange={setOffer}
          onClose={() => setModalState(null)}
          onSend={sendOffer}
          onHigher={() => {
            setModalState("counter");
            setOffer((value) => value + 150);
          }}
          onDecline={() => {
            setModalState(null);
          }}
        />
      )}
    </>
  );
}

function OfferModal({
  bid,
  state,
  offer,
  onOfferChange,
  onClose,
  onSend,
  onHigher,
  onDecline,
}: {
  bid: (typeof bids)[number];
  state: "counter" | "waiting" | "countered" | "declined";
  offer: number;
  onOfferChange: (value: number) => void;
  onClose: () => void;
  onSend: () => void;
  onHigher: () => void;
  onDecline: () => void;
}) {
  const amount = `₦${offer.toLocaleString("en-NG")}`;
  return (
    <View style={styles.modalBackdrop}>
      <View style={styles.offerSheet}>
        <View style={styles.handle} />
        {state === "counter" ? (
          <>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send your price</Text>
              <Pressable accessibilityLabel="Close offer" onPress={onClose}>
                <Icon
                  source="close"
                  size={28}
                  color={tokens.color.neutral[900]}
                />
              </Pressable>
            </View>
            <BidIdentity bid={bid} />
            <Text style={styles.asked}>
              Tunde asked for{`\n`}
              <Text style={styles.struck}>{bid.price}</Text>
            </Text>
            <Text style={styles.offerLabel}>Your offer</Text>
            <View style={styles.offerStepper}>
              <Pressable
                accessibilityLabel="Decrease offer"
                onPress={() => onOfferChange(Math.max(500, offer - 50))}
                style={styles.stepButton}
              >
                <Text style={styles.stepText}>−</Text>
              </Pressable>
              <Text style={styles.offerAmount}>{amount}</Text>
              <Pressable
                accessibilityLabel="Increase offer"
                onPress={() => onOfferChange(offer + 50)}
                style={styles.stepButton}
              >
                <Text style={styles.stepText}>+</Text>
              </Pressable>
            </View>
            <Text style={styles.centerHint}>
              Tunde can accept, decline, or send another price
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onSend}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryText}>Send {amount} offer</Text>
            </Pressable>
          </>
        ) : state === "waiting" ? (
          <WaitingOffer bid={bid} amount={amount} onClose={onClose} />
        ) : state === "countered" ? (
          <CounteredOffer
            bid={bid}
            amount={amount}
            onAccept={onClose}
            onDecline={onDecline}
          />
        ) : (
          <DeclinedOffer
            amount={amount}
            onHigher={onHigher}
            onOther={onClose}
          />
        )}
      </View>
    </View>
  );
}

function BidIdentity({ bid }: { bid: (typeof bids)[number] }) {
  return (
    <View style={styles.identity}>
      <View style={styles.avatar} />
      <View>
        <Text style={styles.bidName}>
          {bid.name} · <Text style={styles.star}>★</Text> {bid.rating}
        </Text>
        <Text style={styles.muted}>{bid.car}</Text>
      </View>
    </View>
  );
}
function WaitingOffer({
  bid,
  amount,
  onClose,
}: {
  bid: (typeof bids)[number];
  amount: string;
  onClose: () => void;
}) {
  return (
    <>
      <BidIdentity bid={bid} />
      <View style={styles.waitIcon}>
        <Icon source="refresh" size={34} color={tokens.color.navy[700]} />
      </View>
      <Text style={styles.waitTitle}>
        Waiting for {bid.name.replace(" K.", "")} to respond
      </Text>
      <Text style={styles.modalBody}>
        You offered {amount}. {bid.name} can accept, decline or send another
        price.
      </Text>
      <Pressable onPress={onClose}>
        <Text style={styles.link}>Back to all bids</Text>
      </Pressable>
    </>
  );
}
function CounteredOffer({
  bid,
  amount,
  onAccept,
  onDecline,
}: {
  bid: (typeof bids)[number];
  amount: string;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <>
      <BidIdentity bid={bid} />
      <Text style={styles.modalBody}>
        You offered {amount} · {bid.name} counters with
      </Text>
      <Text style={styles.counterAmount}>₦2,250</Text>
      <Text style={styles.modalBody}>
        Meets you in the middle. Accept to confirm the delivery.
      </Text>
      <Pressable onPress={onAccept} style={styles.primaryButton}>
        <Text style={styles.primaryText}>Accept ₦2,250</Text>
      </Pressable>
      <Pressable onPress={onDecline} style={styles.secondaryButton}>
        <Text style={styles.actionText}>Decline, see other bids</Text>
      </Pressable>
    </>
  );
}
function DeclinedOffer({
  amount,
  onHigher,
  onOther,
}: {
  amount: string;
  onHigher: () => void;
  onOther: () => void;
}) {
  return (
    <>
      <View style={styles.declinedIcon}>
        <Icon source="close" size={34} color="#df4545" />
      </View>
      <Text style={styles.waitTitle}>Tunde declined your offer</Text>
      <Text style={styles.modalBody}>
        Your {amount} offer was too low for Tunde. Try a higher price, or choose
        another rider.
      </Text>
      <View style={styles.tip}>
        <Text style={styles.muted}>Most riders here accept around ₦2,300</Text>
      </View>
      <Pressable onPress={onHigher} style={styles.primaryButton}>
        <Text style={styles.primaryText}>Send a higher offer</Text>
      </Pressable>
      <Pressable onPress={onOther} style={styles.secondaryButton}>
        <Text style={styles.actionText}>See other bids</Text>
      </Pressable>
    </>
  );
}

function EmptyState({ onRetry }: { onRetry: () => void }) {
  return (
    <SafeAreaView style={styles.emptyScreen}>
      <StatusBar style="dark" />
      <View style={styles.emptyContent}>
        <View style={styles.emptyIcon}>
          <Icon
            source="magnify-minus-outline"
            size={34}
            color={tokens.color.neutral[500]}
          />
        </View>
        <Text style={styles.emptyTitle}>
          No riders available{`\n`}right now
        </Text>
        <Text style={styles.emptyBody}>
          Riders nearby may be busy right now. Try{`\n`}again, or check back in
          a few minutes.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setTimeout(onRetry, 0);
          }}
          style={styles.retry}
        >
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/(send)/send")}
        >
          <Text style={styles.link}>Back to home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  map: {
    flex: 1.25,
    minHeight: 380,
    overflow: "hidden",
    backgroundColor: "#e7eee5",
  },
  water: {
    position: "absolute",
    width: 700,
    height: 110,
    left: -120,
    top: 215,
    backgroundColor: "#c9ddeb",
    transform: [{ rotate: "22deg" }],
  },
  roadOne: {
    position: "absolute",
    width: 700,
    height: 7,
    top: 150,
    left: -130,
    backgroundColor: "#fff",
    transform: [{ rotate: "-34deg" }],
  },
  roadTwo: {
    position: "absolute",
    width: 520,
    height: 7,
    top: 280,
    left: -70,
    backgroundColor: "#fff",
    transform: [{ rotate: "8deg" }],
  },
  roadThree: {
    position: "absolute",
    width: 520,
    height: 7,
    top: 110,
    left: 60,
    backgroundColor: "#fff",
    transform: [{ rotate: "82deg" }],
  },
  route: {
    position: "absolute",
    width: 290,
    height: 6,
    left: "29%",
    top: "55%",
    borderRadius: 4,
    backgroundColor: tokens.color.navy[700],
    transform: [{ rotate: "-48deg" }],
  },
  origin: {
    position: "absolute",
    left: "28%",
    top: "67%",
    width: 28,
    height: 28,
    borderRadius: 16,
    borderWidth: 7,
    borderColor: "rgba(33,145,93,0.25)",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  originDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: tokens.color.success[600],
  },
  destination: { position: "absolute", right: "25%", top: "20%" },
  back: {
    position: "absolute",
    top: 24,
    left: 24,
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  panel: {
    backgroundColor: "#fff",
    paddingHorizontal: 32,
    paddingTop: 28,
    paddingBottom: 18,
  },
  panelHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 27,
  },
  timer: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 18,
  },
  subtitle: {
    marginTop: 4,
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 17,
  },
  progress: {
    height: 8,
    marginTop: 26,
    borderRadius: 4,
    backgroundColor: tokens.color.neutral[100],
  },
  progressFill: {
    width: "63%",
    height: "100%",
    borderRadius: 4,
    backgroundColor: tokens.color.navy[700],
  },
  seeing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginTop: 25,
  },
  avatarStack: {
    width: 96,
    height: 34,
    flexDirection: "row",
    alignItems: "center",
  },
  muted: {
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 16,
  },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: tokens.color.navy[50],
  },
  cancel: { alignItems: "center", marginTop: 28 },
  link: {
    color: tokens.color.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
  bidsContent: { paddingBottom: 10 },
  bidCard: {
    marginTop: 22,
    padding: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: tokens.color.neutral[200],
  },
  bidTop: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#cbd2e1",
  },
  bidInfo: { flex: 1, marginLeft: 18 },
  bidName: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 21,
  },
  star: { color: "#cc8a00" },
  price: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 23,
  },
  bidActions: { flexDirection: "row", gap: 16, marginTop: 22 },
  counter: {
    flex: 1,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: tokens.color.neutral[200],
  },
  accept: {
    flex: 1,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: tokens.color.amber[400],
  },
  actionText: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
  modalBackdrop: {
    position: "absolute",
    inset: 0,
    justifyContent: "flex-end",
    backgroundColor: "rgba(12,12,20,0.92)",
  },
  offerSheet: {
    maxHeight: "84%",
    paddingHorizontal: 32,
    paddingTop: 14,
    paddingBottom: 28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: tokens.color.neutral[0],
  },
  handle: {
    alignSelf: "center",
    width: 72,
    height: 8,
    marginBottom: 22,
    borderRadius: 4,
    backgroundColor: tokens.color.neutral[200],
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 28,
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 22,
    gap: 18,
  },
  asked: {
    marginTop: 28,
    textAlign: "center",
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 24,
  },
  struck: { textDecorationLine: "line-through", fontSize: 25 },
  offerLabel: {
    marginTop: 26,
    color: tokens.color.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 16,
  },
  offerStepper: {
    minHeight: 122,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: tokens.color.neutral[50],
  },
  stepButton: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 40,
    borderWidth: 3,
    borderColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  stepText: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 42,
    lineHeight: 44,
  },
  offerAmount: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 40,
  },
  centerHint: {
    marginVertical: 18,
    color: tokens.color.neutral[500],
    textAlign: "center",
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  primaryButton: {
    minHeight: 70,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    borderRadius: 16,
    backgroundColor: tokens.color.amber[400],
  },
  primaryText: {
    color: tokens.color.neutral[950],
    fontFamily: fontFamily.medium,
    fontSize: 22,
  },
  waitIcon: {
    alignSelf: "center",
    width: 112,
    height: 112,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 38,
    borderRadius: 60,
    backgroundColor: tokens.color.navy[50],
  },
  waitTitle: {
    marginTop: 28,
    color: tokens.color.neutral[900],
    textAlign: "center",
    fontFamily: fontFamily.medium,
    fontSize: 24,
  },
  modalBody: {
    marginTop: 18,
    color: tokens.color.neutral[500],
    textAlign: "center",
    fontFamily: fontFamily.regular,
    fontSize: 17,
    lineHeight: 25,
  },
  counterAmount: {
    marginTop: 4,
    color: tokens.color.neutral[900],
    textAlign: "center",
    fontFamily: fontFamily.bold,
    fontSize: 42,
  },
  secondaryButton: {
    minHeight: 70,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: tokens.color.neutral[200],
  },
  declinedIcon: {
    alignSelf: "center",
    width: 112,
    height: 112,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 26,
    borderRadius: 60,
    backgroundColor: "#fdebed",
  },
  tip: {
    alignItems: "center",
    marginTop: 28,
    padding: 20,
    borderRadius: 16,
    backgroundColor: tokens.color.neutral[50],
  },
  emptyScreen: { flex: 1, backgroundColor: "#fff" },
  emptyContent: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 150,
  },
  emptyIcon: {
    width: 128,
    height: 128,
    borderRadius: 64,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.neutral[50],
  },
  emptyTitle: {
    marginTop: 38,
    color: tokens.color.neutral[900],
    textAlign: "center",
    fontFamily: fontFamily.bold,
    fontSize: 34,
    lineHeight: 42,
  },
  emptyBody: {
    marginTop: 34,
    color: tokens.color.neutral[500],
    textAlign: "center",
    fontFamily: fontFamily.regular,
    fontSize: 18,
    lineHeight: 27,
  },
  retry: {
    width: "100%",
    height: 58,
    marginTop: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: tokens.color.amber[400],
  },
  retryText: {
    color: tokens.color.neutral[950],
    fontFamily: fontFamily.medium,
    fontSize: 20,
  },
});

export default SendRiderSearchScreen;
