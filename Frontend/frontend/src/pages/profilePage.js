// Profile & JWT Security Page inside WhatsApp Web Right Pane — GET /api/auth/me

import { api } from '../services/api';
import { state } from '../services/state';
import { toast } from '../components/toast';
import { decodeJwtPayload, escapeHtml, getInitials } from '../utils/formatters';

export function renderProfilePage(container) {
  const user = state.user || api.getUser() || { name: 'User', email: 'user@example.com', role: 'USER', id: '—' };
  const token = api.getToken() || '';
  const claims = decodeJwtPayload(token);
  const initial = getInitials(user.name);

  const expFormatted = claims && claims.exp ? new Date(claims.exp * 1000).toLocaleString() : '—';
  const iatFormatted = claims && claims.iat ? new Date(claims.iat * 1000).toLocaleString() : '—';

  container.innerHTML = `
    <div class="wa-chat-header">
      <div class="wa-chat-header-left">
        <button type="button" class="wa-icon-btn wa-mobile-back" id="wa-profile-back" title="Back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <div class="wa-chat-avatar private" style="width: 40px; height: 40px;">${escapeHtml(initial)}</div>
        <div>
          <div class="wa-chat-header-title">${escapeHtml(user.name)}</div>
          <div class="wa-chat-header-sub">Profile &amp; Session Security • GET /api/auth/me</div>
        </div>
      </div>
      <span class="wa-brutal-sticker purple">${escapeHtml(user.role || 'USER')}</span>
    </div>

    <div class="wa-chat-canvas">
      <div class="wa-panel-card">
        <div id="profile-alert" style="display: none;"></div>

        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem; padding-bottom: 1.25rem; border-bottom: 1px solid var(--wa-border);">
          <div class="wa-chat-avatar private" style="width: 64px; height: 64px; font-size: 1.6rem;">${escapeHtml(initial)}</div>
          <div>
            <h2 style="font-family: var(--font-display); font-size: 1.4rem;">${escapeHtml(user.name)}</h2>
            <div style="font-size: 0.9rem; color: var(--text-secondary);">${escapeHtml(user.email)}</div>
          </div>
        </div>

        <div class="profile-details-grid">
          <div class="detail-item-box">
            <div class="detail-item-label">Account Status</div>
            <div class="detail-item-val" style="color: #15803d;">Active &amp; Verified</div>
          </div>

          <div class="detail-item-box">
            <div class="detail-item-label">User ID (MongoDB)</div>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;">
              <div class="detail-item-val" style="font-family: var(--font-mono); font-size: 0.8rem;">${escapeHtml(user.id || 'N/A')}</div>
              <button type="button" class="chip-action-btn" id="copy-userid-btn">Copy</button>
            </div>
          </div>

          <div class="detail-item-box">
            <div class="detail-item-label">Token Issued At</div>
            <div class="detail-item-val" style="font-size: 0.82rem;">${escapeHtml(iatFormatted)}</div>
          </div>

          <div class="detail-item-box">
            <div class="detail-item-label">Token Expires At</div>
            <div class="detail-item-val" style="font-size: 0.82rem;">${escapeHtml(expFormatted)}</div>
          </div>
        </div>

        <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
          <button type="button" class="btn-secondary" id="profile-refresh-btn" style="flex: 1; min-width: 190px;">
            Refresh Profile (/api/auth/me)
          </button>
          <button type="button" class="btn-primary" id="profile-logout-btn" style="flex: 1; min-width: 150px; background: #dc2626;">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#wa-profile-back')?.addEventListener('click', () => state.setView('dashboard'));
  container.querySelector('#profile-logout-btn').addEventListener('click', () => {
    state.logout();
    toast.info('You have been logged out safely.', 'Signed Out');
  });

  container.querySelector('#copy-userid-btn')?.addEventListener('click', () => {
    if (user.id) {
      navigator.clipboard.writeText(user.id);
      toast.success('User ID copied to clipboard!', 'Copied');
    }
  });

  const refreshBtn = container.querySelector('#profile-refresh-btn');
  const alertEl = container.querySelector('#profile-alert');

  refreshBtn.addEventListener('click', async () => {
    refreshBtn.disabled = true;
    refreshBtn.textContent = 'Fetching /api/auth/me...';
    try {
      const res = await api.getCurrentUser();
      state.setUser(res.data);
      toast.success('Profile details refreshed!', 'Profile Updated');
      renderProfilePage(container);
    } catch (err) {
      alertEl.className = 'alert-banner error';
      alertEl.innerHTML = `<div>${escapeHtml(err.message)}</div>`;
      alertEl.style.display = 'flex';
      refreshBtn.disabled = false;
      refreshBtn.textContent = 'Refresh Profile (/api/auth/me)';
    }
  });
}
