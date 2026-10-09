import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, StyleSheet, Vibration, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/lib/api-client';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

import { type AirgoCall, callsApi, setOpenCall } from './calls-api';
import { useVoiceChannel } from './voice-channel';

const FINISHED: AirgoCall['status'][] = ['declined', 'missed', 'cancelled', 'ended'];

function endedText(call: AirgoCall | undefined, fallback: string) {
  if (!call) return fallback;
  if (call.status === 'declined') return call.isCaller ? `${call.otherName} is busy right now` : 'Call declined';
  if (call.status === 'missed') return call.isCaller ? `${call.otherName} didn't answer` : 'Missed call';
  if (call.status === 'cancelled') return call.isCaller ? 'Call cancelled' : `${call.otherName} hung up`;
  return 'Call ended';
}

function clock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Full-screen in-app voice call. Opened with ?bookingId= to ring someone, or ?callId= for an incoming call. */
export function CallScreen() {
  const params = useLocalSearchParams<{ bookingId?: string; callId?: string; name?: string }>();
  const voice = useVoiceChannel();
  const [call, setCall] = useState<AirgoCall>();
  const [problem, setProblem] = useState('');
  const [bookingForChat, setBookingForChat] = useState(params.bookingId ?? '');
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [ended, setEnded] = useState(false);
  const finished = useRef(false);
  const started = useRef(false);
  const { join, leave } = voice;

  const closed = useRef(false);
  const close = useCallback(() => {
    if (closed.current) return;
    closed.current = true;
    setOpenCall('');
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, []);

  const finish = useCallback((latest?: AirgoCall) => {
    if (finished.current) return;
    finished.current = true;
    setEnded(true);
    Vibration.cancel();
    leave();
    if (latest) setCall(latest);
    setTimeout(close, 1800);
  }, [close, leave]);

  // Ring someone, or load the call that is ringing us.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      try {
        if (params.callId) {
          setOpenCall(params.callId);
          const { call: incoming } = await callsApi.get(params.callId);
          setCall(incoming);
          setBookingForChat(incoming.bookingId);
          if (FINISHED.includes(incoming.status)) finish(incoming);
          return;
        }
        if (!params.bookingId) {
          setProblem('This trip has no booking to call.');
          return;
        }
        const outgoing = await callsApi.start(params.bookingId);
        setOpenCall(outgoing.call.id);
        setCall(outgoing.call);
        await join(outgoing.agora);
      } catch (caught) {
        const conflict = caught instanceof ApiError ? (caught.data as { call?: AirgoCall } | undefined)?.call : undefined;
        if (conflict && !conflict.isCaller && conflict.status === 'ringing') {
          // They're calling us at the same moment — show their call instead.
          setOpenCall(conflict.id);
          setCall(conflict);
          return;
        }
        setProblem(caught instanceof Error ? caught.message : 'Could not start the call.');
      }
    })();
  }, [finish, join, params.bookingId, params.callId]);

  // Follow the call on the server: answered, declined, hung up, timed out.
  useEffect(() => {
    if (!call || FINISHED.includes(call.status)) return;
    const timer = setInterval(() => {
      void callsApi.get(call.id).then(({ call: latest }) => {
        if (FINISHED.includes(latest.status)) finish(latest);
        else if (latest.status !== call.status) setCall(latest);
      }).catch(() => undefined);
    }, 2000);
    return () => clearInterval(timer);
  }, [call, finish]);

  // Ring (vibrate) while an incoming call waits to be answered.
  const ringing = Boolean(call && !call.isCaller && call.status === 'ringing');
  useEffect(() => {
    if (!ringing) return;
    Vibration.vibrate([0, 900, 700], true);
    return () => Vibration.cancel();
  }, [ringing]);

  // The other person dropped off the line.
  useEffect(() => {
    if (!voice.remoteLeft || !call) return;
    void callsApi.end(call.id).then(({ call: latest }) => finish(latest)).catch(() => finish({ ...call, status: 'ended' }));
  }, [call, finish, voice.remoteLeft]);

  const connected = Boolean(call?.status === 'active' && voice.remoteJoined && !voice.remoteLeft);
  useEffect(() => {
    if (!connected) return;
    const startedAt = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [connected]);

  async function answer() {
    if (!call) return;
    setBusy(true);
    Vibration.cancel();
    try {
      const accepted = await callsApi.accept(call.id);
      setCall(accepted.call);
      const ok = await join(accepted.agora);
      if (!ok) await callsApi.end(call.id).catch(() => undefined);
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : 'Could not answer the call.');
    } finally {
      setBusy(false);
    }
  }

  async function hangUp() {
    if (!call) {
      close();
      return;
    }
    setBusy(true);
    try {
      const response = !call.isCaller && call.status === 'ringing'
        ? await callsApi.decline(call.id)
        : await callsApi.end(call.id);
      finish(response.call);
    } catch {
      finish({ ...call, status: 'ended' });
    } finally {
      setBusy(false);
    }
  }

  // Android back button hangs up rather than leaving a call running in the background.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      void hangUp();
      return true;
    });
    return () => sub.remove();
  });

  const name = call?.otherName || params.name || 'Airgo';
  const isOver = ended || (call ? FINISHED.includes(call.status) : false);
  const errorText = problem || voice.error;
  let status = 'Calling…';
  if (isOver) status = endedText(call, 'Call ended');
  else if (errorText) status = errorText;
  else if (ringing) status = 'Incoming Airgo call';
  else if (call?.status === 'ringing') status = 'Ringing…';
  else if (connected) status = clock(seconds);
  else if (call?.status === 'active') status = 'Connecting…';

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.top}>
        <Text style={styles.brand}>Airgo voice call</Text>
        <View style={styles.avatar}><Text style={styles.initial}>{name.trim().charAt(0).toUpperCase() || 'A'}</Text></View>
        <Text numberOfLines={1} style={styles.name}>{name}</Text>
        <Text style={[styles.status, errorText && !isOver ? styles.statusError : null]}>{status}</Text>
        {!call && !errorText ? <ActivityIndicator color={tokens.color.neutral[0]} style={styles.spinner} /> : null}
      </View>

      {errorText && !isOver ? (
        <View style={styles.fallback}>
          {bookingForChat ? (
            <Pressable onPress={() => router.replace({ pathname: '/chat', params: { bookingId: bookingForChat, title: name } })} style={styles.fallbackButton}>
              <Text style={styles.fallbackText}>Send a message instead</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {ringing && !isOver ? (
        <View style={styles.controls}>
          <RoundButton icon="phone-hangup" label="Decline" color={tokens.color.danger} disabled={busy} onPress={() => void hangUp()} />
          <RoundButton icon="phone" label="Answer" color={tokens.color.green[700]} disabled={busy} onPress={() => void answer()} />
        </View>
      ) : (
        <View style={styles.controls}>
          <RoundButton icon={voice.muted ? 'microphone-off' : 'microphone'} label={voice.muted ? 'Unmute' : 'Mute'}
            active={voice.muted} disabled={!voice.joined || isOver} onPress={voice.toggleMute} />
          <RoundButton icon="phone-hangup" label={isOver || (errorText && !call) ? 'Close' : 'End'} color={tokens.color.danger}
            disabled={busy} onPress={() => (isOver || !call ? close() : void hangUp())} />
          <RoundButton icon="volume-high" label="Speaker" active={voice.speaker} disabled={!voice.joined || isOver} onPress={voice.toggleSpeaker} />
        </View>
      )}
    </SafeAreaView>
  );
}

function RoundButton({ active, color, disabled, icon, label, onPress }: {
  active?: boolean; color?: string; disabled?: boolean; icon: string; label: string; onPress: () => void;
}) {
  return (
    <View style={styles.control}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
        style={({ pressed }) => [styles.round, color ? { backgroundColor: color } : null, active && styles.roundActive,
          disabled && styles.disabled, pressed && styles.pressed]}>
        <Icon source={icon} size={30} color={active ? tokens.color.navy[900] : tokens.color.neutral[0]} />
      </Pressable>
      <Text style={styles.controlLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.navy[900], justifyContent: 'space-between', paddingHorizontal: 24 },
  top: { alignItems: 'center', paddingTop: 48 },
  brand: { color: tokens.color.navy[100], fontFamily: fontFamily.medium, fontSize: 14, letterSpacing: 0.4 },
  avatar: {
    width: 112, height: 112, borderRadius: 56, marginTop: 36, alignItems: 'center', justifyContent: 'center',
    backgroundColor: tokens.color.navy[600],
  },
  initial: { color: tokens.color.neutral[0], fontFamily: fontFamily.bold, fontSize: 44, lineHeight: 52 },
  name: { color: tokens.color.neutral[0], fontFamily: fontFamily.semibold, fontSize: 26, lineHeight: 34, marginTop: 22, maxWidth: '100%' },
  status: { color: tokens.color.navy[50], fontFamily: fontFamily.regular, fontSize: 17, lineHeight: 24, marginTop: 8, textAlign: 'center' },
  statusError: { color: tokens.color.amber[200] },
  spinner: { marginTop: 18 },
  fallback: { alignItems: 'center' },
  fallbackButton: { paddingHorizontal: 22, paddingVertical: 13, borderRadius: tokens.radius.pill, backgroundColor: tokens.color.neutral[0] },
  fallbackText: { color: tokens.color.navy[900], fontFamily: fontFamily.semibold, fontSize: 15 },
  controls: { flexDirection: 'row', justifyContent: 'space-evenly', paddingBottom: 40 },
  control: { alignItems: 'center', width: 96 },
  round: {
    width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  roundActive: { backgroundColor: tokens.color.neutral[0] },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.75 },
  controlLabel: { color: tokens.color.neutral[0], fontFamily: fontFamily.medium, fontSize: 13, marginTop: 8 },
});
