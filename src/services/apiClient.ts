import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_URL } from '@/src/constants/env';
import type { ApiSuccessResponse } from '@/src/types/api';

export const TOKEN_KEY = 'api_access_token';
export const SESSION_KEY = 'api_session_user';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setAuthToken(token: string | null): Promise<void> {
  if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
  else await AsyncStorage.removeItem(TOKEN_KEY);
}

/**
 * Simple fetch wrapper — no AbortController timeouts.
 * (RN/Expo often surfaces aborts as "Fetch request has been canceled".)
 */
export async function apiRequest<T>(
  path: string,
  init?: RequestInit & { auth?: boolean },
): Promise<ApiSuccessResponse<T>> {
  const { auth = true, headers: initHeaders, ...fetchInit } = init ?? {};

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(initHeaders as Record<string, string> | undefined),
  };

  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...fetchInit,
      headers,
    });
  } catch (error) {
    const raw = error instanceof Error ? error.message : String(error);
    // Normalize noisy RN cancel/network wording for the UI.
    if (/cancel|aborted|abort/i.test(raw)) {
      throw new ApiError(
        'Connection interrupted. Please try again.',
        0,
      );
    }
    throw new ApiError(
      raw || 'Network request failed. Check API URL and backend.',
      0,
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const message =
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof (body as { message: unknown }).message === 'string'
        ? (body as { message: string }).message
        : `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return body as ApiSuccessResponse<T>;
}
