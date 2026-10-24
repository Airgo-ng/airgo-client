import { env } from '@/config/env';

const DEFAULT_TIMEOUT_MS = 15_000;

type QueryValue = string | number | boolean | null | undefined;

export type QueryParams = Record<string, QueryValue | readonly QueryValue[]>;

export type AccessTokenProvider = () => Promise<string | null> | string | null;

export type ApiRequestOptions = Omit<RequestInit, 'body' | 'method'> & {
  /** Skip the configured bearer token for public endpoints such as sign-in. */
  auth?: boolean;
  /** Sends a raw body, for example FormData. Cannot be used with `json`. */
  body?: BodyInit | null;
  /** Serializes the supplied value as JSON and sets Content-Type automatically. */
  json?: unknown;
  query?: QueryParams;
  timeoutMs?: number;
};

type ApiErrorPayload = {
  code?: string;
  error?: string;
  message?: string;
  [key: string]: unknown;
};

let accessTokenProvider: AccessTokenProvider | undefined;

export class ApiError extends Error {
  readonly code?: string;
  readonly data?: unknown;
  readonly status: number;

  constructor(status: number, message: string, data?: unknown, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.code = code;
  }
}

export class ApiNetworkError extends Error {
  constructor(message = 'Unable to reach the server. Check your connection and try again.') {
    super(message);
    this.name = 'ApiNetworkError';
  }
}

export class ApiTimeoutError extends Error {
  constructor(public readonly timeoutMs: number) {
    super(`The request timed out after ${timeoutMs}ms.`);
    this.name = 'ApiTimeoutError';
  }
}

/**
 * Connect authentication state to the request layer without coupling it to a
 * particular store. The provider is called immediately before every request.
 */
export function setAccessTokenProvider(provider?: AccessTokenProvider) {
  accessTokenProvider = provider;
}

let sessionExpiredHandler: (() => void) | undefined;

/** Called when the server rejects the saved login (expired, or signed with an old key). */
export function setSessionExpiredHandler(handler?: () => void) {
  sessionExpiredHandler = handler;
}

const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please sign in again.';

function buildUrl(path: string, query?: QueryParams) {
  const baseUrl = env.apiUrl.endsWith('/') ? env.apiUrl : `${env.apiUrl}/`;
  const url = new URL(path.replace(/^\/+/, ''), baseUrl);

  if (!query) return url;

  Object.entries(query).forEach(([key, rawValue]) => {
    const values = Array.isArray(rawValue) ? rawValue : [rawValue];

    values.forEach((value) => {
      if (value !== null && value !== undefined) {
        url.searchParams.append(key, String(value));
      }
    });
  });

  return url;
}

async function parseResponse(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;

  const text = await response.text();
  if (!text) return undefined;

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) return text;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

/**
 * A plain-text error from the server is shown as it is. A web page (for example the server's
 * "Cannot POST …" page when a feature isn't live yet) is never shown to people.
 */
function readableText(payload: string, status: number) {
  const text = payload.trim();
  if (!text) return '';
  if (/^<|<html|<!doctype/i.test(text) || text.length > 300) {
    if (status === 404) return "This isn't available yet. Please try again later.";
    if (status >= 500) return 'Airgo is having a problem right now. Please try again shortly.';
    return '';
  }
  return text;
}

function getErrorDetails(status: number, payload: unknown) {
  if (payload && typeof payload === 'object') {
    const errorPayload = payload as ApiErrorPayload;
    const message = errorPayload.message ?? errorPayload.error;

    if (typeof message === 'string') {
      return { code: errorPayload.code, message };
    }
  }

  if (typeof payload === 'string') {
    const message = readableText(payload, status);
    if (message) return { message };
  }

  return { message: `Request failed with status ${status}.` };
}

export async function apiRequest<TResponse>(
  path: string,
  method: string,
  options: ApiRequestOptions = {},
): Promise<TResponse> {
  const {
    auth = true,
    body,
    headers: customHeaders,
    json,
    query,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    ...requestInit
  } = options;

  if (body !== undefined && json !== undefined) {
    throw new TypeError('API requests cannot include both `body` and `json`.');
  }

  const headers = new Headers(customHeaders);
  headers.set('Accept', 'application/json');

  let requestBody = body;
  if (json !== undefined) {
    headers.set('Content-Type', 'application/json');
    requestBody = JSON.stringify(json);
  }

  if (auth && accessTokenProvider && !headers.has('Authorization')) {
    const accessToken = await accessTokenProvider();
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const controller = new AbortController();
  let didTimeout = false;
  const abortRequest = () => controller.abort();
  signal?.addEventListener('abort', abortRequest, { once: true });

  const timeoutId = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(buildUrl(path, query), {
      ...requestInit,
      body: requestBody,
      headers,
      method,
      signal: controller.signal,
    });
    const payload = await parseResponse(response);

    if (!response.ok) {
      const { code, message } = getErrorDetails(response.status, payload);
      // The backend answers "Invalid Token" (400/401) when a saved login no longer verifies.
      if (headers.has('Authorization') && (response.status === 400 || response.status === 401) && message === 'Invalid Token') {
        sessionExpiredHandler?.();
        throw new ApiError(401, SESSION_EXPIRED_MESSAGE, payload, code);
      }
      // Airgo admin accounts are not allowed in the customer app: sign them out.
      if (headers.has('Authorization') && response.status === 403 && code === 'ADMIN_ACCOUNT') {
        sessionExpiredHandler?.();
      }
      throw new ApiError(response.status, message, payload, code);
    }

    return payload as TResponse;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (didTimeout) throw new ApiTimeoutError(timeoutMs);
    if (signal?.aborted) throw error;
    throw new ApiNetworkError();
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', abortRequest);
  }
}

type MethodOptions = Omit<ApiRequestOptions, 'json'>;

export const api = {
  delete: <TResponse>(path: string, options?: ApiRequestOptions) =>
    apiRequest<TResponse>(path, 'DELETE', options),
  get: <TResponse>(path: string, options?: MethodOptions) =>
    apiRequest<TResponse>(path, 'GET', options),
  patch: <TResponse, TBody = unknown>(path: string, json?: TBody, options?: MethodOptions) =>
    apiRequest<TResponse>(path, 'PATCH', { ...options, json }),
  post: <TResponse, TBody = unknown>(path: string, json?: TBody, options?: MethodOptions) =>
    apiRequest<TResponse>(path, 'POST', { ...options, json }),
  put: <TResponse, TBody = unknown>(path: string, json?: TBody, options?: MethodOptions) =>
    apiRequest<TResponse>(path, 'PUT', { ...options, json }),
};

/** Backwards-compatible helper for the client that existed before this layer. */
export function apiClient<TResponse>(path: string, init?: RequestInit) {
  return apiRequest<TResponse>(path, init?.method ?? 'GET', init);
}
