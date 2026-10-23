import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { Screen } from "@/components/ui/screen";
import { TextField } from "@/components/ui/TextField";
import { api, ApiError } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";
import { tokens } from "@/theme/tokens";
import { ProfileAvatar } from "@/features/profile/profile-avatar";
import { pickProfilePhoto, uploadProfilePhoto, useProfilePhoto } from "@/features/profile/profile-photo";

import { makeStyles, useColors } from "@/theme/use-colors";

const PHONE = /^\+?[0-9]{10,15}$/;

/** The signed-in customer's name, email and phone, with name and phone editable. */
export function PersonalInfoScreen() {
  const styles = useStyles();
  const tc = useColors();
  const user = useAuthStore((state) => state.user);
  const photo = useProfilePhoto();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  if (!user) {
    return (
      <Screen title="Personal information" onBack={() => router.back()}>
        <Text style={styles.hint}>Sign in to see your details.</Text>
      </Screen>
    );
  }

  const trimmedName = name.trim();
  const trimmedPhone = phone.replace(/\s+/g, "");
  const changed = trimmedName !== (user.name ?? "") || trimmedPhone !== (user.phone ?? "");

  const save = async () => {
    if (trimmedName.length < 2) return setMessage({ kind: "error", text: "Enter your full name." });
    if (trimmedPhone && !PHONE.test(trimmedPhone)) {
      return setMessage({ kind: "error", text: "Enter a valid phone number (10–15 digits)." });
    }
    setSaving(true);
    setMessage(null);
    try {
      await api.put(`auth/profile/${encodeURIComponent(user.id)}`, {
        name: trimmedName,
        ...(trimmedPhone ? { phoneNumber: trimmedPhone } : {}),
      });
      useAuthStore.setState((state) => ({
        user: state.user ? { ...state.user, name: trimmedName, phone: trimmedPhone || state.user.phone } : state.user,
      }));
      setMessage({ kind: "ok", text: "Your details have been saved." });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof ApiError ? error.message : "We could not save your details. Try again." });
    } finally {
      setSaving(false);
    }
  };

  const changePhoto = async () => {
    if (uploadingPhoto) return;
    setMessage(null);
    try {
      const dataUrl = await pickProfilePhoto();
      if (!dataUrl) return;
      setUploadingPhoto(true);
      await uploadProfilePhoto(user.id, dataUrl);
      setMessage({ kind: "ok", text: "Your profile photo has been updated." });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "We could not update your photo. Try again." });
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <Screen title="Personal information" onBack={() => router.back()}>
      <View style={styles.photoRow}>
        <ProfileAvatar name={user.name || "A"} photo={photo} size={72} background={tc.bg.navy[50]} color={tc.fg.navy[700]} />
        <Pressable accessibilityRole="button" disabled={uploadingPhoto} onPress={() => void changePhoto()}
          style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}>
          {uploadingPhoto ? <ActivityIndicator size="small" color={tc.fg.navy[700]} />
            : <Text style={styles.photoButtonText}>{photo ? "Change photo" : "Add a photo"}</Text>}
        </Pressable>
      </View>
      <TextField label="Full name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" />
      <View style={styles.group}>
        <TextField
          label="Email"
          value={user.email}
          editable={false}
          style={styles.readOnly}
        />
        <Text style={styles.hint}>Your email is how you sign in. Contact support to change it.</Text>
      </View>
      <TextField
        label="Phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
        placeholder="e.g. 08012345678"
      />
      {message ? (
        <Text accessibilityRole="alert" style={message.kind === "ok" ? styles.ok : styles.error}>{message.text}</Text>
      ) : null}
      <PrimaryButton label="Save changes" onPress={() => void save()} isLoading={saving} disabled={!changed} />
    </Screen>
  );
}

const useStyles = makeStyles((tc) => ({
  readOnly: { color: tc.fg.neutral[500] },
  photoRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  photoButton: {
    minHeight: 40, paddingHorizontal: 16, alignItems: "center", justifyContent: "center",
    borderRadius: tokens.radius.pill, borderWidth: 1, borderColor: tc.bg.neutral[200],
  },
  photoButtonText: { color: tc.fg.navy[700], fontFamily: "Inter_500Medium", fontSize: 14, lineHeight: 20 },
  pressed: { opacity: 0.7 },
  group: { gap: tokens.spacing.xs },
  hint: { color: tc.fg.neutral[500], fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19 },
  ok: {
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: tokens.radius.small,
    color: tc.fg.success[600], backgroundColor: tc.bg.success[50], fontFamily: "Inter_400Regular", fontSize: 13,
  },
  error: {
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: tokens.radius.small,
    color: tc.fg.danger, backgroundColor: tc.bg.amber[50], fontFamily: "Inter_400Regular", fontSize: 13,
  },
}));
