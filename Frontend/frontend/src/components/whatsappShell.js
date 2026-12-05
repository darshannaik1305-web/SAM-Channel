// Reusable WhatsApp Web Split-Pane Shell (Far-left Rail + Channels Sidebar + Right Content Pane)

import { api } from '../services/api';
import { state } from '../services/state';
import { toast } from './toast';
import { escapeHtml, formatInstant, getInitials } from '../utils/formatters';

export function renderWhatsappShell(rootContainer) {
  const user = state.user || api.getUser() || { name: 'User', role: 'USER' };
  const isSuperAdmin = user.role === 'SUPER_ADMIN';
  const isChannelAdminOrSuper = user.role === 'CHANNEL_ADMIN' || user.role === 'SUPER_ADMIN';
  const isUserOrChannelAdmin = user.role === 'USER' || user.role === 'CHANNEL_ADMIN';
  const currentView = state.currentView;
  const activeChannelId = state.routeParam;
  const demoMode = api.isDemoMode();
  const online = demoMode ? true : state.backendOnline;

  const hasDetailFocus = !['dashboard', 'channels'].includes(currentView) || !!activeChannelId;
  const showSidebar = !['admin-dashboard', 'channel-requests', 'discover'].includes(currentView);

  rootContainer.innerHTML = `
    <div class="wa-app-frame ${hasDetailFocus ? 'has-active-detail' : ''}" id="wa-app-frame">
      <!-- Far-left Navigation Rail -->
      <aside class="wa-rail" aria-label="Workspace navigation">
        <div class="wa-rail-group">
          <button
            type="button"
            class="wa-rail-btn ${['dashboard', 'channels', 'channel-detail'].includes(currentView) ? 'active' : ''}"
            id="rail-channels-btn"
            title="SAM Channels"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
          </button>

          ${
            isUserOrChannelAdmin
              ? `
            <button
              type="button"
              class="wa-rail-btn ${currentView === 'discover' ? 'active' : ''}"
              id="rail-discover-btn"
              title="Discover Channels"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
              </svg>
            </button>
          `
              : ''
          }

          ${
            isChannelAdminOrSuper
              ? `
            <button
              type="button"
              class="wa-rail-btn ${currentView === 'channel-requests' ? 'active' : ''}"
              id="rail-requests-btn"
              title="Private Channel Join Requests"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <polyline points="17 11 19 13 23 9"></polyline>
              </svg>
              <span id="rail-requests-badge" style="display: none; position: absolute; top: 3px; right: 3px; min-width: 16px; height: 16px; border-radius: 9999px; background: var(--purple-600); color: #fff; font-size: 0.62rem; font-weight: 700; padding: 0 4px; align-items: center; justify-content: center;"></span>
            </button>
          `
              : ''
          }

          ${
            isSuperAdmin
              ? `
            <button
              type="button"
              class="wa-rail-btn ${currentView === 'create-channel' ? 'active' : ''}"
              id="rail-create-btn"
              title="Create Channel (Super Admin)"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
            </button>

            <button
              type="button"
              class="wa-rail-btn ${currentView === 'admin-dashboard' ? 'active' : ''}"
              id="rail-admin-dash-btn"
              title="Super Admin Dashboard (Created Channels)"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
            </button>
          `
              : ''
          }
        </div>

        <div class="wa-rail-group">
          <div
            class="wa-rail-status-dot ${online === false ? 'offline' : ''}"
            id="rail-status-dot"
            title="${demoMode ? 'Demo Mode Active' : online ? 'Backend Online (:8080)' : 'Backend Offline (:8080)'}"
          ></div>

          <button
            type="button"
            class="wa-rail-avatar"
            id="rail-profile-btn"
            title="${escapeHtml(user.name)} (${escapeHtml(user.role)}) — Profile"
          >
            ${escapeHtml(getInitials(user.name))}
          </button>

          <button type="button" class="wa-rail-btn" id="rail-logout-btn" title="Sign Out">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>
      </aside>

      ${
        showSidebar
          ? `
      <!-- Left Channels Sidebar (WhatsApp Chats List) -->
      <section class="wa-sidebar" aria-label="Channels list">
        <div class="wa-sidebar-header">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="wa-sidebar-title">SAM Channels</span>
            ${demoMode ? `<span class="wa-type-mini private" style="font-size: 0.6rem;">DEMO</span>` : ''}
          </div>
          <div style="display: flex; align-items: center; gap: 0.25rem;">
            ${
              isSuperAdmin
                ? `
              <button type="button" class="wa-icon-btn" id="sidebar-create-btn" title="New Channel">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 5v14M5 12h14"></path>
                </svg>
              </button>
            `
                : ''
            }
            <button type="button" class="wa-icon-btn" id="sidebar-refresh-btn" title="Refresh Channels">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path>
              </svg>
            </button>
          </div>
        </div>

        <div class="wa-sidebar-search">
          <div class="wa-search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="wa-sidebar-search-input" placeholder="Search or jump to channel..." />
          </div>
        </div>

        <div class="wa-filter-bar" role="group" aria-label="Channel visibility filters">
          <button type="button" class="wa-filter-chip active" data-wa-filter="ALL">All</button>
          <button type="button" class="wa-filter-chip" data-wa-filter="PUBLIC">Public</button>
          <button type="button" class="wa-filter-chip" data-wa-filter="PRIVATE">Private</button>
        </div>

        <div class="wa-chat-list" id="wa-sidebar-list">
          <div class="empty-state-box">Loading channels...</div>
        </div>
      </section>
      `
          : ''
      }

      <!-- Right Main Workspace Pane -->
      <main class="wa-main-pane" id="wa-right-pane"></main>
    </div>
  `;

  // Wire Rail & Sidebar Actions
  rootContainer.querySelector('#rail-channels-btn')?.addEventListener('click', () => state.setView('dashboard'));
  rootContainer.querySelector('#rail-discover-btn')?.addEventListener('click', () => state.setView('discover'));
  rootContainer.querySelector('#rail-create-btn')?.addEventListener('click', () => state.setView('create-channel'));
  rootContainer.querySelector('#rail-admin-dash-btn')?.addEventListener('click', () => state.setView('admin-dashboard'));
  rootContainer.querySelector('#rail-requests-btn')?.addEventListener('click', () => state.setView('channel-requests'));
  rootContainer.querySelector('#sidebar-create-btn')?.addEventListener('click', () => state.setView('create-channel'));
  rootContainer.querySelector('#rail-profile-btn')?.addEventListener('click', () => state.setView('profile'));
  rootContainer.querySelector('#rail-logout-btn')?.addEventListener('click', () => {
    state.logout();
    toast.info('Signed out safely.', 'Session Closed');
  });

  rootContainer.querySelector('#rail-status-dot')?.addEventListener('click', async () => {
    const ok = await api.checkHealth();
    state.setBackendOnline(ok);
    toast[ok ? 'success' : 'error'](
      demoMode ? 'Demo Mode is active (mock backend).' : ok ? 'Backend online on port 8080.' : 'Backend offline on port 8080.',
      'Connection Status'
    );
  });

  // Sidebar Channel Loader & Search/Filter
  let channels = [];
  let activeFilter = 'ALL';
  let query = '';
  const listEl = rootContainer.querySelector('#wa-sidebar-list');
  const searchInp = rootContainer.querySelector('#wa-sidebar-search-input');

  function renderSidebarList() {
    const filtered = channels.filter(ch => {
      const matchesType = activeFilter === 'ALL' || (ch.channelType || '').toUpperCase() === activeFilter;
      const matchesQuery =
        !query ||
        (ch.name || '').toLowerCase().includes(query) ||
        (ch.description || '').toLowerCase().includes(query) ||
        (ch.id || '').toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state-box">No matching channels found.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(ch => {
        const isActive = currentView === 'channel-detail' && activeChannelId === ch.id;
        const type = (ch.channelType || 'PUBLIC').toUpperCase();
        const isPrivate = type === 'PRIVATE';
        const timeStr = ch.updatedAt
          ? new Date(ch.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
          : '—';

        return `
          <div class="wa-chat-row ${isActive ? 'active' : ''}" data-wa-channel="${escapeHtml(ch.id)}">
            <div class="wa-chat-avatar ${isPrivate ? 'private' : ''}">
              ${escapeHtml(getInitials(ch.name))}
            </div>
            <div class="wa-chat-row-body">
              <div class="wa-chat-row-top">
                <span class="wa-chat-name">${escapeHtml(ch.name)}</span>
                <span class="wa-chat-time">${escapeHtml(timeStr)}</span>
              </div>
              <div class="wa-chat-row-bottom">
                <span class="wa-chat-preview">${escapeHtml(ch.description || 'Verified SAM channel')}</span>
                <span class="wa-type-mini ${isPrivate ? 'private' : 'public'}">${escapeHtml(type)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('.wa-chat-row').forEach(row => {
      row.addEventListener('click', () => {
        const chId = row.getAttribute('data-wa-channel');
        if (chId) {
          state.setView('channel-detail', true, chId);
        }
      });
    });
  }

  async function fetchSidebarChannels(showToast = false) {
    try {
      const res = await api.getChannels();
      channels = (res && res.data) || [];
      renderSidebarList();
      if (showToast) toast.success('Channels list refreshed.', 'Synced');
    } catch (err) {
      listEl.innerHTML = `<div class="empty-state-box" style="color: var(--color-error);">${escapeHtml(err.message)}</div>`;
    }
  }

  searchInp?.addEventListener('input', () => {
    query = searchInp.value.trim().toLowerCase();
    renderSidebarList();
  });

  rootContainer.querySelectorAll('.wa-filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      rootContainer.querySelectorAll('.wa-filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter = chip.getAttribute('data-wa-filter');
      renderSidebarList();
    });
  });

  rootContainer.querySelector('#sidebar-refresh-btn')?.addEventListener('click', () => fetchSidebarChannels(true));

  if (isChannelAdminOrSuper && demoMode) {
    api
      .getPrivateChannelRequests()
      .then(res => {
        const pending = ((res && res.data) || []).filter(r => r.status === 'PENDING').length;
        const badge = rootContainer.querySelector('#rail-requests-badge');
        if (badge && pending > 0) {
          badge.textContent = String(pending);
          badge.style.display = 'inline-flex';
        }
      })
      .catch(() => {});
  }

  if (showSidebar && listEl) {
    fetchSidebarChannels(false);
  }

  return rootContainer.querySelector('#wa-right-pane');
}
