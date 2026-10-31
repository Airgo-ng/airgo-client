import { env } from '@/config/env';

/**
 * Where Paystack sends the customer after they pay in the browser: an Airgo page that opens the app
 * again on `screen` (the screen they paid from), which then confirms the payment.
 */
export function paymentReturnUrl(screen: 'payment' | 'car-hire-payment' | 'flight-payment') {
  return new URL(`payments/return/${screen}`, env.apiUrl.endsWith('/') ? env.apiUrl : `${env.apiUrl}/`).toString();
}
