import { env } from '@/config/env';

/**
 * Photos are normally full https links. When the server could not reach its file storage it keeps
 * the file itself and returns a path such as /uploads/x.jpg, which needs the server's address.
 */
export function mediaUrl(url?: string | null) {
  if (!url) return '';
  if (/^(https?:|data:|file:|content:)/i.test(url)) return url;
  try {
    return new URL(url.replace(/^\/+/, ''), `${new URL(env.apiUrl).origin}/`).toString();
  } catch {
    return url;
  }
}
