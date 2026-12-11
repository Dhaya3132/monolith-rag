import { clearToken, getToken } from './token-storage';

type JsonPayload = Record<string, unknown> | readonly unknown[];

export interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  auth?: boolean;
  body?: BodyInit | JsonPayload | null;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
).replace(/\/+$/, '');

function isJsonPayload(body: BodyInit | JsonPayload): body is JsonPayload {
  if (typeof body !== 'object' || body === null) {
    return false;
  }

  if (Array.isArray(body)) {
    return true;
  }

  const prototype = Object.getPrototypeOf(body);
  return prototype === Object.prototype || prototype === null;
}

function getErrorMessage(
  body: unknown,
  statusText: string,
  status: number,
): string {
  if (typeof body === 'object' && body !== null && 'error' in body) {
    const error = body.error;
    if (typeof error === 'string' && error.trim()) {
      return error;
    }
  }

  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  return statusText || `Request failed with status ${status}`;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { auth = true, body, headers: initialHeaders, ...requestOptions } = options;
  const headers = new Headers(initialHeaders);

  if (auth) {
    const token = getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  let requestBody: BodyInit | null | undefined;

  if (body === undefined || body === null) {
    requestBody = body;
  } else if (typeof FormData !== 'undefined' && body instanceof FormData) {
    headers.delete('Content-Type');
    requestBody = body;
  } else if (isJsonPayload(body)) {
    requestBody = JSON.stringify(body);
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
  } else {
    requestBody = body;
  }

  const endpoint = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...requestOptions,
    headers,
    body: requestBody,
  });

  const responseText = await response.text();
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  let responseBody: unknown = responseText || undefined;

  if (responseText && contentType.includes('application/json')) {
    try {
      responseBody = JSON.parse(responseText) as unknown;
    } catch {
      if (response.ok) {
        throw new ApiError('The server returned invalid JSON.', response.status);
      }
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearToken();
    }

    throw new ApiError(
      getErrorMessage(responseBody, response.statusText, response.status),
      response.status,
      responseBody,
    );
  }

  if (response.status === 204 || !responseText) {
    return undefined as T;
  }

  return responseBody as T;
}
