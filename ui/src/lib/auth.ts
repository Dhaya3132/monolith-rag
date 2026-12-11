import type { User } from '../types/rag';
import { apiFetch } from './api';

export { clearToken, getToken, setToken } from './token-storage';

export async function fetchCurrentUser(): Promise<User> {
  const response = await apiFetch<{ user: User }>('/auth/me');
  return response.user;
}
