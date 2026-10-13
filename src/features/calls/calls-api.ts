import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';

import { api } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

import type { VoiceJoinDetails } from './voice-channel';

export type CallStatus = 'ringing' | 'active' | 'declined' | 'missed' | 'cancelled' | 'ended';

export type AirgoCall = {
  id: string;
  bookingId: string;
  status: CallStatus;
  isCaller: boolean;
  otherName: string;
  createdAt: string;
  answeredAt: string | null;
  endedAt: string | null;
  ringTimeoutMs: number;
};

type CallWithAudio = { call: AirgoCall; agora: VoiceJoinDetails };

export const callsApi = {
  start: (bookingId: string) => api.post<CallWithAudio>('calls', { bookingId }),
  get: (callId: string) => api.get<{ call: AirgoCall }>(`calls/${encodeURIComponent(callId)}`),
  incoming: () => api.get<{ call: AirgoCall | null }>('calls/incoming'),
  accept: (callId: string) => api.post<CallWithAudio>(`calls/${encodeURIComponent(callId)}/accept`),
  decline: (callId: string) => api.post<{ call: AirgoCall }>(`calls/${encodeURIComponent(callId)}/decline`),
  end: (callId: string) => api.post<{ call: AirgoCall }>(`calls/${encodeURIComponent(callId)}/end`),
};

/** Opens the in-app call screen and rings the other person on this booking. */
export function startCall(bookingId: string, name?: string) {
  if (!bookingId) return;
  router.push({ pathname: '/(shared)/call' as any, params: { bookingId, name: name ?? '' } });
}

let openCallId = '';
/** Remembers which call is on screen so pushes and polling don't open it twice. */
export function setOpenCall(callId: string) {
  openCallId = callId;
}

export function showIncomingCall(callId: string) {
  if (!callId || callId === openCallId) return;
  openCallId = callId;
  router.push({ pathname: '/(shared)/call' as any, params: { callId } });
}

/** While a trip screen is open, checks every few seconds for someone calling (backup for missed pushes). */
export function useIncomingCallWatcher(enabled = true) {
  const signedIn = useAuthStore((state) => Boolean(state.token));
  const seen = useRef(new Set<string>());
  const { data } = useQuery({
    queryKey: ['incoming-call'],
    queryFn: callsApi.incoming,
    enabled: enabled && signedIn,
    refetchInterval: 5000,
  });
  const call = data?.call;
  useEffect(() => {
    if (!call || seen.current.has(call.id)) return;
    seen.current.add(call.id);
    showIncomingCall(call.id);
  }, [call]);
}
