// Private Channel Join Requests Page (Channel Admin / Assigned Admin / Super Admin)

import { api } from '../services/api';
import { state } from '../services/state';
import { toast } from '../components/toast';
import { escapeHtml, formatInstant, getInitials } from '../utils/formatters';

export function renderChannelRequestsPage(container) {
  let statusFilter = 'PENDING'; // 'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'
  let allRequests = [];

  container.innerHTML = `
    <div class="wa-chat-header">
      <div class="wa-chat-header-left">
        <button type="button" class="wa-icon-btn wa-mobile-back" id="req-back-btn" title="Back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <div class="wa-chat-avatar private" style="width: 40px; height: 40px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="8.5" cy="7" r="4"></circle>
            <polyline points="17 11 19 13 23 9"></polyline>
          </svg>
        </div>
        <div>
          <div class="wa-chat-header-title">Private Channel Requests</div>
          <div class="wa-chat-header-sub">Accept or decline user requests for your private channels</div>
        </div>
      </div>

      <div class="wa-chat-header-actions">
        <button type="button" class="chip-action-btn" id="req-refresh-btn">Refresh</button>
      </div>
    </div>

    <div class="wa-chat-canvas wa-admin-canvas">
      <div class="wa-admin-dash-stack">
        <div class="wa-panel-card" style="max-width: 100%; padding: 0.9rem 1.15rem;">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;">
            <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
              <button type="button" class="wa-filter-chip active" data-req-filter="PENDING" id="req-tab-pending">Pending (0)</button>
              <button type="button" class="wa-filter-chip" data-req-filter="APPROVED">Approved</button>
              <button type="button" class="wa-filter-chip" data-req-filter="REJECTED">Declined</button>
              <button type="button" class="wa-filter-chip" data-req-filter="ALL">All</button>
            </div>
            <span style="font-size: 0.78rem; color: var(--text-muted);" id="req-summary-label">Loading requests...</span>
          </div>
        </div>

        <div id="req-list-container" style="display: flex; flex-direction: column; gap: 0.85rem;">
          <div class="wa-panel-card" style="max-width: 100%;">
            <div class="empty-state-box">Fetching private channel join requests...</div>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#req-back-btn')?.addEventListener('click', () => state.setView('dashboard'));
  container.querySelector('#req-refresh-btn')?.addEventListener('click', () => loadRequests(true));

  container.querySelectorAll('[data-req-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-req-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      statusFilter = btn.getAttribute('data-req-filter');
      renderRequestsList();
    });
  });

  const listEl = container.querySelector('#req-list-container');
  const pendingTab = container.querySelector('#req-tab-pending');
  const summaryLabel = container.querySelector('#req-summary-label');

  function renderRequestsList() {
    const pendingCount = allRequests.filter(r => r.status === 'PENDING').length;
    pendingTab.textContent = `Pending (${pendingCount})`;
    summaryLabel.textContent = `${pendingCount} pending • ${allRequests.length} total`;

    const filtered = allRequests.filter(r => statusFilter === 'ALL' || r.status === statusFilter);

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="wa-panel-card" style="max-width: 100%;">
          <div class="empty-state-box">
            No ${statusFilter === 'ALL' ? '' : statusFilter.toLowerCase() + ' '}private channel join requests right now.
          </div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map(req => {
        const isPending = req.status === 'PENDING';
        const statusStyle =
          req.status === 'APPROVED'
            ? 'background: #dcfce7; color: #166534;'
            : req.status === 'REJECTED'
            ? 'background: #fef2f2; color: #991b1b;'
            : 'background: #fef3c7; color: #92400e;';

        return `
          <article class="wa-admin-channel-card">
            <div class="wa-admin-ch-head" style="align-items: center;">
              <div style="display: flex; align-items: center; gap: 0.85rem; min-width: 0; flex: 1;">
                <div class="wa-chat-avatar private" style="width: 46px; height: 46px;">
                  ${escapeHtml(getInitials(req.name))}
                </div>
                <div style="min-width: 0;">
                  <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                    <strong style="font-family: var(--font-display); font-size: 1.02rem; color: var(--text-primary);">
                      ${escapeHtml(req.name)}
                    </strong>
                    <span class="wa-type-mini private">${escapeHtml(req.channelName)} • PRIVATE</span>
                    <span class="wa-type-mini" style="${statusStyle}">${escapeHtml(req.status)}</span>
                  </div>
                  <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.12rem;">
                    ${escapeHtml(req.email)} • Requested ${escapeHtml(formatInstant(req.requestedAt))}
                  </div>
                  ${
                    req.note
                      ? `<p style="font-size: 0.86rem; color: var(--text-secondary); margin-top: 0.4rem; background: var(--purple-50); padding: 0.45rem 0.75rem; border-radius: 10px; border: 1px solid var(--wa-border);">"${escapeHtml(req.note)}"</p>`
                      : ''
                  }
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 0.45rem; flex-shrink: 0;">
                ${
                  isPending
                    ? `
                  <button type="button" class="btn-primary req-accept-btn" data-ch-id="${escapeHtml(req.channelId)}" data-req-id="${escapeHtml(req.id)}" style="width: auto; height: 38px; padding: 0 1.05rem; font-size: 0.82rem;">
                    ✓ Accept
                  </button>
                  <button type="button" class="wa-mini-btn danger req-reject-btn" data-ch-id="${escapeHtml(req.channelId)}" data-req-id="${escapeHtml(req.id)}" style="height: 38px; padding: 0 0.95rem; font-size: 0.8rem;">
                    Decline
                  </button>
                `
                    : `
                  <button type="button" class="chip-action-btn req-open-ch-btn" data-ch-id="${escapeHtml(req.channelId)}">
                    Open Channel →
                  </button>
                `
                }
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    listEl.querySelectorAll('.req-accept-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const chId = btn.getAttribute('data-ch-id');
        const reqId = btn.getAttribute('data-req-id');
        btn.disabled = true;
        try {
          const res = await api.acceptPrivateChannelRequest(chId, reqId);
          toast.success(res.message || 'Join request accepted!', 'User Approved');
          await loadRequests(false);
        } catch (err) {
          toast.error(err.message, 'Cannot Accept');
          btn.disabled = false;
        }
      });
    });

    listEl.querySelectorAll('.req-reject-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const chId = btn.getAttribute('data-ch-id');
        const reqId = btn.getAttribute('data-req-id');
        btn.disabled = true;
        try {
          const res = await api.rejectPrivateChannelRequest(chId, reqId);
          toast.info(res.message || 'Join request declined.', 'Request Declined');
          await loadRequests(false);
        } catch (err) {
          toast.error(err.message, 'Cannot Decline');
          btn.disabled = false;
        }
      });
    });

    listEl.querySelectorAll('.req-open-ch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chId = btn.getAttribute('data-ch-id');
        if (chId) state.setView('channel-detail', true, chId);
      });
    });
  }

  async function loadRequests(showToast = false) {
    try {
      const res = await api.getPrivateChannelRequests();
      allRequests = (res && res.data) || [];
      renderRequestsList();
      if (showToast) toast.success('Join requests refreshed.', 'Synced');
    } catch (err) {
      summaryLabel.textContent = 'Unavailable';
      listEl.innerHTML = `
        <div class="wa-panel-card" style="max-width: 100%;">
          <div class="alert-banner error" style="margin-bottom: 0;"><div>${escapeHtml(err.message)}</div></div>
        </div>
      `;
    }
  }

  loadRequests(false);
}
