import { api } from "@/lib/api-client";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  ResolveBankAccountPayload,
  ResolveBankAccountResponse,
} from "@/types/auth";

export const authApi = {
  login: (payload: LoginPayload) =>
    api.post<AuthResponse, LoginPayload>("/api/auth/login", payload, {
      auth: false,
    }),

  register: (payload: RegisterPayload) =>
    api.post<AuthResponse, RegisterPayload>("/api/auth/register", payload, {
      auth: false,
    }),

  resolveBankAccount: (payload: ResolveBankAccountPayload) =>
    api.post<ResolveBankAccountResponse, ResolveBankAccountPayload>(
      "/api/auth/resolve-bank-account",
      payload,
      { auth: false },
    ),
};
