import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { ridesApi } from '@/features/rides/rides-api';
import { lightColors } from '@/theme/palette';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { useColors } from '@/theme/use-colors';

/**
 * "How was your trip with Ada?" — five stars. A tap saves the rating straight away (tapping another
 * star changes it), so it is kept even if the customer leaves the screen without pressing Done.
 */
export function TripRating({ bookingId, name, question, light = false, style }: {
  bookingId?: string;
  /** The driver's or rider's first name. */
  name: string;
  /** Defaults to "How was your trip with {name}?". */
  question?: string;
  /** For screens that are always light (ignores the phone's dark mode). */
  light?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useColors();
  const tc = light ? lightColors : theme;
  const styles = useMemo(() => makeStyles(tc), [tc]);
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [state, setState] = useState<'idle' | 'saved' | 'error'>('idle');

  // Coming back to a finished trip shows the stars already given.
  const mine = useQuery({
    queryKey: ['my-trip-rating', bookingId],
    queryFn: () => ridesApi.myRating(bookingId!),
    enabled: Boolean(bookingId),
    staleTime: Infinity,
  });
  useEffect(() => {
    const given = mine.data?.rating?.score;
    if (given && !score) { setScore(given); setState('saved'); }
  }, [mine.data, score]);

  async function rate(stars: number) {
    setScore(stars);
    if (!bookingId) return;
    setSaving(true);
    setState('idle');
    try {
      await ridesApi.rate(bookingId, stars);
      setState('saved');
    } catch {
      setState('error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.card, style]}>
      <Text style={styles.question}>{question || `How was your trip with ${name}?`}</Text>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Pressable key={star} accessibilityRole="button" accessibilityLabel={`${star} star${star === 1 ? '' : 's'}`}
            accessibilityState={{ selected: star <= score }} disabled={!bookingId || saving}
            onPress={() => void rate(star)} hitSlop={5}>
            <Icon source={star <= score ? 'star' : 'star-outline'} size={30}
              color={star <= score ? tc.fg.amber[400] : tc.fg.neutral[200]} />
          </Pressable>
        ))}
      </View>
      {saving ? <ActivityIndicator size={14} color={tc.fg.neutral[500]} /> : (
        <Text style={state === 'error' ? styles.error : styles.note}>
          {state === 'saved' ? `Thanks! You gave ${name} ${score} star${score === 1 ? '' : 's'}. Tap to change.`
            : state === 'error' ? 'Your rating was not saved. Tap a star to try again.'
              : 'Tap a star to rate.'}
        </Text>
      )}
    </View>
  );
}

function makeStyles(tc: typeof lightColors) {
  return StyleSheet.create({
    card: { width: '100%', minHeight: 116, alignItems: 'center', justifyContent: 'center', gap: 11, paddingVertical: 14, paddingHorizontal: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
    question: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, textAlign: 'center' },
    stars: { flexDirection: 'row', gap: 11 },
    note: { color: tc.fg.neutral[500], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16, textAlign: 'center' },
    error: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16, textAlign: 'center' },
  });
}
