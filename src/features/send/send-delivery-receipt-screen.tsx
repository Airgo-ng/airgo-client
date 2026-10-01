import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDeliveryStore } from '@/store/delivery-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { sendApi } from './api';

export default function SendDeliveryReceiptScreen() {
  const requestId = useDeliveryStore((state) => state.requestId);
  const request = useQuery({
    queryKey: ['delivery-request', requestId],
    queryFn: () => sendApi.get(requestId!),
    enabled: Boolean(requestId),
  });

  return (
    <SafeAreaView style={styles.screen}>
      <Pressable accessibilityLabel="Go back" onPress={() => router.back()} style={styles.back}>
        <Icon source="arrow-left" size={25} color={tokens.color.neutral[900]} />
      </Pressable>
      {request.isLoading ? <ActivityIndicator size={36} color={tokens.color.navy[700]} /> : request.data ? (
        <View style={styles.content}>
          <View style={styles.icon}><Icon source="package-variant" size={38} color={tokens.color.navy[700]} /></View>
          <Text style={styles.title}>Delivery status</Text>
          <Text style={styles.status}>{request.data.status.toUpperCase()}</Text>
          <View style={styles.card}>
            <Text style={styles.label}>PICKUP</Text>
            <Text style={styles.value}>{request.data.fromAddress}</Text>
            <View style={styles.divider} />
            <Text style={styles.label}>DROP-OFF</Text>
            <Text style={styles.value}>{request.data.toAddress}</Text>
            {request.data.deliveryDetails ? <>
              <View style={styles.divider} />
              <Text style={styles.label}>PACKAGE</Text>
              <Text style={styles.value}>{request.data.deliveryDetails.packageSize}{request.data.deliveryDetails.fragile ? ' · Fragile' : ''}</Text>
              <Text style={styles.meta}>Recipient: {request.data.deliveryDetails.recipientName}</Text>
            </> : null}
          </View>
          <Text style={styles.note}>A proof-of-delivery receipt will be available after the backend confirms completion.</Text>
        </View>
      ) : (
        <View style={styles.content}>
          <Text style={styles.title}>No delivery receipt yet</Text>
          <Text style={styles.note}>{request.isError && request.error instanceof Error ? request.error.message : 'Complete a delivery to view its receipt.'}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 28, backgroundColor: tokens.color.neutral[50] },
  back: { position: 'absolute', top: 54, left: 24, zIndex: 1, width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  content: { alignItems: 'center', gap: 16 },
  icon: { width: 82, height: 82, borderRadius: 41, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.color.navy[50] },
  title: { color: tokens.color.neutral[900], fontFamily: fontFamily.bold, fontSize: 28, textAlign: 'center' },
  status: { color: tokens.color.success[600], fontFamily: fontFamily.bold, fontSize: 13, letterSpacing: 1.2 },
  card: { width: '100%', gap: 7, padding: 22, borderRadius: 18, backgroundColor: '#fff' },
  label: { color: tokens.color.neutral[500], fontFamily: fontFamily.medium, fontSize: 11 },
  value: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 16 },
  meta: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 13 },
  divider: { height: 1, marginVertical: 8, backgroundColor: tokens.color.neutral[200] },
  note: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
