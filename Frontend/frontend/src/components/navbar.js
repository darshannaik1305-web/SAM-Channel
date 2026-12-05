// Clean WhatsApp-Style Top Navigation Bar for Public Views (Landing, Login, Register, OTP)

import { state } from '../services/state';
import { api } from '../services/api';
import { toast } from './toast';

export function renderNavbar(container) {
  const currentView = state.currentView;
  const demoMode = api.isDemoMode();
  const backendOnline = state.backendOnline;

  const onlineClass = demoMode
    ? 'online'
    : backendOnline === true
    ? 'online'
    : backendOnline === false
    ? 'offline'
    : '';
  const onlineText = demoMode
    ? 'Demo Mode: Active'
    : backendOnline === true
    ? 'Backend: Online'
    : backendOnline === false
    ? 'Backend: Offline (8080)'
    : 'Checking...';

  container.innerHTML = `
    <header class="wa-public-nav">
      <div class="wa-brand" id="nav-brand">
        <div class="wa-brand-icon">S</div>
        <div>
          <div class="wa-brand-name">SAM Channel</div>
          <div class="wa-brand-sub">Verified Channels &amp; Auth</div>
        </div>
      </div>

      <nav class="wa-nav-pills">
        <button class="wa-nav-pill ${currentView === 'landing' ? 'active' : ''}" data-view="landing">Home</button>
        <button class="wa-nav-pill ${currentView === 'login' ? 'active' : ''}" data-view="login">Sign In</button>
        <button class="wa-nav-pill ${currentView === 'register' ? 'active' : ''}" data-view="register">Register</button>
        <button class="wa-nav-pill ${currentView === 'otp' ? 'active' : ''}" data-view="otp">
          Verify OTP
          ${state.otpState.email ? '<span class="nav-tab-badge">Active</span>' : ''}
        </button>
      </nav>

      <button type="button" class="backend-indicator ${onlineClass}" id="backend-status-pill" title="Click to check connection status">
        <span class="pulse-dot"></span>
        <span id="backend-status-text">${onlineText}</span>
      </button>
    </header>
  `;

  container.querySelector('#nav-brand')?.addEventListener('click', () => state.setView('landing'));

  container.querySelectorAll('.wa-nav-pill').forEach(btn => {
    btn.addEventListener('click', () => state.setView(btn.getAttribute('data-view')));
  });

  container.querySelector('#backend-status-pill')?.addEventListener('click', async () => {
    const isOnline = await api.checkHealth();
    state.setBackendOnline(isOnline);
    toast[isOnline ? 'success' : 'error'](
      demoMode ? 'Demo Mode is active (mock backend).' : isOnline ? 'Backend online on port 8080.' : 'Backend offline on port 8080.',
      'Connection Status'
    );
  });
}
