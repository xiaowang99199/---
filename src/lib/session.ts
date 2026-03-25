import type { AdminUser, AppUser } from './api';

const USER_TOKEN_KEY = 'authToken';
const USER_KEY = 'currentUser';
const ADMIN_TOKEN_KEY = 'adminToken';
const ADMIN_KEY = 'adminUser';

function parseJson<T>(value: string | null): T | null {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function getStoredUser(): AppUser | null {
  return parseJson<AppUser>(localStorage.getItem(USER_KEY));
}

export function getStoredUserToken(): string | null {
  return localStorage.getItem(USER_TOKEN_KEY);
}

export function storeUserSession(token: string, user: AppUser) {
  localStorage.setItem(USER_TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem('isLoggedIn', 'true');
}

export function updateStoredUser(user: AppUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem('isLoggedIn', 'true');
}

export function clearUserSession() {
  localStorage.removeItem(USER_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem('isLoggedIn');
}

export function getStoredAdmin(): AdminUser | null {
  return parseJson<AdminUser>(localStorage.getItem(ADMIN_KEY));
}

export function getStoredAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function storeAdminSession(token: string, user: AdminUser) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  localStorage.setItem(ADMIN_KEY, JSON.stringify(user));
}

export function clearAdminSession() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
}
