/**
 * Pure Application State & Route Store
 * Supports parameterized hash routes: #landing, #login, #register, #otp,
 * #dashboard, #channels, #channel/<id>, #create-channel, #profile, #unauthorized
 */

import { authService } from './authService';

const STATIC_VIEWS = [
  'landing',
  'login',
  'register',
  'otp',
  'dashboard',
  'channels',
  'discover',
  'create-channel',
  'admin-dashboard',
  'channel-requests',
  'profile',
  'unauthorized',
];

export function parseHashRoute(hashStr = window.location.hash) {
  const cleaned = (hashStr || '').replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { view: 'landing', param: null };
  }

  const parts = cleaned.split('/').filter(Boolean);
  const base = parts[0];
  const param = parts[1] ? decodeURIComponent(parts[1]) : null;

  if (base === 'channel' && param) {
    return { view: 'channel-detail', param };
  }

  if (STATIC_VIEWS.includes(base)) {
    return { view: base, param };
  }

  return { view: 'landing', param: null };
}

export function buildHash(view, param = null) {
  if (view === 'channel-detail' && param) {
    return `#channel/${encodeURIComponent(param)}`;
  }
  return `#${view}`;
}

class StateStore {
  constructor() {
    const initial = parseHashRoute();
    this.currentView = initial.view;
    this.routeParam = initial.param;
    this.user = authService.getUser();
    this.backendOnline = null; // null: checking, true: online, false: offline

    // Draft registration state for multi-step Register -> OTP flow
    this.registerDraft = {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    };

    // OTP state
    this.otpState = {
      email: '',
      cooldownSeconds: 0,
      cooldownTimer: null,
      lastSentTimestamp: 0,
    };

    this.listeners = [];
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notify(reason = 'state') {
    this.listeners.forEach(cb => cb(this, reason));
  }

  setView(view, updateHash = true, param = null) {
    this.currentView = view || 'landing';
    this.routeParam = param || null;
    if (updateHash) {
      const targetHash = buildHash(this.currentView, this.routeParam);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.notify('view');
  }

  setBackendOnline(status) {
    if (this.backendOnline !== status) {
      this.backendOnline = status;
      this.notify('backend');
    }
  }

  setUser(userData) {
    this.user = userData;
    if (userData) {
      authService.saveUser(userData);
    }
    this.notify('user');
  }

  setRegisterDraft(draft) {
    this.registerDraft = { ...this.registerDraft, ...draft };
    if (draft.email) {
      this.otpState.email = draft.email;
    }
    this.notify('draft');
  }

  startOtpCooldown(seconds = 60) {
    if (this.otpState.cooldownTimer) {
      clearInterval(this.otpState.cooldownTimer);
    }
    this.otpState.cooldownSeconds = seconds;
    this.otpState.lastSentTimestamp = Date.now();

    this.otpState.cooldownTimer = setInterval(() => {
      if (this.otpState.cooldownSeconds > 0) {
        this.otpState.cooldownSeconds--;
        this.notify('cooldown');
      } else {
        clearInterval(this.otpState.cooldownTimer);
        this.otpState.cooldownTimer = null;
        this.notify('cooldown');
      }
    }, 1000);

    this.notify('cooldown');
  }

  setOtpEmail(email) {
    this.otpState.email = email;
    this.notify('otpEmail');
  }

  loginUser(userData) {
    this.user = userData;
    this.setView('dashboard');
  }

  logout() {
    authService.clearSession();
    this.user = null;
    this.setView('landing');
  }
}

export const state = new StateStore();
