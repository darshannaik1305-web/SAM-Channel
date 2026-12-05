// Super Admin Dashboard Page (SUPER_ADMIN only)
// Displays detailed overview of channels created by the Super Admin (GET /api/channels + GET /api/channels/{id}/admins)

import { api } from '../services/api';
import { state } from '../services/state';
import { toast } from '../components/toast';
import { escapeHtml, formatInstant, getInitials } from '../utils/formatters';

export function renderAdminDashboardPage(container) {
  const user = state.user || api.getUser() || { id: '', name: 'Super Admin', role: 'SUPER_ADMIN' };
  const demoMode = api.isDemoMode();

  let scope = 'MINE'; // 'MINE' | 'ALL'
  let typeFilter = 'ALL'; // 'ALL' | 'PUBLIC' | 'PRIVATE'
  let searchQuery = '';
  let enrichedChannels = [];

  container.innerHTML = `
    <div class="wa-chat-header">
      <div class="wa-chat-header-left">
        <button type="button" class="wa-icon-btn wa-mobile-back" id="adm-dash-back" title="Back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <div class="wa-chat-avatar private" style="width: 40px; height: 40px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
        </div>
        <div>
          <div class="wa-chat-header-title">Super Admin Dashboard</div>
          <div class="wa-chat-header-sub">Detailed overview of channels you created &amp; assigned admins</div>
        </div>
      </div>

      <div class="wa-chat-header-actions">
        <button type="button" class="chip-action-btn" id="adm-dash-refresh">Refresh</button>
        <button type="button" class="btn-primary" id="adm-dash-create" style="width: auto; height: 34px; padding: 0 0.9rem; font-size: 0.78rem;">
          + New Channel
        </button>
      </div>
    </div>

    <div class="wa-chat-canvas wa-admin-canvas">
      <div class="wa-admin-dash-stack">
        <!-- KPI Summary Row -->
        <div class="wa-admin-metrics-grid">
          <div class="wa-admin-metric-card highlight">
            <span class="wa-admin-metric-label">Created by You</span>
            <span class="wa-admin-metric-val" id="adm-kpi-mine">—</span>
            <span class="wa-admin-metric-sub" id="adm-kpi-total-sub">of — total channels</span>
          </div>

          <div class="wa-admin-metric-card">
            <span class="wa-admin-metric-label">Visibility Split</span>
            <span class="wa-admin-metric-val" id="adm-kpi-split">—</span>
            <span class="wa-admin-metric-sub">Public / Private</span>
          </div>

          <div class="wa-admin-metric-card">
            <span class="wa-admin-metric-label">Assigned Admins</span>
            <span class="wa-admin-metric-val" id="adm-kpi-admins">—</span>
            <span class="wa-admin-metric-sub">Across your channels</span>
          </div>

          <div class="wa-admin-metric-card">
            <span class="wa-admin-metric-label">Active Status</span>
            <span class="wa-admin-metric-val" id="adm-kpi-active">—</span>
            <span class="wa-admin-metric-sub">Currently enabled</span>
          </div>
        </div>

        <!-- Filter & Scope Toolbar -->
        <div class="wa-panel-card" style="max-width: 100%; padding: 1rem 1.2rem;">
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem;">
            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
              <button type="button" class="wa-filter-chip active" data-scope="MINE" id="scope-mine-btn">Created by Me</button>
              <button type="button" class="wa-filter-chip" data-scope="ALL" id="scope-all-btn">All Channels</button>
            </div>

            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
              <button type="button" class="wa-filter-chip active" data-type="ALL">All Types</button>
              <button type="button" class="wa-filter-chip" data-type="PUBLIC">Public</button>
              <button type="button" class="wa-filter-chip" data-type="PRIVATE">Private</button>
            </div>
          </div>

          <div class="wa-search-box" style="margin-top: 0.75rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="adm-search-input" placeholder="Search created channels by name, ID, or description..." />
          </div>
        </div>

        <!-- Detailed Channel Cards List -->
        <div id="adm-channels-container" style="display: flex; flex-direction: column; gap: 0.85rem;">
          <div class="wa-panel-card" style="max-width: 100%;">
            <div class="empty-state-box">Loading your created channels and admin details...</div>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#adm-dash-back')?.addEventListener('click', () => state.setView('dashboard'));
  container.querySelector('#adm-dash-create')?.addEventListener('click', () => state.setView('create-channel'));
  container.querySelector('#adm-dash-refresh')?.addEventListener('click', () => loadAdminDashboard(true));

  const listEl = container.querySelector('#adm-channels-container');
  const searchInput = container.querySelector('#adm-search-input');

  container.querySelectorAll('[data-scope]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-scope]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      scope = btn.getAttribute('data-scope');
      renderList();
    });
  });

  container.querySelectorAll('[data-type]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-type]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      typeFilter = btn.getAttribute('data-type');
      renderList();
    });
  });

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    renderList();
  });

  function updateKpis() {
    const mine = enrichedChannels.filter(c => c.createdBy === user.id);
    const minePublic = mine.filter(c => (c.channelType || '').toUpperCase() === 'PUBLIC').length;
    const minePrivate = mine.filter(c => (c.channelType || '').toUpperCase() === 'PRIVATE').length;
    const mineAdmins = mine.reduce((sum, c) => sum + (c.admins?.length || 0), 0);
    const mineActive = mine.filter(c => c.active !== false).length;

    container.querySelector('#adm-kpi-mine').textContent = String(mine.length);
    container.querySelector('#adm-kpi-total-sub').textContent = `of ${enrichedChannels.length} total channels`;
    container.querySelector('#adm-kpi-split').textContent = `${minePublic} / ${minePrivate}`;
    container.querySelector('#adm-kpi-admins').textContent = String(mineAdmins);
    container.querySelector('#adm-kpi-active').textContent = String(mineActive);

    container.querySelector('#scope-mine-btn').textContent = `Created by Me (${mine.length})`;
    container.querySelector('#scope-all-btn').textContent = `All Channels (${enrichedChannels.length})`;
  }

  function renderList() {
    const filtered = enrichedChannels.filter(ch => {
      const matchesScope = scope === 'ALL' || ch.createdBy === user.id;
      const matchesType = typeFilter === 'ALL' || (ch.channelType || '').toUpperCase() === typeFilter;
      const matchesSearch =
        !searchQuery ||
        (ch.name || '').toLowerCase().includes(searchQuery) ||
        (ch.description || '').toLowerCase().includes(searchQuery) ||
        (ch.id || '').toLowerCase().includes(searchQuery);
      return matchesScope && matchesType && matchesSearch;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="wa-panel-card" style="max-width: 100%;">
          <div class="empty-state-box">
            No channels match your current filter.
            ${
              scope === 'MINE' && enrichedChannels.length > 0
                ? `<div style="margin-top: 0.75rem;"><button type="button" class="chip-action-btn" id="adm-switch-all-btn">View All ${enrichedChannels.length} Channels</button></div>`
                : ''
            }
          </div>
        </div>
      `;
      listEl.querySelector('#adm-switch-all-btn')?.addEventListener('click', () => {
        container.querySelector('#scope-all-btn')?.click();
      });
      return;
    }

    listEl.innerHTML = filtered
      .map(ch => {
        const type = (ch.channelType || 'PUBLIC').toUpperCase();
        const isPrivate = type === 'PRIVATE';
        const isMine = ch.createdBy === user.id;
        const admins = ch.admins || [];
        const usersCount = ch.usersCount;

        return `
          <article class="wa-admin-channel-card">
            <div class="wa-admin-ch-head">
              <div style="display: flex; align-items: center; gap: 0.85rem; min-width: 0; flex: 1;">
                <div class="wa-chat-avatar ${isPrivate ? 'private' : ''}" style="width: 46px; height: 46px;">
                  ${escapeHtml(getInitials(ch.name))}
                </div>
                <div style="min-width: 0;">
                  <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                    <h3 style="font-family: var(--font-display); font-size: 1.08rem; font-weight: 700; color: var(--text-primary);">
                      ${escapeHtml(ch.name)}
                    </h3>
                    <span class="wa-type-mini ${isPrivate ? 'private' : 'public'}">${escapeHtml(type)}</span>
                    <span class="wa-type-mini" style="background: ${ch.active !== false ? '#ecfdf5' : '#fef2f2'}; color: ${ch.active !== false ? '#166534' : '#991b1b'};">
                      ${ch.active !== false ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                    ${isMine ? `<span class="wa-ci-role-chip">Created by You</span>` : ''}
                  </div>
                  <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem; line-height: 1.45;">
                    ${escapeHtml(ch.description || 'No description provided for this channel.')}
                  </p>
                </div>
              </div>

              <div style="display: flex; gap: 0.45rem; flex-shrink: 0;">
                <button type="button" class="chip-action-btn adm-copy-id" data-id="${escapeHtml(ch.id)}">Copy ID</button>
                <button type="button" class="btn-primary adm-open-ch" data-id="${escapeHtml(ch.id)}" style="width: auto; height: 34px; padding: 0 0.9rem; font-size: 0.8rem;">
                  Open Channel →
                </button>
              </div>
            </div>

            <div class="wa-admin-meta-grid">
              <div class="wa-admin-meta-cell">
                <div class="wa-admin-meta-label">Channel ID</div>
                <div class="wa-admin-meta-val" style="font-family: var(--font-mono); font-size: 0.74rem;">${escapeHtml(ch.id)}</div>
              </div>
              <div class="wa-admin-meta-cell">
                <div class="wa-admin-meta-label">Created By</div>
                <div class="wa-admin-meta-val" style="font-family: var(--font-mono); font-size: 0.74rem;">${escapeHtml(ch.createdBy || '—')}</div>
              </div>
              <div class="wa-admin-meta-cell">
                <div class="wa-admin-meta-label">Created At</div>
                <div class="wa-admin-meta-val">${escapeHtml(formatInstant(ch.createdAt))}</div>
              </div>
              <div class="wa-admin-meta-cell">
                <div class="wa-admin-meta-label">Last Updated</div>
                <div class="wa-admin-meta-val">${escapeHtml(formatInstant(ch.updatedAt))}</div>
              </div>
            </div>

            <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap;">
              <div class="wa-admin-chips-row">
                <span style="font-size: 0.78rem; font-weight: 700; color: var(--purple-800);">
                  Channel Admins (${admins.length}):
                </span>
                ${
                  admins.length === 0
                    ? `<span style="font-size: 0.78rem; color: var(--text-muted);">None assigned</span>`
                    : admins
                        .map(
                          a =>
                            `<span class="wa-ci-role-chip" title="${escapeHtml(a.email)}">${escapeHtml(a.name)} (${escapeHtml(a.email)})</span>`
                        )
                        .join('')
                }
              </div>
              ${
                demoMode && typeof usersCount === 'number'
                  ? `<span style="font-size: 0.76rem; font-weight: 600; color: var(--text-secondary);">${usersCount} channel user${usersCount === 1 ? '' : 's'}</span>`
                  : ''
              }
            </div>
          </article>
        `;
      })
      .join('');

    listEl.querySelectorAll('.adm-open-ch').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (id) state.setView('channel-detail', true, id);
      });
    });

    listEl.querySelectorAll('.adm-copy-id').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (id) {
          navigator.clipboard.writeText(id);
          toast.success('Channel ID copied to clipboard.', 'Copied');
        }
      });
    });
  }

  async function loadAdminDashboard(showToast = false) {
    try {
      const res = await api.getChannels();
      const channels = (res && res.data) || [];

      enrichedChannels = await Promise.all(
        channels.map(async ch => {
          let admins = [];
          let usersCount = null;
          try {
            const admRes = await api.getChannelAdmins(ch.id);
            admins = (admRes && admRes.data) || [];
          } catch {
            admins = [];
          }

          if (demoMode) {
            try {
              const usrRes = await api.getChannelUsers(ch.id);
              usersCount = ((usrRes && usrRes.data) || []).length;
            } catch {
              usersCount = null;
            }
          }

          return { ...ch, admins, usersCount };
        })
      );

      updateKpis();
      renderList();
      if (showToast) toast.success('Admin dashboard refreshed.', 'Synced');
    } catch (err) {
      listEl.innerHTML = `
        <div class="wa-panel-card" style="max-width: 100%;">
          <div class="alert-banner error" style="margin-bottom: 0;"><div>${escapeHtml(err.message)}</div></div>
        </div>
      `;
    }
  }

  loadAdminDashboard(false);
}
