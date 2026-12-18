import { ofetch, type FetchOptions } from 'ofetch';
import { readTokenAsync, type ApiRequestConfig, type ApiResponse } from './api';

const getBrandyApiBase = (): string => {
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'http://localhost:3001/api';
  }
  return 'https://api.elrincondebrandy.com/api';
};

export const BRANDY_API_URL: string = getBrandyApiBase();

const fetcher = ofetch.create({
  baseURL: BRANDY_API_URL,
});

async function execute<T = any>(
  method: string,
  url: string,
  body?: any,
  config: ApiRequestConfig = {}
): Promise<ApiResponse<T>> {
  const token = await readTokenAsync();
  const headers: Record<string, string> = { ...(config.headers || {}) };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const fetchOptions: FetchOptions = {
    method,
    headers,
    query: config.query || config.params,
    timeout: config.timeout,
    signal: config.signal,
  };

  if (body !== undefined) {
    fetchOptions.body = body;
  }

  try {
    const response = await fetcher.raw<T>(url, fetchOptions as any);
    return {
      data: response._data as T,
      status: response.status,
      headers: response.headers,
    };
  } catch (err: any) {
    const status: number | undefined = err?.response?.status ?? err?.statusCode ?? err?.status;
    const data: any = err?.data ?? err?.response?._data;
    const normalized: any = err instanceof Error ? err : new Error(String(err));
    normalized.response = status !== undefined || data !== undefined ? { status, data } : undefined;
    normalized.config = { url, headers };
    throw normalized;
  }
}

const brandyApi = {
  defaults: {
    baseURL: BRANDY_API_URL,
  },
  get<T = any>(url: string, config?: ApiRequestConfig) {
    return execute<T>('GET', url, undefined, config);
  },
  delete<T = any>(url: string, config?: ApiRequestConfig) {
    return execute<T>('DELETE', url, config?.data, config);
  },
  post<T = any>(url: string, data?: any, config?: ApiRequestConfig) {
    return execute<T>('POST', url, data, config);
  },
  put<T = any>(url: string, data?: any, config?: ApiRequestConfig) {
    return execute<T>('PUT', url, data, config);
  },
  patch<T = any>(url: string, data?: any, config?: ApiRequestConfig) {
    return execute<T>('PATCH', url, data, config);
  },
};

export default brandyApi;
