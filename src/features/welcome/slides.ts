import { RideArt, SendArt, StayArt } from './welcome-art';
import type { WelcomeSlide } from './welcome-screen';

/** The customer app's welcome slides (shown once, the first time the app opens). */
export const CUSTOMER_SLIDES: WelcomeSlide[] = [
  {
    title: 'Rides at a price you agree',
    body: 'Request a ride and verified drivers near you send their prices. Pick the one that suits you.',
    Art: RideArt,
  },
  {
    title: 'Send packages across town',
    body: 'A verified dispatch rider picks up your package and delivers it. Follow it all the way.',
    Art: SendArt,
  },
  {
    title: 'Stays and car hire, paid safely',
    body: 'Book hotels, apartments and cars. Airgo holds your payment in escrow until your booking goes ahead.',
    Art: StayArt,
  },
];
