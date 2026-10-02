import { api } from '@/lib/api-client';

export const notificationsApi = {
  registerToken: (token: string, platform: 'android' | 'ios', provider: 'fcm' | 'expo') =>
    api.post<{ message: string }>('user/push-tokens', {
      app: 'client',
      platform,
      provider,
      token,
    }),
  removeToken: (token?: string) =>
    api.delete<{ message: string }>('user/push-tokens', {
      query: { app: 'client', token },
    }),
};
