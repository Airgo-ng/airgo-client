import { useState } from 'react';
import { ActivityIndicator, Linking, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type Props = {
  /** Paystack checkout page. Null hides the sheet. */
  url: string | null;
  /** Where Paystack sends the customer when they finish (see paymentReturnUrl). */
  returnUrl: string;
  /** `returned`: Paystack finished (paid, failed or cancelled). `closed`: the customer closed it. */
  onClose: (how: 'returned' | 'closed') => void;
};

/** Paystack app links (bank apps, OPay) inside an Android intent:// address. */
function openExternal(url: string) {
  if (url.startsWith('intent:')) {
    const fallback = /S\.browser_fallback_url=([^;]+)/.exec(url)?.[1];
    const scheme = /;scheme=([^;]+)/.exec(url)?.[1];
    const target = scheme ? url.replace(/^intent:/, `${scheme}:`).replace(/#Intent;.*$/, '') : '';
    void (target ? Linking.openURL(target) : Promise.reject(new Error('no app')))
      .catch(() => (fallback ? Linking.openURL(decodeURIComponent(fallback)) : undefined))
      .catch(() => undefined);
    return;
  }
  void Linking.openURL(url).catch(() => undefined);
}

/**
 * Paystack checkout inside the app. When Paystack sends the customer to the return address
 * the sheet closes by itself, so they never get stranded in a browser after paying.
 */
export function PaystackCheckout({ url, returnUrl, onClose }: Props) {
  const tc = useColors();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const returnBase = returnUrl.split('?')[0];
  const isReturn = (address: string) => address.startsWith(returnBase);

  if (!url) return null;
  if (Platform.OS === 'web') {
    void Linking.openURL(url);
    return null;
  }

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={() => onClose('closed')}>
      <View style={[styles.screen, { backgroundColor: tc.bg.neutral[0], paddingTop: insets.top }]}>
        <View style={[styles.header, { borderBottomColor: tc.bg.neutral[100] }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close payment" hitSlop={12} onPress={() => onClose('closed')} style={styles.close}>
            <Icon source="close" size={24} color={tc.fg.neutral[900]} />
          </Pressable>
          <View style={styles.titleRow}>
            <Icon source="lock-outline" size={16} color={tc.fg.success[600]} />
            <Text style={[styles.title, { color: tc.fg.neutral[900] }]}>Secure payment · Paystack</Text>
          </View>
          <View style={styles.close} />
        </View>
        <View style={styles.web}>
        <WebView
          source={{ uri: url }}
          style={styles.web}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          setSupportMultipleWindows={false}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onShouldStartLoadWithRequest={(request) => {
            if (isReturn(request.url)) {
              onClose('returned');
              return false;
            }
            if (/^(https?|about|data|blob):/i.test(request.url)) return true;
            openExternal(request.url); // bank app, USSD dialer, etc.
            return false;
          }}
          onNavigationStateChange={(state) => { if (isReturn(state.url)) onClose('returned'); }}
        />
        {loading ? (
          <View pointerEvents="none" style={styles.loading}>
            <ActivityIndicator size="large" color={tc.fg.navy[700]} />
          </View>
        ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  close: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontFamily: fontFamily.medium, fontSize: 15 },
  web: { flex: 1 },
  loading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
