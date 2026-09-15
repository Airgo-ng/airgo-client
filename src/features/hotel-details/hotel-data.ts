import { RoomOption } from '@/features/hotel-details/components/room-option-card';

export const hotelRooms: RoomOption[] = [
  {
    id: 'standard-suite',
    name: 'Standard Suite',
    description: 'King bed · Sleeps 2 · 28m²',
    price: 153_000,
    roomsLeft: 2,
    refundable: true,
    image: require('@/assets/images/ogb-standard-suite.png'),
  },
  {
    id: 'deluxe-suite',
    name: 'Deluxe Suite',
    description: 'King bed · Sleeps 2 · 38m²\n· Balcony',
    price: 306_000,
    roomsLeft: 4,
    refundable: true,
    image: require('@/assets/images/ogb-deluxe-suite.png'),
  },
];
