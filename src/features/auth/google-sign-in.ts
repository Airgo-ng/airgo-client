import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from "@react-native-google-signin/google-signin";

/**
 * The website's Google login client (Google Cloud project "Airgo"). The backend checks Google's
 * token against this same ID, so the app and the website share one Google login.
 * The Android clients for ng.airgo.app live in the same project and are matched by signing key.
 */
const WEB_CLIENT_ID = "426051101549-nsa4ivjki5eo0muc1efn7tbp0p1qrpe1.apps.googleusercontent.com";

let configured = false;

export class GoogleSignInCancelled extends Error {}

/** Opens Google's account picker and returns the ID token for our backend, or throws. */
export async function getGoogleIdToken(): Promise<string> {
  if (!configured) {
    GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
    configured = true;
  }
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // Always show the account picker, so someone can switch Google accounts.
    await GoogleSignin.signOut().catch(() => undefined);
    const result: unknown = await GoogleSignin.signIn();
    const response = result as { type?: string; data?: { idToken?: string | null }; idToken?: string | null };
    if (response.type === "cancelled") throw new GoogleSignInCancelled();
    const idToken = response.data?.idToken ?? response.idToken;
    if (!idToken) throw new Error("Google did not return a sign-in token. Please try again.");
    return idToken;
  } catch (error) {
    if (error instanceof GoogleSignInCancelled) throw error;
    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) throw new GoogleSignInCancelled();
      if (error.code === statusCodes.IN_PROGRESS) throw new Error("Google sign-in is already open.");
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error("Google Play services is needed to sign in with Google on this phone.");
      }
    }
    throw error instanceof Error ? error : new Error("Google sign-in failed. Please try again.");
  }
}
