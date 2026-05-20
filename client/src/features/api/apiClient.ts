import { tokenStorage } from './tokenStorage';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api';

type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiFailure = {
  success: false;
  error?: {
    message?: string;
    code?: string;
  };
};

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  formData?: FormData;
};

const buildRequestUrls = (path: string): string[] => {
  const normalizedBase = apiBaseUrl.replace(/\/+$/, '');
  const primary = `${normalizedBase}${path}`;
  const hasApiSuffix = normalizedBase.endsWith('/api');
  const fallbackBase = hasApiSuffix ? normalizedBase.slice(0, -4) : `${normalizedBase}/api`;
  const fallback = `${fallbackBase}${path}`;
  return fallback === primary ? [primary] : [primary, fallback];
};

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
};

export const normalizeError = (error: unknown, fallback: string) => getErrorMessage(error, fallback);

const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const headers = new Headers();
  const token = tokenStorage.getToken();

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (options.body !== undefined && !options.formData) {
    headers.set('Content-Type', 'application/json');
  }

  const urls = buildRequestUrls(path);

  for (let index = 0; index < urls.length; index += 1) {
    const response = await fetch(urls[index], {
      method: options.method ?? 'GET',
      headers,
      body: options.formData ?? (options.body !== undefined ? JSON.stringify(options.body) : undefined),
    });

    const payload = (await response.json().catch(() => null)) as ApiSuccess<T> | ApiFailure | null;
    const canRetryWithFallback =
      index === 0 &&
      urls.length > 1 &&
      response.status === 404 &&
      payload?.success === false &&
      payload.error?.code === 'NOT_FOUND';

    if (canRetryWithFallback) {
      continue;
    }

    if (!response.ok || !payload?.success) {
      const message = payload?.success === false ? payload.error?.message : undefined;
      const code = payload?.success === false ? payload.error?.code : undefined;
      throw new ApiError(message ?? 'Something went wrong', response.status, code);
    }

    return payload.data;
  }

  throw new ApiError('Something went wrong', 500);
};

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
  postForm: <T>(path: string, formData: FormData) => request<T>(path, { method: 'POST', formData }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
