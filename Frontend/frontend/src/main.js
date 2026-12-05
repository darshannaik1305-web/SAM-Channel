// Application Entry Point — Orchestrates Shell, State Subscriptions, Health Sync, and Session Bootstrap

import './style.css';
import { api } from './services/api';
import { parseHashRoute, state } from './services/state';
import { renderNavbar } from './components/navbar';
import { renderAppRoute } from './router';

const app = document.getElementById('app');

function updateUI() {
  renderAppRoute(app);
}

// Selective state listener so timers / input edits never wipe form controls
state.subscribe((s, reason) => {
  if (reason === 'cooldown') {
    const resendBtn = document.getElementById('otp-resend-btn');
    if (resendBtn) {
      const cd = s.otpState.cooldownSeconds;
      resendBtn.disabled = cd > 0;
      resendBtn.textContent = cd > 0 ? `Resend code in ${cd}s` : 'Resend Code';
    }
    return;
  }

  if (reason === 'otpEmail' || reason === 'draft' || reason === 'user') {
    const navRoot = document.getElementById('navbar-root');
    if (navRoot) renderNavbar(navRoot);
    return;
  }

  if (reason === 'backend') {
    const navRoot = document.getElementById('navbar-root');
    if (navRoot) renderNavbar(navRoot);
    const dot = document.getElementById('rail-status-dot');
    if (dot) {
      dot.className = `wa-rail-status-dot ${s.backendOnline === false && !api.isDemoMode() ? 'offline' : ''}`;
    }
    return;
  }

  updateUI();
});

// Parameterized hash navigation listener
window.addEventListener('hashchange', () => {
  const parsed = parseHashRoute();
  if (parsed.view !== state.currentView || parsed.param !== state.routeParam) {
    state.setView(parsed.view, false, parsed.param);
  }
});

// Initial render
updateUI();

// Check backend connectivity on startup
api.checkHealth().then(isOnline => {
  state.setBackendOnline(isOnline);
});

// Verify existing JWT session quietly on startup
if (api.isAuthenticated()) {
  api
    .getCurrentUser()
    .then(res => {
      if (res && res.data) {
        state.setUser(res.data);
        updateUI();
      }
    })
    .catch(err => {
      if (err && (err.status === 401 || err.status === 403)) {
        api.clearSession();
        state.user = null;
        updateUI();
      }
    });
}
