import { create } from "zustand";

import type { PartnerType, RegisterStepOnePayload } from "@/types/auth";

type RegistrationDraft = Partial<RegisterStepOnePayload> & {
  partnerType?: PartnerType;
  businessAddress?: string;
  cacNumber?: string;
  cacCertificateUrl?: string;
  driversLicenseUrl?: string;
};

type RegistrationState = {
  draft: RegistrationDraft;
  setStepOne: (values: RegisterStepOnePayload) => void;
  updateDraft: (partial: Partial<RegistrationDraft>) => void;
  reset: () => void;
};

export const useRegistrationStore = create<RegistrationState>((set) => ({
  draft: {},
  setStepOne: (values) =>
    set((state) => ({ draft: { ...state.draft, ...values } })),
  updateDraft: (partial) =>
    set((state) => ({ draft: { ...state.draft, ...partial } })),
  reset: () => set({ draft: {} }),
}));
