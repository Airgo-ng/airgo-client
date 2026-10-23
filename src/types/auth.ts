export type UserRole = "client" | "partner" | "driver" | "admin" | "superadmin";

export type PartnerType = "hotel" | "apartment" | "car" | "shuttle" | "none";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  isApproved?: boolean;
  partnerType?: PartnerType;
  businessName?: string;
  /** Profile photo URL ('' when none); undefined until loaded for sessions saved before photos. */
  photo?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type ClientRegisterPayload = {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: "client";
  app: "rides";
};

export type RegisterResponse = {
  message: string;
  userId: string;
  role: UserRole;
  membership?: {
    id: string | null;
    app: string;
    role: string;
    status: string;
  } | null;
};

/** Step 1 of the partner registration wizard — identity + payout details. */
export type RegisterStepOnePayload = {
  email: string;
  password: string;
  name: string;
  phone: string;
  city: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
};

/** Full payload sent to POST /api/auth/register once every step is complete. */
export type RegisterPayload = RegisterStepOnePayload & {
  role: Extract<UserRole, "client" | "partner" | "driver">;
  partnerType?: PartnerType;
  businessAddress?: string;
  cacNumber?: string;
  cacCertificateUrl?: string;
  driversLicenseUrl?: string;
};

export type AuthResponse = {
  token: string;
  id: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  phoneNumber?: string;
  role: UserRole;
  isApproved?: boolean;
  partnerType?: PartnerType;
  businessName?: string;
  profileImageUrl?: string;
};

export type ResolveBankAccountPayload = {
  accountNumber: string;
  bankCode: string;
};

export type ResolveBankAccountResponse = {
  success: boolean;
  accountName: string;
  accountNumber: string;
  bankId: number;
};
