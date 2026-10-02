import { api } from '@/lib/api-client';

export const notificationsApi = {
  registerToken: (token: string, platform: 'android' | 'ios') =>
    api.post<{ message: string }>('user/push-tokens', {
      app: 'client',
      platform,
      provider: 'expo',
      token,
    }),
  removeToken: (token?: string) =>
    api.delete<{ message: string }>('user/push-tokens', {
      query: { app: 'client', token },
    }),
};
