import { api } from "@/lib/api-client";
import type {
  AuthResponse,
  ClientRegisterPayload,
  LoginPayload,
  RegisterResponse,
  RegisterPayload,
  ResolveBankAccountPayload,
  ResolveBankAccountResponse,
} from "@/types/auth";

export const authApi = {
  login: (payload: LoginPayload) =>
    api.post<AuthResponse, LoginPayload & { app: "client" }>("auth/login", {
      ...payload,
      app: "client",
    }, {
      auth: false,
    }),

  register: (payload: RegisterPayload) =>
    api.post<RegisterResponse, RegisterPayload>("auth/register", payload, {
      auth: false,
    }),

  registerClient: (payload: Omit<ClientRegisterPayload, "role" | "app">) =>
    api.post<RegisterResponse, ClientRegisterPayload>("auth/register", {
      ...payload,
      role: "client",
      app: "rides",
    }, {
      auth: false,
    }),

  verifyEmail: (token: string) =>
    api.post<{ message: string }, { token: string }>("auth/verify-email", { token }, { auth: false }),

  resendVerification: (email: string) =>
    api.post<{ message: string }, { email: string; app: "rides" }>(
      "auth/resend-verification",
      { email, app: "rides" },
      { auth: false },
    ),

  /** Signs in (or signs up) with a Google ID token. Same endpoint as the website. */
  google: (credential: string) =>
    api.post<AuthResponse, { credential: string; app: "client" }>("auth/google", { credential, app: "client" }, { auth: false }),

  /** Emails a short reset code (and a link that opens this app) to the account holder. */
  forgotPassword: (email: string) =>
    api.post<{ message: string }, { email: string; app: "rides" }>(
      "auth/forgot-password",
      { email, app: "rides" },
      { auth: false },
    ),

  resetPassword: (token: string, newPassword: string) =>
    api.post<{ message: string }, { token: string; newPassword: string }>(
      "auth/reset-password",
      { token, newPassword },
      { auth: false },
    ),

  resolveBankAccount: (payload: ResolveBankAccountPayload) =>
    api.post<ResolveBankAccountResponse, ResolveBankAccountPayload>(
      "auth/resolve-bank-account",
      payload,
      { auth: false },
    ),
};
