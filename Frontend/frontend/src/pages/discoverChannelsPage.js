// Discover Channels Page (USER & CHANNEL_ADMIN) — Browse Public & Private Channels + Request Access

import { api } from '../services/api';
import { state } from '../services/state';
import { toast } from '../components/toast';
import { escapeHtml, formatInstant, getInitials } from '../utils/formatters';

export function renderDiscoverChannelsPage(container) {
  let typeFilter = 'ALL'; // 'ALL' | 'PUBLIC' | 'PRIVATE' | 'NOT_JOINED'
  let searchQuery = '';
  let enrichedChannels = [];

  container.innerHTML = `
    <div class="wa-chat-header">
      <div class="wa-chat-header-left">
        <button type="button" class="wa-icon-btn wa-mobile-back" id="disc-back-btn" title="Back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <div class="wa-chat-avatar private" style="width: 40px; height: 40px;">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
          </svg>
        </div>
        <div>
          <div class="wa-chat-header-title">Discover Channels</div>
          <div class="wa-chat-header-sub">Explore public &amp; private channels across SAM Channel</div>
        </div>
      </div>

      <div class="wa-chat-header-actions">
        <button type="button" class="chip-action-btn" id="disc-refresh-btn">Refresh</button>
      </div>
    </div>

    <div class="wa-chat-canvas wa-admin-canvas">
      <div class="wa-admin-dash-stack">
        <!-- Search & Filter Toolbar -->
        <div class="wa-panel-card" style="max-width: 100%; padding: 1rem 1.2rem;">
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem;">
            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
              <button type="button" class="wa-filter-chip active" data-disc-filter="ALL">All Channels</button>
              <button type="button" class="wa-filter-chip" data-disc-filter="PUBLIC">Public</button>
              <button type="button" class="wa-filter-chip" data-disc-filter="PRIVATE">Private</button>
              <button type="button" class="wa-filter-chip" data-disc-filter="NOT_JOINED">Available to Request</button>
            </div>

            <span id="disc-count-label" style="font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">
              Loading channels...
            </span>
          </div>

          <div class="wa-search-box" style="margin-top: 0.75rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="disc-search-input" placeholder="Search channels by name, topic, or description..." />
          </div>
        </div>

        <!-- Discover Grid -->
        <div id="disc-grid-container">
          <div class="wa-panel-card" style="max-width: 100%;">
            <div class="empty-state-box">Discovering channels...</div>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#disc-back-btn')?.addEventListener('click', () => state.setView('dashboard'));
  container.querySelector('#disc-refresh-btn')?.addEventListener('click', () => loadDiscover(true));

  const gridEl = container.querySelector('#disc-grid-container');
  const countLabel = container.querySelector('#disc-count-label');
  const searchInput = container.querySelector('#disc-search-input');

  container.querySelectorAll('[data-disc-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-disc-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      typeFilter = btn.getAttribute('data-disc-filter');
      renderGrid();
    });
  });

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    renderGrid();
  });

  function renderGrid() {
    const filtered = enrichedChannels.filter(ch => {
      const type = (ch.channelType || 'PUBLIC').toUpperCase();
      const st = ch.status || {};
      const matchesFilter =
        typeFilter === 'ALL' ||
        (typeFilter === 'PUBLIC' && type === 'PUBLIC') ||
        (typeFilter === 'PRIVATE' && type === 'PRIVATE') ||
        (typeFilter === 'NOT_JOINED' && type === 'PRIVATE' && !st.isAdmin && !st.isMember);

      const matchesSearch =
        !searchQuery ||
        (ch.name || '').toLowerCase().includes(searchQuery) ||
        (ch.description || '').toLowerCase().includes(searchQuery) ||
        (ch.id || '').toLowerCase().includes(searchQuery);

      return matchesFilter && matchesSearch;
    });

    countLabel.textContent = `Showing ${filtered.length} of ${enrichedChannels.length} channels`;

    if (filtered.length === 0) {
      gridEl.innerHTML = `
        <div class="wa-panel-card" style="max-width: 100%;">
          <div class="empty-state-box">No channels match your current search or filter.</div>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = `
      <div class="wa-discover-grid">
        ${filtered
          .map(ch => {
            const type = (ch.channelType || 'PUBLIC').toUpperCase();
            const isPrivate = type === 'PRIVATE';
            const st = ch.status || {};

            let statusTag = '';
            let primaryAction = '';

            if (!isPrivate) {
              statusTag = `<span class="wa-type-mini" style="background: #f3effa; color: var(--purple-700);">Open Access</span>`;
              primaryAction = `<button type="button" class="btn-primary disc-open-btn" data-id="${escapeHtml(ch.id)}" style="width: auto; height: 34px; padding: 0 0.95rem; font-size: 0.78rem;">Open Channel →</button>`;
            } else if (st.isAdmin) {
              statusTag = `<span class="wa-type-mini private">Channel Admin</span>`;
              primaryAction = `<button type="button" class="btn-primary disc-open-btn" data-id="${escapeHtml(ch.id)}" style="width: auto; height: 34px; padding: 0 0.95rem; font-size: 0.78rem;">Open Channel →</button>`;
            } else if (st.isMember) {
              statusTag = `<span class="wa-type-mini public">Joined ✓</span>`;
              primaryAction = `<button type="button" class="btn-primary disc-open-btn" data-id="${escapeHtml(ch.id)}" style="width: auto; height: 34px; padding: 0 0.95rem; font-size: 0.78rem;">Open Channel →</button>`;
            } else if (st.hasPendingRequest) {
              statusTag = `<span class="wa-type-mini" style="background: #fef3c7; color: #92400e;">Pending Approval</span>`;
              primaryAction = `<button type="button" class="chip-action-btn disc-open-btn" data-id="${escapeHtml(ch.id)}">View →</button>`;
            } else {
              statusTag = `<span class="wa-type-mini" style="background: var(--purple-50); color: var(--purple-800);">Invite / Request</span>`;
              primaryAction = `
                <button type="button" class="btn-primary disc-req-btn" data-id="${escapeHtml(ch.id)}" style="width: auto; height: 34px; padding: 0 0.95rem; font-size: 0.78rem;">
                  Request to Join
                </button>
                <button type="button" class="chip-action-btn disc-open-btn" data-id="${escapeHtml(ch.id)}">View</button>
              `;
            }

            return `
              <article class="wa-discover-card">
                <div style="display: flex; align-items: flex-start; gap: 0.85rem;">
                  <div class="wa-chat-avatar ${isPrivate ? 'private' : ''}" style="width: 46px; height: 46px;">
                    ${escapeHtml(getInitials(ch.name))}
                  </div>
                  <div style="min-width: 0; flex: 1;">
                    <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
                      <h3 style="font-family: var(--font-display); font-size: 1.02rem; font-weight: 700; color: var(--text-primary);">
                        ${escapeHtml(ch.name)}
                      </h3>
                      <span class="wa-type-mini ${isPrivate ? 'private' : 'public'}">${escapeHtml(type)}</span>
                    </div>
                    <div style="font-size: 0.74rem; color: var(--text-muted); margin-top: 0.15rem;">
                      Created ${escapeHtml(formatInstant(ch.createdAt))}
                    </div>
                  </div>
                </div>

                <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; flex: 1;">
                  ${escapeHtml(ch.description || 'No description provided for this channel.')}
                </p>

                <div class="wa-discover-card-foot">
                  ${statusTag}
                  <div style="display: flex; align-items: center; gap: 0.4rem;">
                    ${primaryAction}
                  </div>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    gridEl.querySelectorAll('.disc-open-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (id) state.setView('channel-detail', true, id);
      });
    });

    gridEl.querySelectorAll('.disc-req-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        btn.disabled = true;
        btn.textContent = 'Sending...';
        try {
          const res = await api.requestJoinPrivateChannel(id);
          toast.success(res.message || 'Join request submitted!', 'Request Sent');
          await loadDiscover(false);
        } catch (err) {
          toast.error(err.message, 'Request Error');
          btn.disabled = false;
          btn.textContent = 'Request to Join';
        }
      });
    });
  }

  async function loadDiscover(showToast = false) {
    try {
      const res = await api.getChannels();
      const channels = (res && res.data) || [];

      enrichedChannels = await Promise.all(
        channels.map(async ch => {
          let status = { isAdmin: false, isMember: false, hasPendingRequest: false };
          if ((ch.channelType || '').toUpperCase() === 'PRIVATE') {
            try {
              const stRes = await api.getMyMembershipStatus(ch.id);
              if (stRes?.data) status = stRes.data;
            } catch {
              // ignore
            }
          }
          return { ...ch, status };
        })
      );

      renderGrid();
      if (showToast) toast.success('Channel directory refreshed.', 'Updated');
    } catch (err) {
      countLabel.textContent = 'Unavailable';
      gridEl.innerHTML = `
        <div class="wa-panel-card" style="max-width: 100%;">
          <div class="alert-banner error" style="margin-bottom: 0;"><div>${escapeHtml(err.message)}</div></div>
        </div>
      `;
    }
  }

  loadDiscover(false);
}
