'use client';

/**
 * Universal authenticated fetch helper for CareConnect
 * Ensures Authorization header is ALWAYS attached from localStorage even if cookies are dropped by browser privacy shields.
 */
export async function authFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const options: RequestInit = init ? { ...init } : {};

  // Retrieve stored JWT token
  let token: string | null = null;
  if (typeof window !== 'undefined') {
    token = localStorage.getItem('careconnect_token');
  }

  const existingHeaders = options.headers || {};
  const headers = new Headers(existingHeaders);

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Ensure same-origin credentials for cookies
  if (!options.credentials) {
    options.credentials = 'include';
  }

  options.headers = headers;

  return fetch(input, options);
}

export default authFetch;
