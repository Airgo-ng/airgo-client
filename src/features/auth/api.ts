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

  resolveBankAccount: (payload: ResolveBankAccountPayload) =>
    api.post<ResolveBankAccountResponse, ResolveBankAccountPayload>(
      "auth/resolve-bank-account",
      payload,
      { auth: false },
    ),
};
