// 403 Access Denied Page inside WhatsApp Web Right Pane

import { state } from '../services/state';
import { api } from '../services/api';
import { escapeHtml } from '../utils/formatters';

export function renderAccessDeniedPage(container) {
  const user = state.user || api.getUser();

  container.innerHTML = `
    <div class="wa-welcome-pane">
      <div class="wa-welcome-circle" style="background: var(--color-error-bg); color: var(--color-error); border-color: var(--color-error); box-shadow: none;">
        <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
        </svg>
      </div>
      <h1 class="wa-welcome-title">403 — Access Restricted</h1>
      <p class="wa-welcome-desc">
        This route requires <code>SUPER_ADMIN</code> privileges.
        ${user ? `You are signed in as <code>${escapeHtml(user.role)}</code>.` : ''}
      </p>
      <button type="button" class="btn-primary" id="denied-dashboard-btn" style="width: auto; padding: 0 1.5rem;">
        Back to Workspace
      </button>
    </div>
  `;

  container.querySelector('#denied-dashboard-btn').addEventListener('click', () => state.setView('dashboard'));
}
