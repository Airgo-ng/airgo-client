import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .email("Enter a valid email address.");

const passwordField = z.string().min(8, "Use at least 8 characters.");

const phoneField = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{10,15}$/, "Enter a valid phone number (10–15 digits).");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email: emailField });

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    code: z.string().trim().min(6, "Enter the code from the email."),
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name."),
    email: emailField,
    phone: phoneField,
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type SignupFormValues = z.infer<typeof signupSchema>;

export const registerStepOneSchema = z
  .object({
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirm your password."),
    name: z
      .string()
      .trim()
      .min(2, "Enter your full name as it appears on your ID."),
    phone: phoneField,
    city: z.string().trim().min(2, "City is required."),
    bankCode: z.string().min(1, "Choose your bank."),
    bankName: z.string().min(1, "Choose your bank."),
    accountNumber: z
      .string()
      .trim()
      .regex(/^[0-9]{10}$/, "Account number must be exactly 10 digits."),
    accountName: z
      .string()
      .min(
        1,
        "We couldn't resolve this account. Check the details and try again.",
      ),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type RegisterStepOneFormValues = z.infer<typeof registerStepOneSchema>;
