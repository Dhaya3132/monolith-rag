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

function getApiUrl(path: string): string {
  const endpoint = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${endpoint}`;
}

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

function parseResponseBody(
  responseText: string,
  contentType: string,
  responseOk: boolean,
  status: number,
): unknown {
  let responseBody: unknown = responseText || undefined;

  if (responseText && contentType.includes('application/json')) {
    try {
      responseBody = JSON.parse(responseText) as unknown;
    } catch {
      if (responseOk) {
        throw new ApiError('The server returned invalid JSON.', status);
      }
    }
  }

  return responseBody;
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

  const response = await fetch(getApiUrl(path), {
    ...requestOptions,
    headers,
    body: requestBody,
  });

  const responseText = await response.text();
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  const responseBody = parseResponseBody(
    responseText,
    contentType,
    response.ok,
    response.status,
  );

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

export function apiUpload<T>(
  path: string,
  formData: FormData,
  onProgress: (percentage: number) => void,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', getApiUrl(path));

    const token = getToken();
    if (token) {
      request.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    request.addEventListener('load', () => {
      const contentType =
        request.getResponseHeader('content-type')?.toLowerCase() ?? '';
      const responseOk = request.status >= 200 && request.status < 300;
      let responseBody: unknown;

      try {
        responseBody = parseResponseBody(
          request.responseText,
          contentType,
          responseOk,
          request.status,
        );
      } catch (error) {
        reject(error);
        return;
      }

      if (!responseOk) {
        if (request.status === 401) {
          clearToken();
        }

        reject(
          new ApiError(
            getErrorMessage(responseBody, request.statusText, request.status),
            request.status,
            responseBody,
          ),
        );
        return;
      }

      onProgress(100);
      resolve(responseBody as T);
    });

    request.addEventListener('error', () => {
      reject(new Error('Network error while uploading the document.'));
    });

    request.addEventListener('abort', () => {
      reject(new Error('The document upload was cancelled.'));
    });

    request.send(formData);
  });
}
