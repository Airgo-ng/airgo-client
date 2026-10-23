import { useQuery } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useEffect } from 'react';

import { api } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

const MAX_BASE64_LENGTH = 6_500_000; // about 5 MB, the server's limit

/**
 * Opens the phone's photo picker (square crop). Returns a data URL ready to upload, null if the customer
 * cancels, or throws an Error with a message to show.
 */
export async function pickProfilePhoto(): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new Error('Allow photo access in your phone settings to add a photo.');
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5, base64: true,
  });
  const asset = result.canceled ? null : result.assets[0];
  if (!asset) return null;
  if (!asset.base64) throw new Error('That photo could not be read. Choose another one.');
  const base64 = asset.base64.replace(/\s+/g, '');
  if (base64.length > MAX_BASE64_LENGTH) throw new Error('That photo is too large. Choose a smaller one.');
  const mimeType = asset.mimeType?.startsWith('image/') ? asset.mimeType : 'image/jpeg';
  return `data:${mimeType};base64,${base64}`;
}

/** Saves the photo on the customer's account and updates the app straight away. */
export async function uploadProfilePhoto(userId: string, dataUrl: string) {
  const response = await api.put<{ user: { profileImageUrl?: string } }>(
    `auth/profile/${encodeURIComponent(userId)}`, { profileImage: dataUrl },
  );
  const photo = response.user?.profileImageUrl ?? '';
  useAuthStore.setState((state) => ({ user: state.user ? { ...state.user, photo } : state.user }));
  return photo;
}

/**
 * Sessions saved before profile photos existed don't know the photo yet: load it once from the
 * account so the header and Account screen can show it.
 */
export function useProfilePhoto() {
  const user = useAuthStore((state) => state.user);
  const needsLoad = Boolean(user?.id && user.photo === undefined);
  const profile = useQuery({
    queryKey: ['profile-photo', user?.id],
    queryFn: () => api.get<{ user: { profileImageUrl?: string } }>(`auth/profile/${encodeURIComponent(user!.id)}`),
    enabled: needsLoad,
    staleTime: Infinity,
    retry: 1,
  });
  useEffect(() => {
    if (!profile.data) return;
    const photo = profile.data.user?.profileImageUrl ?? '';
    useAuthStore.setState((state) => (state.user && state.user.photo === undefined ? { user: { ...state.user, photo } } : state));
  }, [profile.data]);
  return user?.photo ?? '';
}
