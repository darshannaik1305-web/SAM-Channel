// Channel Detail View — Styled Like an Open WhatsApp Chat Thread (GET /api/channels/{id})
// Includes SUPER_ADMIN-only top-right Information button + sliding right management drawer

import { api } from '../services/api';
import { state } from '../services/state';
import { validateOptionalAdminProfile } from '../services/validation';
import { toast } from '../components/toast';
import { escapeHtml, formatInstant, getInitials } from '../utils/formatters';

export function renderChannelDetailPage(container, channelId) {
  const user = state.user || api.getUser();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const demoMode = api.isDemoMode();

  container.innerHTML = `
    <div class="wa-split-thread-wrap">
      <!-- Left: Main Channel Thread -->
      <div class="wa-thread-col">
        <div class="wa-chat-header">
          <div class="wa-chat-header-left">
            <button type="button" class="wa-icon-btn wa-mobile-back" id="wa-detail-back" title="Back to channels">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
            </button>
            <div class="wa-chat-avatar" id="wa-hdr-avatar" style="width: 40px; height: 40px; font-size: 0.9rem;">CH</div>
            <div style="min-width: 0;">
              <div class="wa-chat-header-title" id="wa-hdr-title">Loading channel...</div>
              <div class="wa-chat-header-sub" id="wa-hdr-sub">GET /api/channels/${escapeHtml(channelId || '')}</div>
            </div>
          </div>

          <div class="wa-chat-header-actions" id="wa-hdr-actions">
            <button type="button" class="wa-icon-btn" id="wa-hdr-copy-btn" title="Copy Channel ID">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
            ${
              isSuperAdmin
                ? `
              <button type="button" class="wa-icon-btn" id="wa-hdr-info-btn" title="Channel Info &amp; Management">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
              </button>
            `
                : ''
            }
          </div>
        </div>

        <div class="wa-chat-canvas" id="wa-detail-canvas">
          <span class="wa-date-chip">Today</span>
          <div class="empty-state-box">Fetching channel details from backend...</div>
        </div>

        <div class="wa-chat-footer-bar">
          <form id="wa-jump-channel-form" style="display: flex; align-items: center; gap: 0.5rem; flex: 1;">
            <input
              type="text"
              id="wa-jump-channel-input"
              class="form-input"
              style="height: 40px; padding-left: 1rem; border-radius: 9999px; background: var(--white);"
              placeholder="Lookup another Channel ID..."
              value="${escapeHtml(channelId || '')}"
            />
            <button type="submit" class="btn-primary" style="width: auto; height: 40px; padding: 0 1.15rem;">
              Open
            </button>
          </form>
        </div>
      </div>

      <!-- Right: Sliding Channel Info & Management Drawer (SUPER_ADMIN Only) -->
      ${
        isSuperAdmin
          ? `
        <aside class="wa-info-drawer" id="wa-info-drawer" aria-label="Channel information and management">
          <div class="wa-drawer-header">
            <button type="button" class="wa-icon-btn" id="wa-drawer-close-btn" title="Close info sidebar">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <div class="wa-drawer-title">Channel info</div>
          </div>

          <div class="wa-drawer-body" id="wa-drawer-body">
            <div class="empty-state-box">Loading channel management...</div>
          </div>
        </aside>
      `
          : ''
      }
    </div>
  `;

  container.querySelector('#wa-detail-back')?.addEventListener('click', () => state.setView('dashboard'));
  container.querySelector('#wa-hdr-copy-btn')?.addEventListener('click', () => {
    if (channelId) {
      navigator.clipboard.writeText(channelId);
      toast.success('Channel ID copied to clipboard.', 'Copied');
    }
  });

  container.querySelector('#wa-jump-channel-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const nextId = container.querySelector('#wa-jump-channel-input').value.trim();
    if (!nextId) {
      toast.error('Please enter a Channel ID.');
      return;
    }
    state.setView('channel-detail', true, nextId);
  });

  const canvas = container.querySelector('#wa-detail-canvas');
  const hdrAvatar = container.querySelector('#wa-hdr-avatar');
  const hdrTitle = container.querySelector('#wa-hdr-title');
  const hdrSub = container.querySelector('#wa-hdr-sub');
  const infoBtn = container.querySelector('#wa-hdr-info-btn');
  const drawer = container.querySelector('#wa-info-drawer');
  const drawerCloseBtn = container.querySelector('#wa-drawer-close-btn');
  const drawerBody = container.querySelector('#wa-drawer-body');

  let currentChannel = null;
  let deleteConfirmArmed = false;
  let showSettingsBox = false;
  let showAddAdminBox = false;
  let showAddUserBox = false;
  let showMemberSearch = false;
  let memberSearchQuery = '';

  if (isSuperAdmin && infoBtn && drawer) {
    infoBtn.addEventListener('click', () => {
      const willOpen = !drawer.classList.contains('open');
      drawer.classList.toggle('open', willOpen);
      infoBtn.style.background = willOpen ? 'var(--purple-100)' : '';
      infoBtn.style.color = willOpen ? 'var(--purple-700)' : '';
      if (willOpen) {
        loadDrawerContent();
      }
    });

    drawerCloseBtn?.addEventListener('click', () => {
      drawer.classList.remove('open');
      infoBtn.style.background = '';
      infoBtn.style.color = '';
    });
  }

  async function loadThread() {
    if (!channelId) {
      canvas.innerHTML = `<div class="alert-banner error"><div>No Channel ID provided.</div></div>`;
      return;
    }

    try {
      const res = await api.getChannelById(channelId);
      const ch = res.data;
      currentChannel = ch;
      const type = (ch.channelType || 'PUBLIC').toUpperCase();
      const isPrivate = type === 'PRIVATE';

      hdrAvatar.textContent = getInitials(ch.name);
      hdrAvatar.className = `wa-chat-avatar ${isPrivate ? 'private' : ''}`;
      hdrTitle.textContent = ch.name;
      hdrSub.textContent = `${type} CHANNEL • ${ch.active ? 'ACTIVE' : 'INACTIVE'} • ID: ${ch.id}`;

      let adminsHtml = '';
      if (isSuperAdmin) {
        try {
          const admRes = await api.getChannelAdmins(ch.id);
          const admins = (admRes && admRes.data) || [];
          adminsHtml = `
            <div class="wa-bubble in">
              <div style="font-weight: 700; color: var(--purple-800); margin-bottom: 0.35rem;">
                Assigned Channel Admins (${admins.length})
              </div>
              ${
                admins.length === 0
                  ? `<div style="color: var(--text-secondary);">No channel admins assigned yet.</div>`
                  : admins
                      .map(
                        a =>
                          `<div style="margin-bottom: 0.25rem;">• <strong>${escapeHtml(a.name)}</strong> (${escapeHtml(a.email)})</div>`
                      )
                      .join('')
              }
              <div class="wa-bubble-meta"><span>${escapeHtml(formatInstant(ch.updatedAt))}</span></div>
            </div>
          `;
        } catch {
          adminsHtml = '';
        }
      }

      // Private Channel Join Requests (Channel Admin Approval OR User Request to Join)
      let privateRequestsHtml = '';
      if (isPrivate) {
        let membership = { isAdmin: isSuperAdmin || user?.role === 'CHANNEL_ADMIN', isMember: false, hasPendingRequest: false };
        if (demoMode) {
          try {
            const memRes = await api.getMyMembershipStatus(ch.id);
            if (memRes?.data) membership = memRes.data;
          } catch {
            // ignore
          }
        }

        if (membership.isAdmin) {
          let pendingRequests = [];
          let reqNoteMsg = '';
          try {
            const reqRes = await api.getPrivateChannelRequests(ch.id);
            pendingRequests = ((reqRes && reqRes.data) || []).filter(r => r.status === 'PENDING');
          } catch (err) {
            reqNoteMsg = err.message;
          }

          privateRequestsHtml = `
            <div class="wa-bubble in" style="max-width: 92%; width: 100%;">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.45rem;">
                <span style="font-weight: 700; color: var(--purple-800);">
                  Pending Join Requests (${pendingRequests.length})
                </span>
                <span class="wa-type-mini private">CHANNEL ADMIN</span>
              </div>
              ${
                reqNoteMsg
                  ? `<div style="font-size: 0.8rem; color: var(--text-secondary);">${escapeHtml(reqNoteMsg)}</div>`
                  : pendingRequests.length === 0
                  ? `<div style="font-size: 0.82rem; color: var(--text-muted);">No pending user requests for this private channel.</div>`
                  : `
                    <div style="display: flex; flex-direction: column; gap: 0.55rem; margin-top: 0.35rem;">
                      ${pendingRequests
                        .map(
                          r => `
                        <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; padding: 0.6rem 0.75rem; background: var(--purple-50); border: 1px solid var(--wa-border); border-radius: 12px;">
                          <div style="min-width: 0; flex: 1;">
                            <div style="font-weight: 700; font-size: 0.86rem; color: var(--text-primary);">${escapeHtml(r.name)}</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted);">${escapeHtml(r.email)}</div>
                            ${r.note ? `<div style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 0.2rem;">"${escapeHtml(r.note)}"</div>` : ''}
                          </div>
                          <div style="display: flex; gap: 0.4rem; flex-shrink: 0;">
                            <button type="button" class="wa-mini-btn promote thread-accept-req-btn" data-req-id="${escapeHtml(r.id)}" style="padding: 0.34rem 0.78rem; font-size: 0.74rem;">✓ Accept</button>
                            <button type="button" class="wa-mini-btn danger thread-reject-req-btn" data-req-id="${escapeHtml(r.id)}" style="padding: 0.34rem 0.75rem; font-size: 0.74rem;">Decline</button>
                          </div>
                        </div>
                      `
                        )
                        .join('')}
                    </div>
                  `
              }
            </div>
          `;
        } else if (membership.isMember && demoMode) {
          privateRequestsHtml = `
            <div class="wa-bubble in" style="max-width: 90%; background: #ecfdf5;">
              <div style="font-weight: 700; color: #166534;">✓ Private Channel Member</div>
              <div style="font-size: 0.82rem; color: #15803d; margin-top: 0.2rem;">
                Your access to this private channel has been approved by a Channel Admin.
              </div>
            </div>
          `;
        } else {
          privateRequestsHtml = `
            <div class="wa-bubble in" style="max-width: 90%;">
              <div style="font-weight: 700; color: var(--purple-800); margin-bottom: 0.3rem;">Private Channel Access</div>
              ${
                membership.hasPendingRequest
                  ? `<div style="font-size: 0.84rem; color: #b45309; font-weight: 600;">⏳ Your request to join this private channel is pending Channel Admin approval.</div>`
                  : `
                    <p style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 0.6rem;">
                      This is a restricted channel. Send a request for a Channel Admin to approve your access.
                    </p>
                    <form id="thread-request-join-form" style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
                      <input type="text" id="thread-join-note" class="form-input" style="height: 36px; padding-left: 0.75rem; font-size: 0.82rem; flex: 1; min-width: 180px;" placeholder="Optional note for Channel Admin..." />
                      <button type="submit" class="btn-primary" style="width: auto; height: 36px; padding: 0 1rem; font-size: 0.8rem;">
                        Request to Join
                      </button>
                    </form>
                  `
              }
            </div>
          `;
        }
      }

      canvas.innerHTML = `
        <span class="wa-date-chip">Channel Info</span>

        <div class="wa-system-banner">
          🔒 Verified SAM Channel • Created by <code>${escapeHtml(ch.createdBy || 'System')}</code> on ${escapeHtml(
            formatInstant(ch.createdAt)
          )}
        </div>

        <div class="wa-bubble in">
          <div style="font-size: 0.72rem; font-weight: 700; color: var(--purple-700); text-transform: uppercase; margin-bottom: 0.25rem;">
            Channel Description
          </div>
          <div>${escapeHtml(ch.description || 'No description provided for this channel.')}</div>
          <div class="wa-bubble-meta"><span>${escapeHtml(formatInstant(ch.createdAt))}</span></div>
        </div>

        <div class="wa-bubble out">
          <div style="font-size: 0.72rem; font-weight: 700; color: var(--purple-800); text-transform: uppercase; margin-bottom: 0.3rem;">
            Channel Record Summary
          </div>
          <div><strong>ID:</strong> <code>${escapeHtml(ch.id)}</code></div>
          <div><strong>Visibility:</strong> ${escapeHtml(type)}</div>
          <div><strong>Status:</strong> ${ch.active ? 'Active' : 'Inactive'}</div>
          <div><strong>Updated:</strong> ${escapeHtml(formatInstant(ch.updatedAt))}</div>
          <div class="wa-bubble-meta">
            <span>${escapeHtml(formatInstant(ch.updatedAt))}</span>
            <span class="wa-checks">✓✓</span>
          </div>
        </div>

        ${adminsHtml}
        ${privateRequestsHtml}
      `;

      canvas.querySelectorAll('.thread-accept-req-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const reqId = btn.getAttribute('data-req-id');
          try {
            const r = await api.acceptPrivateChannelRequest(ch.id, reqId);
            toast.success(r.message || 'Join request accepted!', 'User Approved');
            await loadThread();
            if (drawer?.classList.contains('open')) await loadDrawerContent();
          } catch (err) {
            toast.error(err.message, 'Cannot Accept');
          }
        });
      });

      canvas.querySelectorAll('.thread-reject-req-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const reqId = btn.getAttribute('data-req-id');
          try {
            const r = await api.rejectPrivateChannelRequest(ch.id, reqId);
            toast.info(r.message || 'Join request declined.', 'Request Declined');
            await loadThread();
          } catch (err) {
            toast.error(err.message, 'Cannot Decline');
          }
        });
      });

      canvas.querySelector('#thread-request-join-form')?.addEventListener('submit', async e => {
        e.preventDefault();
        const note = canvas.querySelector('#thread-join-note')?.value || '';
        try {
          const r = await api.requestJoinPrivateChannel(ch.id, note);
          toast.success(r.message || 'Join request submitted!', 'Request Sent');
          await loadThread();
        } catch (err) {
          toast.error(err.message, 'Request Failed');
        }
      });
    } catch (err) {
      hdrTitle.textContent = 'Channel Unavailable';
      canvas.innerHTML = `
        <div class="alert-banner error">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <div>${escapeHtml(err.message)}</div>
        </div>
      `;
    }
  }

  async function loadDrawerContent() {
    if (!drawerBody || !channelId) return;
    deleteConfirmArmed = false;

    let admins = [];
    let users = [];
    let usersUnavailableMsg = '';

    try {
      const admRes = await api.getChannelAdmins(channelId);
      admins = (admRes && admRes.data) || [];
    } catch (err) {
      toast.error(err.message, 'Admins Load Error');
    }

    try {
      const usrRes = await api.getChannelUsers(channelId);
      users = (usrRes && usrRes.data) || [];
    } catch (err) {
      usersUnavailableMsg = err.message;
    }

    const totalMembers = 1 + admins.length + users.length;
    const chName = currentChannel?.name || 'Channel';
    const chType = (currentChannel?.channelType || 'PUBLIC').toUpperCase();
    const filteredAdmins = admins.filter(
      a =>
        !memberSearchQuery ||
        (a.name || '').toLowerCase().includes(memberSearchQuery) ||
        (a.email || '').toLowerCase().includes(memberSearchQuery)
    );
    const filteredUsers = users.filter(
      u =>
        !memberSearchQuery ||
        (u.name || '').toLowerCase().includes(memberSearchQuery) ||
        (u.email || '').toLowerCase().includes(memberSearchQuery)
    );

    drawerBody.innerHTML = `
      <!-- Channel Hero Identity -->
      <div class="wa-ci-hero">
        <div class="wa-ci-avatar">${escapeHtml(getInitials(chName))}</div>
        <div class="wa-ci-name">${escapeHtml(chName)}</div>
        <div class="wa-ci-sub">${escapeHtml(chType)} channel • ${totalMembers} member${totalMembers === 1 ? '' : 's'}</div>
        ${
          currentChannel?.description
            ? `<div class="wa-ci-desc">${escapeHtml(currentChannel.description)}</div>`
            : ''
        }
      </div>

      ${
        !demoMode
          ? `
        <div style="margin: 0 1.25rem 0.75rem; font-size: 0.76rem; color: var(--purple-900); background: var(--purple-50); border: 1px solid var(--wa-border); border-radius: 10px; padding: 0.6rem 0.75rem;">
          <strong>Live Backend Mode:</strong> <code>GET/POST /api/channels/{id}/admins</code> are live. Demoting admins, user list management, and channel deletion require endpoints not present in unmodified <code>sam-channel-backend</code>.
        </div>
      `
          : ''
      }

      <!-- Clean WhatsApp Menu Rows: Channel settings & Channel link -->
      <button type="button" class="wa-ci-menu-row" id="ci-toggle-settings">
        <span class="wa-ci-icon-muted">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.82 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </span>
        <span>Channel settings</span>
      </button>

      ${
        showSettingsBox && currentChannel
          ? `
        <div class="wa-ci-inline-box" style="font-size: 0.78rem; color: var(--text-secondary);">
          <div><strong>ID:</strong> <code>${escapeHtml(currentChannel.id)}</code></div>
          <div><strong>Created By:</strong> <code>${escapeHtml(currentChannel.createdBy || '—')}</code></div>
          <div><strong>Created:</strong> ${escapeHtml(formatInstant(currentChannel.createdAt))}</div>
          <div><strong>Status:</strong> ${currentChannel.active ? 'Active' : 'Inactive'}</div>
        </div>
      `
          : ''
      }

      <button type="button" class="wa-ci-menu-row" id="ci-copy-link">
        <span class="wa-ci-icon-muted">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
          </svg>
        </span>
        <span>Channel link</span>
      </button>

      <div class="wa-ci-divider"></div>

      <!-- Members Header + Search Icon -->
      <div class="wa-ci-section-bar">
        <span>${admins.length} admin${admins.length === 1 ? '' : 's'} • ${users.length} user${users.length === 1 ? '' : 's'}</span>
        <button type="button" class="wa-icon-btn" id="ci-toggle-search" title="Search admins &amp; users" style="width: 30px; height: 30px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </button>
      </div>

      ${
        showMemberSearch
          ? `
        <div class="wa-ci-inline-box" style="margin-top: 0;">
          <input type="text" id="ci-member-search-input" placeholder="Search admin or user by name/email..." value="${escapeHtml(memberSearchQuery)}" />
        </div>
      `
          : ''
      }

      <!-- Circular Action Row: Invite / Add admins -->
      <button type="button" class="wa-ci-circle-row" id="ci-toggle-add-admin">
        <span class="wa-ci-circle-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </span>
        <span>Invite / Add admins</span>
      </button>

      ${
        showAddAdminBox
          ? `
        <form class="wa-ci-inline-box" id="drawer-add-admin-form">
          ${
            demoMode
              ? `
            <input type="text" id="drawer-admin-name" placeholder="Admin username (e.g. Alex Rivera)" required />
            <input type="email" id="drawer-admin-email" placeholder="Admin email (e.g. alex@samchannel.dev)" required />
          `
              : `<input type="text" id="drawer-admin-userid" placeholder="Registered USER ID" required />`
          }
          <button type="submit" class="btn-primary" style="height: 36px; font-size: 0.8rem;">
            Add Channel Admin
          </button>
        </form>
      `
          : ''
      }

      <!-- Circular Action Row: Add channel user -->
      ${
        !usersUnavailableMsg
          ? `
        <button type="button" class="wa-ci-circle-row" id="ci-toggle-add-user">
          <span class="wa-ci-circle-icon soft">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <line x1="20" y1="8" x2="20" y2="14"></line>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
          </span>
          <span>Add channel user</span>
        </button>

        ${
          showAddUserBox
            ? `
          <form class="wa-ci-inline-box" id="drawer-add-user-form">
            <input type="text" id="drawer-user-name" placeholder="User full name" required />
            <input type="email" id="drawer-user-email" placeholder="User email address" required />
            <button type="submit" class="btn-secondary" style="height: 36px; font-size: 0.8rem;">
              Add User
            </button>
          </form>
        `
            : ''
        }
      `
          : ''
      }

      <!-- Owner Row (You / Super Admin) -->
      <div class="wa-ci-person-row">
        <div class="wa-ci-person-avatar owner">${escapeHtml(getInitials(user?.name || 'You'))}</div>
        <div class="wa-member-info">
          <div class="wa-member-name">You (${escapeHtml(user?.name || 'Super Admin')})</div>
          <div class="wa-member-email">Full channel management access</div>
        </div>
        <span class="wa-ci-role-chip">Owner</span>
      </div>

      <!-- Channel Admins List (Click row to open action pop-up) -->
      ${filteredAdmins
        .map(
          a => `
        <button type="button" class="wa-ci-person-row clickable ci-admin-row" data-user-id="${escapeHtml(a.userId)}">
          <div class="wa-ci-person-avatar admin">${escapeHtml(getInitials(a.name))}</div>
          <div class="wa-member-info">
            <div class="wa-member-name">${escapeHtml(a.name)}</div>
            <div class="wa-member-email">${escapeHtml(a.email)}</div>
          </div>
          <span class="wa-ci-role-chip">Admin</span>
        </button>
      `
        )
        .join('')}

      <!-- Channel Users List (Click row to open action pop-up) -->
      ${
        usersUnavailableMsg
          ? `<div class="wa-ci-helper-note">${escapeHtml(usersUnavailableMsg)}</div>`
          : filteredUsers
              .map(
                u => `
            <button type="button" class="wa-ci-person-row clickable ci-user-row" data-user-id="${escapeHtml(u.userId)}">
              <div class="wa-ci-person-avatar">${escapeHtml(getInitials(u.name))}</div>
              <div class="wa-member-info">
                <div class="wa-member-name">${escapeHtml(u.name)}</div>
                <div class="wa-member-email">${escapeHtml(u.email)}</div>
              </div>
            </button>
          `
              )
              .join('')
      }

      <div class="wa-ci-helper-note">
        Click any admin or user above to demote, promote, or remove them.
      </div>

      <div class="wa-ci-divider"></div>

      <!-- Footer Action Rows (Transfer/Change Admin & Delete Channel) -->
      <button type="button" class="wa-ci-menu-row accent" id="ci-change-admin-shortcut">
        <span class="wa-ci-icon-muted" style="color: var(--purple-700);">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="8.5" cy="7" r="4"></circle>
            <polyline points="17 11 19 13 23 9"></polyline>
          </svg>
        </span>
        <span>Change / Assign admin</span>
      </button>

      <button type="button" class="wa-ci-menu-row danger" id="drawer-delete-channel-btn" style="margin-bottom: 1rem;">
        <span class="wa-ci-icon-muted" style="color: #dc2626;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </span>
        <span id="drawer-delete-label">Delete channel</span>
      </button>
    `;

    // Wire Menu Toggles
    drawerBody.querySelector('#ci-toggle-settings')?.addEventListener('click', () => {
      showSettingsBox = !showSettingsBox;
      loadDrawerContent();
    });

    drawerBody.querySelector('#ci-copy-link')?.addEventListener('click', () => {
      const url = `${window.location.origin}/#channel/${encodeURIComponent(channelId)}`;
      navigator.clipboard.writeText(url);
      toast.success('Channel link copied to clipboard.', 'Copied');
    });

    drawerBody.querySelector('#ci-toggle-search')?.addEventListener('click', () => {
      showMemberSearch = !showMemberSearch;
      if (!showMemberSearch) memberSearchQuery = '';
      loadDrawerContent();
      if (showMemberSearch) {
        setTimeout(() => drawerBody.querySelector('#ci-member-search-input')?.focus(), 20);
      }
    });

    drawerBody.querySelector('#ci-member-search-input')?.addEventListener('input', e => {
      memberSearchQuery = e.target.value.trim().toLowerCase();
      const cursorPos = e.target.selectionStart;
      loadDrawerContent().then(() => {
        const inp = drawerBody.querySelector('#ci-member-search-input');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(cursorPos, cursorPos);
        }
      });
    });

    drawerBody.querySelector('#ci-toggle-add-admin')?.addEventListener('click', () => {
      showAddAdminBox = !showAddAdminBox;
      loadDrawerContent();
    });

    drawerBody.querySelector('#ci-toggle-add-user')?.addEventListener('click', () => {
      showAddUserBox = !showAddUserBox;
      loadDrawerContent();
    });

    drawerBody.querySelector('#ci-change-admin-shortcut')?.addEventListener('click', () => {
      showAddAdminBox = true;
      loadDrawerContent().then(() => {
        drawerBody.querySelector('#drawer-admin-name, #drawer-admin-userid')?.focus();
      });
    });

    // Wire Admin & User Row Click -> Simple Pop-up Action Window
    drawerBody.querySelectorAll('.ci-admin-row').forEach(row => {
      row.addEventListener('click', () => {
        const uid = row.getAttribute('data-user-id');
        const person = admins.find(a => a.userId === uid);
        if (person) openMemberActionModal(person, true);
      });
    });

    drawerBody.querySelectorAll('.ci-user-row').forEach(row => {
      row.addEventListener('click', () => {
        const uid = row.getAttribute('data-user-id');
        const person = users.find(u => u.userId === uid);
        if (person) openMemberActionModal(person, false);
      });
    });

    // Wire Add New Admin Form
    drawerBody.querySelector('#drawer-add-admin-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      if (demoMode) {
        const adminName = drawerBody.querySelector('#drawer-admin-name').value.trim();
        const adminEmail = drawerBody.querySelector('#drawer-admin-email').value.trim();
        const check = validateOptionalAdminProfile({ adminName, adminEmail });
        if (!check.valid) {
          toast.error(Object.values(check.errors)[0]);
          return;
        }
        try {
          const res = await api.assignChannelAdminByProfile(channelId, {
            name: adminName,
            email: adminEmail,
          });
          toast.success(res.message || 'Channel admin added!', 'Admin Added');
          showAddAdminBox = false;
          await Promise.all([loadThread(), loadDrawerContent()]);
        } catch (err) {
          toast.error(err.message, 'Admin Error');
        }
      } else {
        const uid = drawerBody.querySelector('#drawer-admin-userid').value.trim();
        if (!uid) {
          toast.error('Please enter a registered User ID.');
          return;
        }
        try {
          const res = await api.assignChannelAdmin(channelId, uid);
          toast.success(res.message || 'Channel admin assigned!', 'Admin Added');
          showAddAdminBox = false;
          await Promise.all([loadThread(), loadDrawerContent()]);
        } catch (err) {
          toast.error(err.message, 'Admin Error');
        }
      }
    });

    // Wire Add User Form
    drawerBody.querySelector('#drawer-add-user-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const name = drawerBody.querySelector('#drawer-user-name').value.trim();
      const email = drawerBody.querySelector('#drawer-user-email').value.trim();
      const check = validateOptionalAdminProfile({ adminName: name, adminEmail: email });
      if (!check.valid) {
        toast.error(Object.values(check.errors)[0]);
        return;
      }
      try {
        const res = await api.addChannelUser(channelId, { name, email });
        toast.success(res.message || 'User added to channel!', 'User Added');
        showAddUserBox = false;
        await loadDrawerContent();
      } catch (err) {
        toast.error(err.message, 'Add User Error');
      }
    });

    // Wire Delete Channel (2-step click confirmation)
    const deleteBtn = drawerBody.querySelector('#drawer-delete-channel-btn');
    const deleteLabel = drawerBody.querySelector('#drawer-delete-label');
    deleteBtn?.addEventListener('click', async () => {
      if (!deleteConfirmArmed) {
        deleteConfirmArmed = true;
        if (deleteLabel) deleteLabel.textContent = 'Click again to confirm delete';
        return;
      }
      deleteBtn.disabled = true;
      if (deleteLabel) deleteLabel.textContent = 'Deleting channel...';
      try {
        const res = await api.deleteChannel(channelId);
        toast.success(res.message || 'Channel deleted.', 'Channel Deleted');
        state.setView('dashboard');
      } catch (err) {
        toast.error(err.message, 'Delete Failed');
        deleteConfirmArmed = false;
        deleteBtn.disabled = false;
        if (deleteLabel) deleteLabel.textContent = 'Delete channel';
      }
    });
  }

  function openMemberActionModal(person, isAdmin) {
    document.querySelector('#wa-member-modal')?.remove();

    const modal = document.createElement('div');
    modal.id = 'wa-member-modal';
    modal.className = 'wa-modal-backdrop';
    modal.innerHTML = `
      <div class="wa-modal-card" role="dialog" aria-modal="true" aria-label="Manage channel member">
        <button type="button" class="wa-icon-btn wa-modal-close" id="wa-modal-close-btn" title="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div class="wa-modal-avatar ${isAdmin ? 'admin' : ''}">${escapeHtml(getInitials(person.name))}</div>
        <div class="wa-modal-name">${escapeHtml(person.name)}</div>
        <div class="wa-modal-email">${escapeHtml(person.email)}</div>
        <span class="wa-ci-role-chip">${isAdmin ? 'Channel Admin' : 'Channel User'}</span>

        <div class="wa-modal-actions">
          ${
            isAdmin
              ? `<button type="button" class="wa-modal-btn-warn" id="modal-demote-btn">Demote to User</button>`
              : `
                <button type="button" class="btn-primary" id="modal-promote-btn" style="height: 42px; font-size: 0.88rem;">Make Channel Admin</button>
                <button type="button" class="wa-modal-btn-danger" id="modal-remove-btn">Remove from Channel</button>
              `
          }
          <button type="button" class="btn-secondary" id="modal-cancel-btn" style="height: 40px; font-size: 0.86rem;">
            Cancel
          </button>
        </div>
      </div>
    `;

    const closeModal = () => {
      modal.remove();
      document.removeEventListener('keydown', onEsc);
    };

    const onEsc = e => {
      if (e.key === 'Escape') closeModal();
    };

    document.addEventListener('keydown', onEsc);
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
    modal.querySelector('#wa-modal-close-btn')?.addEventListener('click', closeModal);
    modal.querySelector('#modal-cancel-btn')?.addEventListener('click', closeModal);

    modal.querySelector('#modal-demote-btn')?.addEventListener('click', async () => {
      try {
        const res = await api.demoteChannelAdmin(channelId, person.userId);
        toast.success(res.message || 'Admin demoted to user.', 'Role Updated');
        closeModal();
        await Promise.all([loadThread(), loadDrawerContent()]);
      } catch (err) {
        toast.error(err.message, 'Cannot Demote');
      }
    });

    modal.querySelector('#modal-promote-btn')?.addEventListener('click', async () => {
      try {
        const res = await api.promoteUserToAdmin(channelId, person.userId);
        toast.success(res.message || 'User promoted to Channel Admin.', 'Role Updated');
        closeModal();
        await Promise.all([loadThread(), loadDrawerContent()]);
      } catch (err) {
        toast.error(err.message, 'Cannot Promote');
      }
    });

    modal.querySelector('#modal-remove-btn')?.addEventListener('click', async () => {
      try {
        const res = await api.removeChannelUser(channelId, person.userId);
        toast.info(res.message || 'User removed from channel.', 'User Removed');
        closeModal();
        await loadDrawerContent();
      } catch (err) {
        toast.error(err.message, 'Cannot Remove User');
      }
    });

    document.body.appendChild(modal);
  }

  loadThread();
}
