import { z } from 'zod';

const environmentSchema = z.object({
  apiUrl: z.url(),
});

export const env = environmentSchema.parse({
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'https://api.example.com',
});
