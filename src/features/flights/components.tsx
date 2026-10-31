import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Offer, Slice } from '@/features/flights/flights-api';
import { clock, dayLabel, dayShift, duration, money, stopsLabel } from '@/features/flights/format';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

/** White top bar with a round back button, used by every flight step. */
export function FlightHeader({ title, subtitle, onBack, right, children, closeIcon }: {
  title: string; subtitle?: string; onBack?: () => void; right?: ReactNode; children?: ReactNode; closeIcon?: boolean;
}) {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.headerRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={closeIcon ? 'Close' : 'Go back'} hitSlop={8}
          onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))} style={styles.round}>
          <Icon source={closeIcon ? 'close' : 'arrow-left'} size={22} color={tc.fg.neutral[900]} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text numberOfLines={1} style={styles.headerTitle}>{title}</Text>
          {subtitle ? <Text numberOfLines={1} style={styles.headerSubtitle}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
      {children}
    </View>
  );
}

export function StepBar({ step, of = 3 }: { step: number; of?: number }) {
  const styles = useStyles();
  return (
    <View style={styles.steps} accessibilityLabel={`Step ${step} of ${of}`}>
      {Array.from({ length: of }, (_, i) => <View key={i} style={[styles.step, i < step && styles.stepOn]} />)}
    </View>
  );
}

export function PrimaryButton({ label, onPress, disabled, busy, icon, style }: {
  label: string; onPress: () => void; disabled?: boolean; busy?: boolean; icon?: string; style?: StyleProp<ViewStyle>;
}) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: disabled || busy }} disabled={disabled || busy} onPress={onPress}
      style={({ pressed }) => [styles.primary, (disabled || busy) && styles.primaryDisabled, pressed && styles.pressed, style]}>
      {busy ? <ActivityIndicator color={tokens.color.navy[900]} /> : icon ? <Icon source={icon} size={20} color={tokens.color.navy[900]} /> : null}
      <Text style={[styles.primaryText, (disabled && !busy) && { color: tc.fg.neutral[600] }]}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, icon, style, danger }: { label: string; onPress: () => void; icon?: string; style?: StyleProp<ViewStyle>; danger?: boolean }) {
  const tc = useColors();
  const styles = useStyles();
  const color = danger ? tc.fg.danger : tc.fg.navy[700];
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.secondary, { borderColor: danger ? tc.bg.danger : tc.bg.navy[700] }, pressed && styles.pressed, style]}>
      {icon ? <Icon source={icon} size={18} color={color} /> : null}
      <Text style={[styles.secondaryText, { color }]}>{label}</Text>
    </Pressable>
  );
}

/** Price and action pinned to the bottom of a step. */
export function BottomBar({ amount, caption, label, onPress, disabled, busy, children }: {
  amount?: string; caption?: string; label: string; onPress: () => void; disabled?: boolean; busy?: boolean; children?: ReactNode;
}) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bottom, { paddingBottom: Math.max(14, insets.bottom + 8) }]}>
      {children}
      <View style={styles.bottomRow}>
        {amount ? (
          <View style={styles.bottomCopy}>
            <Text style={styles.bottomAmount}>{amount}</Text>
            {caption ? <Text numberOfLines={1} style={styles.bottomCaption}>{caption}</Text> : null}
          </View>
        ) : null}
        <PrimaryButton label={label} onPress={onPress} disabled={disabled} busy={busy} style={amount ? styles.bottomButton : styles.bottomButtonFull} />
      </View>
    </View>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: string }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, pressed && styles.pressed]}>
      {icon ? <Icon source={icon} size={16} color={selected ? tc.fg.neutral[0] : tc.fg.neutral[600]} /> : null}
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function AirlineBadge({ code, color, size = 32 }: { code: string; color?: string; size?: number }) {
  const styles = useStyles();
  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size * 0.28, backgroundColor: color || tokens.color.navy[700] }]}>
      <Text style={[styles.badgeText, { fontSize: size * 0.36 }]}>{code}</Text>
    </View>
  );
}

export function Notice({ icon, tone = 'navy', children }: { icon: string; tone?: 'navy' | 'amber' | 'green' | 'danger'; children: ReactNode }) {
  const tc = useColors();
  const styles = useStyles();
  const colors = {
    navy: [tc.bg.navy[50], tc.fg.navy[700]],
    amber: [tc.bg.amber[50], tc.fg.amber[800]],
    green: [tc.bg.success[50], tc.fg.success[600]],
    danger: [tc.bg.dangerSubtle, tc.fg.danger],
  }[tone];
  return (
    <View style={[styles.notice, { backgroundColor: colors[0] }]}>
      <Icon source={icon} size={20} color={colors[1]} />
      <View style={styles.noticeBody}>{typeof children === 'string' ? <Text style={[styles.noticeText, { color: colors[1] }]}>{children}</Text> : children}</View>
    </View>
  );
}

export function TestModeNote({ bookable = true }: { bookable?: boolean }) {
  return (
    <Notice icon="information-outline" tone="amber">
      {bookable
        ? 'Test mode: flights and prices come from Airgo\u2019s test supplier. Bookings are not real tickets.'
        : 'Flight booking opens soon. For now you can search and compare sample fares from Airgo\u2019s test supplier.'}
    </Notice>
  );
}

const TAG_LABEL = { best: 'Best value', cheapest: 'Cheapest', fastest: 'Fastest' } as const;

/** One way to fly: times, duration, stops; one row per flight in the trip. */
export function SliceRow({ slice }: { slice: Slice }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={styles.sliceRow}>
      <View>
        <Text style={styles.time}>{clock(slice.departAt)}</Text>
        <Text style={styles.code}>{slice.from}</Text>
      </View>
      <View style={styles.sliceMiddle}>
        <Text style={styles.small}>{duration(slice.durationMinutes)}</Text>
        <View style={styles.line} />
        <Text style={[styles.smallStrong, { color: slice.stops ? tc.fg.amber[800] : tc.fg.success[600] }]}>{stopsLabel(slice.stops, slice.stopAirports)}</Text>
      </View>
      <View style={styles.alignEnd}>
        <Text style={styles.time}>{clock(slice.arriveAt)}<Text style={styles.plusDay}>{dayShift(slice.departAt, slice.arriveAt)}</Text></Text>
        <Text style={styles.code}>{slice.to}</Text>
      </View>
    </View>
  );
}

export function OfferCard({ offer, onPress, perAdult }: { offer: Offer; onPress: () => void; perAdult?: boolean }) {
  const tc = useColors();
  const styles = useStyles();
  const lowest = offer.fares[0];
  const tag = offer.tags?.[0];
  const flightNumbers = offer.slices.map((s) => s.segments.map((seg) => seg.flightNumber).join(' + ')).join(' · ');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${offer.airline.name}, ${money(lowest.total)}`} onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.cardTop}>
        <AirlineBadge code={offer.airline.code} color={offer.airline.color} />
        <View style={styles.flex}>
          <Text numberOfLines={1} style={styles.airline}>{offer.airline.name}</Text>
          <Text numberOfLines={1} style={styles.small}>{flightNumbers}</Text>
        </View>
        {tag ? <View style={[styles.tag, tag === 'cheapest' ? { backgroundColor: tc.bg.success[50] } : tag === 'fastest' ? { backgroundColor: tc.bg.amber[50] } : null]}>
          <Text style={[styles.tagText, tag === 'cheapest' ? { color: tc.fg.success[600] } : tag === 'fastest' ? { color: tc.fg.amber[800] } : null]}>{TAG_LABEL[tag]}</Text>
        </View> : null}
      </View>
      {offer.slices.map((slice, i) => (
        <View key={i}>
          {offer.slices.length > 1 ? <Text style={styles.sliceLabel}>{dayLabel(slice.departAt.slice(0, 10))}</Text> : null}
          <SliceRow slice={slice} />
        </View>
      ))}
      <View style={styles.cardBottom}>
        <View style={styles.bagRow}>
          <Icon source="briefcase-outline" size={16} color={tc.fg.neutral[600]} />
          <Text style={styles.small}>{offer.includesCheckedBag ? `${lowest.conditions.checkedBagKg}kg bag included` : 'Cabin bag only from this price'}</Text>
        </View>
        <View style={styles.alignEnd}>
          <Text style={styles.price}>{money(perAdult ? lowest.perTraveller : lowest.total)}</Text>
          <Text style={styles.tiny}>{perAdult ? 'per traveller' : 'total, all travellers'}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export function Section({ title, right, children, style }: { title?: string; right?: ReactNode; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const styles = useStyles();
  return (
    <View style={[styles.section, style]}>
      {title ? <View style={styles.sectionHead}><Text style={styles.sectionTitle}>{title}</Text>{right}</View> : null}
      {children}
    </View>
  );
}

export function PriceLine({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  const styles = useStyles();
  return (
    <View style={styles.priceLine}>
      <Text style={[strong ? styles.priceLabelStrong : styles.priceLabel, muted && styles.muted]}>{label}</Text>
      <Text style={[strong ? styles.priceValueStrong : styles.priceValue, muted && styles.muted]}>{value}</Text>
    </View>
  );
}

export function Radio({ on }: { on: boolean }) {
  const styles = useStyles();
  return <View style={[styles.radio, on && styles.radioOn]} />;
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (value: boolean) => void; label: string }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} onPress={() => onChange(!value)}
      style={[styles.toggle, { backgroundColor: value ? tc.bg.navy[700] : tc.bg.neutral[300], alignItems: value ? 'flex-end' : 'flex-start' }]}>
      <View style={styles.knob} />
    </Pressable>
  );
}

export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (value: number) => void; label: string }) {
  const tc = useColors();
  const styles = useStyles();
  const canDown = value > min;
  const canUp = value < max;
  return (
    <View style={styles.stepper}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Fewer ${label}`} disabled={!canDown} onPress={() => onChange(value - 1)}
        style={[styles.stepButton, !canDown && styles.stepButtonOff]}>
        <Icon source="minus" size={20} color={canDown ? tc.fg.navy[700] : tc.fg.neutral[300]} />
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`More ${label}`} disabled={!canUp} onPress={() => onChange(value + 1)}
        style={[styles.stepButton, !canUp && styles.stepButtonOff]}>
        <Icon source="plus" size={20} color={canUp ? tc.fg.navy[700] : tc.fg.neutral[300]} />
      </Pressable>
    </View>
  );
}

export const useFlightStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  white: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  scroll: { flex: 1 },
  content: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', padding: 16, gap: 12, paddingBottom: 32 },
  card: { backgroundColor: tc.bg.neutral[0], borderRadius: 16, padding: 16, gap: 12, shadowColor: tokens.color.navy[900], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 2 },
  title: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 20, lineHeight: 28 },
  h3: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22 },
  body: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 22 },
  muted: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  small: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  label: { color: tc.fg.neutral[600], fontFamily: fontFamily.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.6, textTransform: 'uppercase' },
  error: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  divider: { height: 1, backgroundColor: tc.bg.neutral[100] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  link: { color: tc.fg.navy[700], fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 20 },
}));

const useStyles = makeStyles((tc) => ({
  header: { backgroundColor: tc.bg.neutral[0], paddingHorizontal: 16, paddingBottom: 12, gap: 12, borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[100] },
  headerRow: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.neutral[50] },
  headerCopy: { flex: 1, minWidth: 0 },
  headerTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 17, lineHeight: 24 },
  headerSubtitle: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  steps: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  step: { flex: 1, height: 4, borderRadius: 2, backgroundColor: tc.bg.neutral[200] },
  stepOn: { backgroundColor: tc.bg.navy[700] },
  primary: { minHeight: 54, borderRadius: 14, backgroundColor: tokens.color.amber[400], flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18 },
  primaryDisabled: { backgroundColor: tc.bg.neutral[200] },
  primaryText: { color: tokens.color.navy[900], fontFamily: fontFamily.bold, fontSize: 16, lineHeight: 22 },
  secondary: { minHeight: 48, borderRadius: 14, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16, backgroundColor: tc.bg.neutral[0] },
  secondaryText: { fontFamily: fontFamily.semibold, fontSize: 15, lineHeight: 20 },
  pressed: { opacity: 0.75 },
  bottom: { backgroundColor: tc.bg.neutral[0], paddingHorizontal: 20, paddingTop: 14, gap: 10, borderTopWidth: 1, borderTopColor: tc.bg.neutral[100] },
  bottomRow: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12 },
  bottomCopy: { flex: 1, minWidth: 0 },
  bottomAmount: { color: tc.fg.navy[700], fontFamily: fontFamily.extrabold, fontSize: 20, lineHeight: 26 },
  bottomCaption: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  bottomButton: { minWidth: 150 },
  bottomButtonFull: { flex: 1 },
  chip: { minHeight: 38, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0], flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipOn: { backgroundColor: tc.bg.navy[700], borderColor: tc.bg.navy[700] },
  chipText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  chipTextOn: { color: tokens.color.neutral[0] },
  badge: { alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: tokens.color.neutral[0], fontFamily: fontFamily.extrabold },
  notice: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 14, alignItems: 'flex-start' },
  noticeBody: { flex: 1, minWidth: 0 },
  noticeText: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 19 },
  sliceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sliceMiddle: { flex: 1, alignItems: 'center', gap: 4 },
  line: { alignSelf: 'stretch', height: 2, borderRadius: 1, backgroundColor: tc.bg.neutral[200] },
  time: { color: tc.fg.neutral[900], fontFamily: fontFamily.extrabold, fontSize: 20, lineHeight: 26 },
  plusDay: { color: tc.fg.amber[800], fontFamily: fontFamily.bold, fontSize: 12 },
  code: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  alignEnd: { alignItems: 'flex-end' },
  small: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  smallStrong: { fontFamily: fontFamily.semibold, fontSize: 12, lineHeight: 16 },
  tiny: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 11, lineHeight: 14 },
  card: { backgroundColor: tc.bg.neutral[0], borderRadius: 16, padding: 14, gap: 12, shadowColor: tokens.color.navy[900], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1, minWidth: 0 },
  airline: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 20 },
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: tc.bg.navy[50] },
  tagText: { color: tc.fg.navy[700], fontFamily: fontFamily.bold, fontSize: 11, lineHeight: 14 },
  sliceLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.semibold, fontSize: 11, lineHeight: 14, marginBottom: 4 },
  cardBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: tc.bg.neutral[100], paddingTop: 10, gap: 8 },
  bagRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  price: { color: tc.fg.navy[700], fontFamily: fontFamily.extrabold, fontSize: 19, lineHeight: 24 },
  section: { backgroundColor: tc.bg.neutral[0], borderRadius: 16, padding: 16, gap: 12, shadowColor: tokens.color.navy[900], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 2 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sectionTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22, flexShrink: 1 },
  priceLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  priceLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, flexShrink: 1 },
  priceValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  priceLabelStrong: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22 },
  priceValueStrong: { color: tc.fg.navy[700], fontFamily: fontFamily.extrabold, fontSize: 20, lineHeight: 26 },
  muted: { color: tc.fg.neutral[600] },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: tc.bg.neutral[300], backgroundColor: tc.bg.neutral[0] },
  radioOn: { borderWidth: 7, borderColor: tc.bg.navy[700] },
  toggle: { width: 48, height: 28, borderRadius: 14, padding: 3, justifyContent: 'center' },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: tokens.color.neutral[0] },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepButton: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: tc.bg.navy[700], alignItems: 'center', justifyContent: 'center' },
  stepButtonOff: { borderColor: tc.bg.neutral[200] },
  stepValue: { minWidth: 22, textAlign: 'center', color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 17, lineHeight: 22 },
}));
