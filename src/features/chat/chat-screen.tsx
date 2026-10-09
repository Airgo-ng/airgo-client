import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type ChatMessage = { _id: string; senderId: string; senderName?: string; senderRole?: string; text: string; createdAt: string };

const time = (value: string) => new Date(value).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' });

/** Text chat with the driver, rider or host of one booking. */
export function ChatScreen() {
  const { bookingId, title } = useLocalSearchParams<{ bookingId?: string; title?: string }>();
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  const list = useRef<FlatList<ChatMessage>>(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const messages = useQuery({
    queryKey: ['chat', bookingId],
    queryFn: () => api.get<ChatMessage[]>(`chats/booking/${encodeURIComponent(String(bookingId))}`),
    enabled: Boolean(bookingId),
    refetchInterval: 4000,
  });

  async function send() {
    const text = draft.trim();
    if (!text || !bookingId || sending) return;
    setSending(true);
    setError(undefined);
    try {
      const saved = await api.post<ChatMessage>('chats/message', { bookingId, text });
      setDraft('');
      queryClient.setQueryData<ChatMessage[]>(['chat', bookingId], (current = []) => [...current, saved]);
      setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Message not sent. Try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Go back" hitSlop={12} onPress={() => router.back()}>
          <Icon source="arrow-left" size={24} color={tokens.color.neutral[900]} />
        </Pressable>
        <Text numberOfLines={1} style={styles.title}>{title || 'Messages'}</Text>
      </View>
      <KeyboardAvoidingView style={styles.body} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {messages.isLoading ? <ActivityIndicator style={styles.loading} color={tokens.color.navy[700]} /> : null}
        <FlatList
          ref={list}
          data={messages.data ?? []}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={messages.isLoading ? null : (
            <Text style={styles.empty}>Send a message about pickup, directions or your package. For your safety, phone numbers can't be shared in chat.</Text>
          )}
          renderItem={({ item }) => {
            const mine = item.senderId === userId;
            return (
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                {!mine && item.senderName ? <Text style={styles.sender}>{item.senderName}</Text> : null}
                <Text style={[styles.text, mine && styles.mineText]}>{item.text}</Text>
                <Text style={[styles.time, mine && styles.mineTime]}>{time(item.createdAt)}</Text>
              </View>
            );
          }}
        />
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Type a message"
            placeholderTextColor={tokens.color.neutral[400]}
            style={styles.input}
            multiline
            maxLength={1000}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Send message" disabled={!draft.trim() || sending}
            onPress={() => void send()} style={[styles.send, (!draft.trim() || sending) && styles.sendDisabled]}>
            {sending ? <ActivityIndicator color={tokens.color.neutral[0]} /> : <Icon source="send" size={20} color={tokens.color.neutral[0]} />}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: tokens.color.neutral[200], backgroundColor: tokens.color.neutral[0] },
  title: { flex: 1, color: tokens.color.neutral[900], fontFamily: fontFamily.semibold, fontSize: 18 },
  body: { flex: 1 },
  loading: { marginTop: 24 },
  list: { flexGrow: 1, padding: 16, gap: 8 },
  empty: { marginTop: 40, color: tokens.color.neutral[500], fontFamily: fontFamily.regular, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 16, gap: 2 },
  mine: { alignSelf: 'flex-end', backgroundColor: tokens.color.navy[700], borderBottomRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', backgroundColor: tokens.color.neutral[0], borderBottomLeftRadius: 4 },
  sender: { color: tokens.color.navy[700], fontFamily: fontFamily.medium, fontSize: 12 },
  text: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 21 },
  mineText: { color: tokens.color.neutral[0] },
  time: { alignSelf: 'flex-end', color: tokens.color.neutral[500], fontFamily: fontFamily.regular, fontSize: 11 },
  mineTime: { color: tokens.color.navy[100] },
  error: { paddingHorizontal: 16, paddingBottom: 6, color: tokens.color.danger, fontFamily: fontFamily.regular, fontSize: 13 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12, borderTopWidth: 1, borderTopColor: tokens.color.neutral[200], backgroundColor: tokens.color.neutral[0] },
  input: { flex: 1, minHeight: 44, maxHeight: 120, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22, backgroundColor: tokens.color.neutral[50], color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 15 },
  send: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.color.navy[700] },
  sendDisabled: { opacity: 0.4 },
});
