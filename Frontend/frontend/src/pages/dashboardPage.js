// Dashboard Welcome Pane inside WhatsApp Web Split-Pane Shell

import { api } from '../services/api';
import { state } from '../services/state';
import { toast } from '../components/toast';
import { escapeHtml, getInitials } from '../utils/formatters';

export function renderDashboardPage(container) {
  const user = state.user || api.getUser() || { name: 'User', role: 'USER' };
  const isSuperAdmin = user.role === 'SUPER_ADMIN';
  const isChannelAdminOrSuper = user.role === 'CHANNEL_ADMIN' || isSuperAdmin;
  const isStandardUser = user.role === 'USER';
  const isUserOrChannelAdmin = isStandardUser || user.role === 'CHANNEL_ADMIN';

  container.innerHTML = `
    <div class="wa-welcome-pane" style="${isStandardUser ? 'justify-content: flex-start; overflow-y: auto; padding-top: 2rem;' : ''}">
      <div class="wa-welcome-circle">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </div>

      <span class="wa-brutal-sticker purple" style="margin-bottom: 0.9rem;">
        SIGNED IN AS ${escapeHtml(user.name)} (${escapeHtml(user.role)})
      </span>

      <h1 class="wa-welcome-title">SAM Channel Web</h1>
      <p class="wa-welcome-desc">
        Select any channel from the left sidebar to inspect its verified metadata, visibility type, and access controls.
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 0.65rem; justify-content: center; margin-bottom: 1.5rem;" id="wa-dash-stats">
        <span class="wa-feature-pill" style="cursor: default;">Total Channels: <strong id="dash-cnt-total">—</strong></span>
        <span class="wa-feature-pill" style="cursor: default;">Public: <strong id="dash-cnt-public">—</strong></span>
        <span class="wa-feature-pill" style="cursor: default;">Private: <strong id="dash-cnt-private">—</strong></span>
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center;">
        ${
          isSuperAdmin
            ? `
          <button type="button" class="btn-primary wa-brutal-cta" id="wa-welcome-create" style="width: auto; padding: 0 1.4rem;">
            + Create New Channel
          </button>
          <button type="button" class="btn-secondary" id="wa-welcome-admin-dash" style="width: auto; padding: 0 1.25rem;">
            Admin Dashboard
          </button>
        `
            : ''
        }
        ${
          isUserOrChannelAdmin
            ? `
          <button type="button" class="btn-primary wa-brutal-cta" id="wa-welcome-discover" style="width: auto; padding: 0 1.35rem;">
            Discover Channels
          </button>
        `
            : ''
        }
        ${
          isChannelAdminOrSuper
            ? `
          <button type="button" class="btn-secondary" id="wa-welcome-requests" style="width: auto; padding: 0 1.25rem;">
            Private Channel Requests <span id="dash-req-badge"></span>
          </button>
        `
            : ''
        }
        <button type="button" class="btn-secondary" id="wa-welcome-profile" style="width: auto; padding: 0 1.25rem;">
          Profile &amp; JWT Token
        </button>
      </div>

      ${
        isStandardUser
          ? `
        <div class="wa-panel-card" style="max-width: 680px; margin-top: 2rem; text-align: left;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.9rem; gap: 0.5rem; flex-wrap: wrap;">
            <div>
              <h2 style="font-family: var(--font-display); font-size: 1.12rem; color: var(--text-primary);">
                Private Channels — Request Access
              </h2>
              <p style="font-size: 0.8rem; color: var(--text-muted);">
                Send a join request to a Channel Admin for restricted private channels.
              </p>
            </div>
            <span class="wa-type-mini private">PRIVATE</span>
          </div>

          <div id="user-private-channels-list" style="display: flex; flex-direction: column; gap: 0.65rem;">
            <div class="empty-state-box">Loading private channels...</div>
          </div>
        </div>
      `
          : ''
      }
    </div>
  `;

  container.querySelector('#wa-welcome-create')?.addEventListener('click', () => state.setView('create-channel'));
  container.querySelector('#wa-welcome-discover')?.addEventListener('click', () => state.setView('discover'));
  container.querySelector('#wa-welcome-admin-dash')?.addEventListener('click', () => state.setView('admin-dashboard'));
  container.querySelector('#wa-welcome-requests')?.addEventListener('click', () => state.setView('channel-requests'));
  container.querySelector('#wa-welcome-profile')?.addEventListener('click', () => state.setView('profile'));

  if (isChannelAdminOrSuper && api.isDemoMode()) {
    api
      .getPrivateChannelRequests()
      .then(res => {
        const pending = ((res && res.data) || []).filter(r => r.status === 'PENDING').length;
        const badge = container.querySelector('#dash-req-badge');
        if (badge && pending > 0) badge.textContent = `(${pending})`;
      })
      .catch(() => {});
  }

  async function loadUserPrivateChannels(channels) {
    const privListEl = container.querySelector('#user-private-channels-list');
    if (!privListEl) return;

    const privateChannels = channels.filter(c => (c.channelType || '').toUpperCase() === 'PRIVATE');
    if (privateChannels.length === 0) {
      privListEl.innerHTML = `<div class="empty-state-box">No private channels found.</div>`;
      return;
    }

    const enriched = await Promise.all(
      privateChannels.map(async ch => {
        let status = { isAdmin: false, isMember: false, hasPendingRequest: false };
        try {
          const res = await api.getMyMembershipStatus(ch.id);
          if (res?.data) status = res.data;
        } catch {
          // ignore
        }
        return { ...ch, status };
      })
    );

    privListEl.innerHTML = enriched
      .map(ch => {
        const st = ch.status;
        let actionMarkup = '';
        if (st.isAdmin) {
          actionMarkup = `<span class="wa-type-mini private">Channel Admin</span>`;
        } else if (st.isMember) {
          actionMarkup = `<span class="wa-type-mini public">Joined ✓</span>`;
        } else if (st.hasPendingRequest) {
          actionMarkup = `<span class="wa-type-mini" style="background: #fef3c7; color: #92400e;">Pending Approval</span>`;
        } else {
          actionMarkup = `<button type="button" class="btn-primary user-req-join-btn" data-ch-id="${escapeHtml(ch.id)}" style="width: auto; height: 34px; padding: 0 0.95rem; font-size: 0.78rem;">Request to Join</button>`;
        }

        return `
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.85rem; padding: 0.75rem 0.9rem; background: var(--purple-25); border: 1px solid var(--wa-border); border-radius: 12px; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 0.75rem; min-width: 0; flex: 1;">
              <div class="wa-chat-avatar private" style="width: 40px; height: 40px; font-size: 0.88rem;">
                ${escapeHtml(getInitials(ch.name))}
              </div>
              <div style="min-width: 0;">
                <div style="font-weight: 700; font-size: 0.92rem; color: var(--text-primary);">${escapeHtml(ch.name)}</div>
                <div style="font-size: 0.78rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${escapeHtml(ch.description || 'Restricted private channel')}
                </div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 0.45rem; flex-shrink: 0;">
              ${actionMarkup}
              <button type="button" class="chip-action-btn user-open-ch-btn" data-ch-id="${escapeHtml(ch.id)}">Open →</button>
            </div>
          </div>
        `;
      })
      .join('');

    privListEl.querySelectorAll('.user-req-join-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const chId = btn.getAttribute('data-ch-id');
        btn.disabled = true;
        btn.textContent = 'Sending...';
        try {
          const res = await api.requestJoinPrivateChannel(chId);
          toast.success(res.message || 'Join request sent!', 'Request Submitted');
          loadUserPrivateChannels(channels);
        } catch (err) {
          toast.error(err.message, 'Request Error');
          btn.disabled = false;
          btn.textContent = 'Request to Join';
        }
      });
    });

    privListEl.querySelectorAll('.user-open-ch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chId = btn.getAttribute('data-ch-id');
        if (chId) state.setView('channel-detail', true, chId);
      });
    });
  }

  api
    .getChannels()
    .then(res => {
      const channels = (res && res.data) || [];
      const totalEl = container.querySelector('#dash-cnt-total');
      const pubEl = container.querySelector('#dash-cnt-public');
      const privEl = container.querySelector('#dash-cnt-private');
      if (totalEl) totalEl.textContent = String(channels.length);
      if (pubEl) pubEl.textContent = String(channels.filter(c => c.channelType === 'PUBLIC').length);
      if (privEl) privEl.textContent = String(channels.filter(c => c.channelType === 'PRIVATE').length);
      if (isStandardUser) {
        loadUserPrivateChannels(channels);
      }
    })
    .catch(() => {});
}
