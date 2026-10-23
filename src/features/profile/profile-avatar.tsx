import { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';

import { faceUrl } from '@/lib/media-url';
import { fontFamily } from '@/theme/typography';

/** The customer's photo, or the first letter of their name on a plain circle when there is none. */
export function ProfileAvatar({ name, photo, size, background, color, style }: {
  name: string;
  photo?: string;
  size: number;
  background: string;
  color: string;
  style?: StyleProp<ViewStyle>;
}) {
  const [failed, setFailed] = useState('');
  const uri = photo?.startsWith('data:') || photo?.startsWith('file:') ? photo : faceUrl(photo, Math.max(96, size * 3));
  const circle = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View style={[circle, { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: background }, style]}>
      {uri && failed !== uri ? (
        <Image source={{ uri }} style={circle} onError={() => setFailed(uri)} accessibilityIgnoresInvertColors />
      ) : (
        <Text style={{ color, fontFamily: fontFamily.semibold, fontSize: Math.round(size * 0.42), lineHeight: Math.round(size * 0.55) }}>
          {(name.trim().charAt(0) || 'A').toUpperCase()}
        </Text>
      )}
    </View>
  );
}
