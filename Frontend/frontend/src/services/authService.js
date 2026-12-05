/**
 * Authentication Domain Service (/api/auth/*)
 * Routes to mockBackend when VITE_DEMO_MODE=true, or live Spring Boot backend otherwise.
 */

import {
  clearStoredToken,
  getStoredToken,
  isDemoMode,
  httpRequest,
  setStoredToken,
} from './httpClient';
import { mockBackend } from './mockData';

const USER_KEY = 'sam_user';

export const authService = {
  async sendOtp(email) {
    if (isDemoMode()) {
      return mockBackend.sendOtp(email);
    }
    return httpRequest('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email: String(email || '').trim().toLowerCase() }),
    });
  },

  async register({ name, email, otp, password, confirmPassword }) {
    if (isDemoMode()) {
      return mockBackend.register({ name, email, otp, password, confirmPassword });
    }
    return httpRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: String(name || '').trim(),
        email: String(email || '').trim().toLowerCase(),
        otp: String(otp || '').trim(),
        password,
        confirmPassword,
      }),
    });
  },

  async login(emailOrCredentials, maybePassword) {
    const email =
      typeof emailOrCredentials === 'object' && emailOrCredentials !== null
        ? emailOrCredentials.email
        : emailOrCredentials;
    const password =
      typeof emailOrCredentials === 'object' && emailOrCredentials !== null
        ? emailOrCredentials.password
        : maybePassword;

    const response = isDemoMode()
      ? await mockBackend.login(email, password)
      : await httpRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: String(email || '').trim().toLowerCase(),
            password,
          }),
        });

    if (response && response.data && response.data.accessToken) {
      this.saveSession(response.data);
    }

    return response;
  },

  async getCurrentUser() {
    const response = isDemoMode()
      ? await mockBackend.getCurrentUser(getStoredToken())
      : await httpRequest('/auth/me', { method: 'GET' });

    if (response && response.data) {
      this.saveUser(response.data);
    }
    return response;
  },

  saveSession(authData) {
    if (authData?.accessToken) {
      setStoredToken(authData.accessToken);
    }
    if (authData?.user) {
      this.saveUser(authData.user);
    }
  },

  saveUser(user) {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  },

  clearSession() {
    clearStoredToken();
    localStorage.removeItem(USER_KEY);
  },

  getToken() {
    return getStoredToken();
  },

  getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    return !!this.getToken();
  },
};
