import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { useStaySearchStore } from "@/store/stay-search-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";
import { SendRiderBidCard, type RiderBid } from "./send-rider-bid-card";

type SearchState = "loading" | "available" | "empty";
type ModalState = "counter" | "waiting" | "countered" | "declined" | null;

const bids: RiderBid[] = [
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
  const tc = useColors();
  const styles = useStyles();
  const { noRiders } = useLocalSearchParams<{ noRiders?: string }>();
  const destination =
    useStaySearchStore((state) => state.destination) || "Jabi Motor Park";
  const [state, setState] = useState<SearchState>("loading");
  const [deliveryAccepted, setDeliveryAccepted] = useState(false);

  // Modal state now lives at the screen level so OfferModal can be
  // rendered as a sibling of `panel`, positioned relative to the
  // whole screen instead of being clipped inside it.
  const [selectedBid, setSelectedBid] = useState<(typeof bids)[number] | null>(
    null,
  );
  const [modalState, setModalState] = useState<ModalState>(null);
  const [offer, setOffer] = useState(2150);

  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(
      () => setState(noRiders === "1" ? "empty" : "available"),
      3000,
    );
    return () => clearTimeout(timer);
  }, [noRiders, state]);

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

  const acceptDelivery = () => {
    setModalState(null);
    setDeliveryAccepted(true);
  };

  if (state === "empty")
    return <EmptyState onRetry={() => setState("loading")} />;
  if (deliveryAccepted)
    return (
      <AcceptedDeliveryScreen onCancel={() => setDeliveryAccepted(false)} />
    );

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
        <View style={styles.destination}>
          <Icon source="map-marker" size={48} color={tc.fg.navy[700]} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.back}
        >
          <Icon
            source="arrow-left"
            size={19}
            color={tc.fg.neutral[900]}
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
          <BidsPanel onCounter={openCounter} onAccept={acceptDelivery} />
        )}
      </View>
      {/* Sibling of `panel`, direct child of the full-screen SafeAreaView —
          so the backdrop covers the whole screen, not just the panel area. */}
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
          onDecline={() => setModalState(null)}
          onAccept={acceptDelivery}
        />
      )}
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
  const tc = useColors();
  const styles = useStyles();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: false,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: false,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [progress]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["8%", "100%"],
  });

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
        <Animated.View
          style={[styles.progressFill, { width: progressWidth }]}
        />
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
          color={tc.fg.navy[700]}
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

function BidsPanel({
  onCounter,
  onAccept,
}: {
  onCounter: (bid: (typeof bids)[number]) => void;
  onAccept: () => void;
}) {
  const styles = useStyles();
  return (
    <ScrollView
      style={styles.bidsScroll}
      contentContainerStyle={styles.bidsContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.panelHeading}>
        <Text style={styles.title}>3 riders bid</Text>
        <Text style={styles.timer}>1:24 left</Text>
      </View>
      <Text style={styles.subtitle}>Accept a price or send your own</Text>
      {bids.map((bid) => (
        <SendRiderBidCard
          key={bid.name}
          bid={bid}
          onCounter={onCounter}
          onAccept={onAccept}
        />
      ))}
    </ScrollView>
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
  onAccept,
}: {
  bid: (typeof bids)[number];
  state: "counter" | "waiting" | "countered" | "declined";
  offer: number;
  onOfferChange: (value: number) => void;
  onClose: () => void;
  onSend: () => void;
  onHigher: () => void;
  onDecline: () => void;
  onAccept: () => void;
}) {
  const tc = useColors();
  const styles = useStyles();
  const amount = `₦${offer.toLocaleString("en-NG")}`;
  return (
    <View style={styles.modalBackdrop}>
      <View style={styles.offerSheet}>
        <View style={styles.handle} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sheetScrollContent}
        >
          {state === "counter" ? (
            <>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Send your price</Text>
                <Pressable accessibilityLabel="Close offer" onPress={onClose}>
                  <Icon
                    source="close"
                    size={28}
                    color={tc.fg.neutral[900]}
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
              onAccept={onAccept}
              onDecline={onDecline}
            />
          ) : (
            <DeclinedOffer
              amount={amount}
              onHigher={onHigher}
              onOther={onClose}
            />
          )}
        </ScrollView>
      </View>
    </View>
  );
}

function BidIdentity({ bid }: { bid: (typeof bids)[number] }) {
  const styles = useStyles();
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
  const tc = useColors();
  const styles = useStyles();
  return (
    <>
      <BidIdentity bid={bid} />
      <View style={styles.waitIcon}>
        <Icon source="refresh" size={34} color={tc.fg.navy[700]} />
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
  const styles = useStyles();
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
  const tc = useColors();
  const styles = useStyles();
  return (
    <>
      <View style={styles.declinedIcon}>
        <Icon source="close" size={29} color={tc.fg.danger} />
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

function AcceptedDeliveryScreen({ onCancel }: { onCancel: () => void }) {
  const tc = useColors();
  const styles = useStyles();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [riderArrived, setRiderArrived] = useState(false);

  if (riderArrived)
    return (
      <DeliveredPrompt
        onCheckReceipt={() => router.push("./delivery-receipt")}
      />
    );
  if (cancelled)
    return (
      <SafeAreaView style={styles.emptyScreen}>
        <StatusBar style={tc.dark ? "light" : "dark"} />
        <View style={styles.emptyContent}>
          <View style={styles.declinedIcon}>
            <Icon source="close" size={29} color={tc.fg.danger} />
          </View>
          <Text style={styles.emptyTitle}>Delivery canceled</Text>
          <Text style={styles.emptyBody}>
            You have not been charged. Nothing was taken from your account.
          </Text>
          <Pressable
            onPress={() => router.replace("./send")}
            style={styles.retry}
          >
            <Text style={styles.retryText}>Send another package</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <View style={styles.map}>
        <View style={styles.water} />
        <View style={styles.roadOne} />
        <View style={styles.roadTwo} />
        <View style={styles.roadThree} />
        <View style={styles.route} />
        <View style={styles.destination}>
          <Icon source="map-marker" size={48} color={tc.fg.navy[700]} />
        </View>
        <Pressable onPress={onCancel} style={styles.back}>
          <Icon
            source="arrow-left"
            size={30}
            color={tc.fg.neutral[900]}
          />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.acceptedContent}>
        <Text style={styles.acceptedTitle}>Tunde is 4 minutes away</Text>
        <Text style={styles.subtitle}>Pickup at Aminu Kano Cres, Wuse 2</Text>
        <BidIdentity bid={bids[0]} />
        <View style={styles.codeCard}>
          <Text style={styles.link}>DELIVERY CODE</Text>
          <Text style={styles.code}>4 8 2 1</Text>
          <Text style={styles.muted}>
            We sent this to Chidinma by SMS. She gives it to Tunde only after
            she gets the package.
          </Text>
        </View>
        <View style={styles.contactRow}>
          <Pressable style={styles.secondaryButton}>
            <Text style={styles.actionText}>Call</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton}>
            <Text style={styles.actionText}>Message</Text>
          </Pressable>
        </View>
        <View style={styles.verified}>
          <Icon
            source="shield-check-outline"
            size={24}
            color={tc.fg.navy[700]}
          />
          <Text style={styles.muted}>
            Pay Tunde ₦2,150 in cash or transfer when he picks up.
          </Text>
        </View>
        <Pressable onPress={() => setCancelOpen(true)} style={styles.cancel}>
          <Text style={styles.danger}>Cancel delivery</Text>
        </Pressable>
        <Pressable
          onPress={() => setRiderArrived(true)}
          style={styles.secondaryButton}
        >
          <Text style={styles.actionText}>Rider has arrived</Text>
        </Pressable>
      </ScrollView>
      {cancelOpen && (
        <CancelSheet
          onKeep={() => setCancelOpen(false)}
          onCancel={() => setCancelled(true)}
        />
      )}
    </SafeAreaView>
  );
}
function DeliveredPrompt({ onCheckReceipt }: { onCheckReceipt: () => void }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.emptyScreen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.emptyContent}>
        <View style={styles.successIcon}>
          <Icon source="check" size={29} color={tc.fg.success[600]} />
        </View>
        <Text style={styles.emptyTitle}>Package delivered</Text>
        <Text style={styles.emptyBody}>
          Jabi · Chidinma confirmed with her code
        </Text>
        <View style={styles.deliverySummary}>
          <Text style={styles.muted}>Paid to Tunde at pickup</Text>
          <Text style={styles.deliveryAmount}>₦2,150</Text>
        </View>
        {/* <Pressable onPress={onCheckReceipt} style={styles.retry}>
          <Text style={styles.retryText}>Check Receipt</Text>
        </Pressable> */}
        <Pressable
          onPress={() => router.replace("./send")}
          style={styles.secondaryButton}
        >
          <Text style={styles.actionText}>Done</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function CancelSheet({
  onKeep,
  onCancel,
}: {
  onKeep: () => void;
  onCancel: () => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.modalBackdrop}>
      <View style={styles.cancelSheet}>
        <View style={styles.handle} />
        <Text style={styles.modalTitle}>Cancel this delivery?</Text>
        <Text style={styles.modalBody}>
          Tunde is already on the way to you. Cancelling now may affect your
          rating.
        </Text>
        <View style={styles.warning}>
          <Text style={styles.muted}>
            Nothing has been charged. You only pay the rider at pickup.
          </Text>
        </View>
        <Pressable onPress={onKeep} style={styles.primaryButton}>
          <Text style={styles.primaryText}>Keep my delivery</Text>
        </Pressable>
        <Pressable onPress={onCancel} style={styles.secondaryButton}>
          <Text style={styles.actionText}>Cancel delivery</Text>
        </Pressable>
      </View>
    </View>
  );
}

function EmptyState({ onRetry }: { onRetry: () => void }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.emptyScreen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.emptyContent}>
        <View style={styles.emptyIcon}>
          <Icon
            source="magnify-minus-outline"
            size={34}
            color={tc.fg.neutral[500]}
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
          onPress={() => router.replace("./send")}
        >
          <Text style={styles.link}>Back to home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((tc) => ({
  acceptedContent: { padding: 32, gap: 16 },
  successIcon: {
    width: 90,
    height: 90,
    borderRadius: 64,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.success[50],
  },
  deliverySummary: {
    width: "100%",
    padding: 22,
    borderRadius: 20,
    alignItems: "center",
    backgroundColor: "#fff",
  },
  deliveryAmount: {
    marginTop: 8,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 38,
  },
  acceptedTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 28,
  },
  codeCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: tc.bg.navy[700],
    backgroundColor: tc.bg.navy[50],
    gap: 12,
  },
  code: {
    color: tc.fg.navy[700],
    fontFamily: fontFamily.bold,
    fontSize: 34,
    letterSpacing: 12,
  },
  contactRow: { flexDirection: "row", gap: 16 },
  danger: { color: tc.fg.danger, fontFamily: fontFamily.medium, fontSize: 18 },
  warning: {
    marginVertical: 20,
    padding: 18,
    borderRadius: 18,
    backgroundColor: tc.bg.amber[50],
  },
  cancelSheet: {
    maxHeight: "85%",
    paddingHorizontal: 32,
    paddingTop: 18,
    paddingBottom: 28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: tc.bg.neutral[0],
    gap: 12,
  },
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  map: {
    flex: 0.85,
    minHeight: 260,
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
    backgroundColor: tc.bg.navy[700],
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
    backgroundColor: tc.bg.success[600],
  },
  destination: { position: "absolute", right: "25%", top: "20%" },
  back: {
    position: "absolute",
    top: 24,
    left: 24,
    width: 40,
    height: 40,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  // flex: 1 bounds this View to the space left under the map, so the
  // ScrollView inside BidsPanel has a real height to scroll within
  // instead of growing to fit all bid cards.
  panel: {
    flex: 1.4,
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
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 21,
  },
  timer: {
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  subtitle: {
    marginTop: 4,
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  progress: {
    height: 8,
    marginTop: 26,
    borderRadius: 4,
    backgroundColor: tc.bg.neutral[100],
  },
  progressFill: {
    width: "63%",
    height: "100%",
    borderRadius: 4,
    backgroundColor: tc.bg.navy[700],
  },
  seeing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginTop: 25,
  },
  avatarStack: {
    width: 48,
    height: 17,
    flexDirection: "row",
    alignItems: "center",
  },
  muted: {
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 13,
  },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: tc.bg.navy[50],
  },
  cancel: { alignItems: "center", marginTop: 28 },
  link: {
    color: tc.fg.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 15,
    textAlign: "center",
    marginTop: 10,
  },
  // ScrollView itself needs flex: 1 to actually take up `panel`'s
  // bounded height — contentContainerStyle alone isn't enough.
  bidsScroll: { flex: 1 },
  bidsContent: { paddingBottom: 24 },
  bidCard: {
    marginTop: 22,
    padding: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: tc.bg.neutral[200],
  },
  bidTop: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 36,
    backgroundColor: tc.bg.neutral[200],
  },
  bidInfo: { flex: 1, marginLeft: 18 },
  bidName: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  star: { color: tc.fg.amber[600] },
  price: {
    color: tc.fg.neutral[900],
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
    borderColor: tc.bg.neutral[200],
  },
  accept: {
    flex: 1,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: tc.bg.amber[400],
  },
  actionText: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 15,
  },
  // Explicit top/left/right/bottom: 0 (rather than the mistyped
  // absoluteFillObject, or inset + a fixed height) so the backdrop
  // always fills its parent exactly, covering everything behind the
  // sheet on any screen size, whichever screen it's rendered in.
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
    backgroundColor: "rgba(12,12,20,0.92)",
  },
  // minHeight gives the sheet real presence even with short content
  // (e.g. the "counter" state); maxHeight caps it so it can never
  // exceed the screen — its ScrollView child handles any overflow.
  offerSheet: {
    minHeight: "50%",
    maxHeight: "92%",
    paddingHorizontal: 32,
    paddingTop: 18,
    paddingBottom: 28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: tc.bg.neutral[0],
    gap: 12,
  },
  sheetScrollContent: { paddingBottom: 12 },
  handle: {
    alignSelf: "center",
    width: 72,
    height: 8,
    marginBottom: 22,
    borderRadius: 4,
    backgroundColor: tc.bg.neutral[200],
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 22,
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    gap: 18,
  },
  asked: {
    marginTop: 3,
    textAlign: "center",
    display: "flex",
    justifyContent: "center",
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 24,
  },
  struck: {
    color: tc.fg.neutral[500],
    textDecorationLine: "line-through",
    fontSize: 20,
    textAlign: "center",
    marginTop: 5,
  },
  offerLabel: {
    marginTop: 3,
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 16,
  },
  offerStepper: {
    minHeight: 100,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: tc.bg.neutral[50],
  },
  stepButton: {
    width: 45,
    height: 45,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
  },
  stepText: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 30,
    lineHeight: 33,
  },
  offerAmount: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 30,
  },
  centerHint: {
    marginVertical: 18,
    color: tc.fg.neutral[500],
    textAlign: "center",
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  primaryButton: {
    minHeight: 70,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    borderRadius: 8,
    backgroundColor: tc.bg.amber[400],
  },
  primaryText: {
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
  waitIcon: {
    alignSelf: "center",
    width: 70,
    height: 70,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 38,
    borderRadius: 60,
    backgroundColor: tc.bg.navy[50],
  },
  waitTitle: {
    marginTop: 14,
    color: tc.fg.neutral[900],
    textAlign: "center",
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
  modalBody: {
    marginTop: 9,
    marginBottom: 3,
    color: tc.fg.neutral[500],
    textAlign: "center",
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 25,
  },
  counterAmount: {
    marginTop: 4,
    color: tc.fg.neutral[900],
    textAlign: "center",
    fontFamily: fontFamily.bold,
    fontSize: 42,
  },
  secondaryButton: {
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: tc.bg.neutral[200],
  },
  declinedIcon: {
    alignSelf: "center",
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop:1,
    borderRadius: 60,
    backgroundColor: tc.bg.dangerSubtle,
  },
  tip: {
    alignItems: "center",
    marginTop: 14,
    padding: 20,
    borderRadius: 16,
    backgroundColor: tc.bg.neutral[50],
  },
  emptyScreen: { flex: 1, backgroundColor: "#fff" },
  emptyContent: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 150,
  },
  emptyIcon: {
    width: 70,
    height: 70,
    borderRadius: 64,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.neutral[50],
  },
  emptyTitle: {
    marginTop: 38,
    color: tc.fg.neutral[900],
    textAlign: "center",
    fontFamily: fontFamily.bold,
    fontSize: 30,
    lineHeight: 42,
  },
  emptyBody: {
    marginTop: 12,
    color: tc.fg.neutral[500],
    textAlign: "center",
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 16,
  },
  retry: {
    width: "100%",
    height: 58,
    marginTop: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: tc.bg.amber[400],
  },
  retryText: {
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
}));

export default SendRiderSearchScreen;