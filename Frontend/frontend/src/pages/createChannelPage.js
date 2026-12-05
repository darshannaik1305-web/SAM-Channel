// Create Channel Page (SUPER_ADMIN only) inside WhatsApp Web Right Pane
// Connects to POST /api/channels and assigns optional Channel Admin (username + email in Demo Mode)

import { api } from '../services/api';
import { state } from '../services/state';
import { validateCreateChannelForm, validateOptionalAdminProfile } from '../services/validation';
import { toast } from '../components/toast';
import { escapeHtml } from '../utils/formatters';

export function renderCreateChannelPage(container) {
  let selectedType = 'PUBLIC';
  const demoMode = api.isDemoMode();

  container.innerHTML = `
    <div class="wa-chat-header">
      <div class="wa-chat-header-left">
        <button type="button" class="wa-icon-btn wa-mobile-back" id="wa-create-back" title="Back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <div class="wa-chat-avatar private" style="width: 40px; height: 40px; font-size: 1.1rem;">+</div>
        <div>
          <div class="wa-chat-header-title">Create New Channel</div>
          <div class="wa-chat-header-sub">POST /api/channels • SUPER_ADMIN Only</div>
        </div>
      </div>
      <span class="wa-brutal-sticker">SUPER_ADMIN</span>
    </div>

    <div class="wa-chat-canvas">
      <div class="wa-panel-card" id="create-ch-panel">
        <div id="create-ch-alert" style="display: none;"></div>

        <form id="create-channel-page-form" novalidate>
          <div class="form-group">
            <label class="form-label" for="ch-name">Channel Name</label>
            <div class="input-container">
              <span class="input-icon-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
              </span>
              <input
                type="text"
                id="ch-name"
                class="form-input"
                placeholder="e.g. Engineering Announcements (3-100 chars)"
                maxlength="100"
                required
              />
            </div>
            <div class="field-error-msg" id="ch-name-err" style="display: none;"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="ch-desc">
              <span>Description <span class="optional">(optional)</span></span>
              <span id="ch-desc-count" style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-muted);">0 / 500</span>
            </label>
            <textarea
              id="ch-desc"
              class="form-input"
              style="height: 92px; padding: 0.75rem 1rem; resize: vertical;"
              placeholder="Describe the purpose of this channel..."
              maxlength="500"
            ></textarea>
            <div class="field-error-msg" id="ch-desc-err" style="display: none;"></div>
          </div>

          <div class="form-group">
            <label class="form-label">Channel Visibility</label>
            <div class="type-selector-grid">
              <button type="button" class="type-option-card active" data-type="PUBLIC" id="type-public-btn">
                <span class="wa-type-mini public">PUBLIC</span>
                <strong>Open Channel</strong>
                <span style="font-size: 0.78rem; color: var(--text-secondary);">Visible across authenticated workspace members.</span>
              </button>

              <button type="button" class="type-option-card" data-type="PRIVATE" id="type-private-btn">
                <span class="wa-type-mini private">PRIVATE</span>
                <strong>Restricted Channel</strong>
                <span style="font-size: 0.78rem; color: var(--text-secondary);">Controlled channel with dedicated admin oversight.</span>
              </button>
            </div>
          </div>

          <!-- Inline Channel Admin Assignment (Username + Email) -->
          <div style="margin-top: 1.25rem; padding: 1.1rem; background: var(--purple-50); border: 1px solid var(--wa-border); border-radius: 14px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.35rem; flex-wrap: wrap;">
              <span style="font-size: 0.88rem; font-weight: 700; color: var(--text-primary);">
                Add Channel Admin <span class="optional">(optional)</span>
              </span>
              <span class="wa-type-mini private">${demoMode ? 'DEMO READY' : 'REQUIRES USER ID IN LIVE API'}</span>
            </div>
            <p style="font-size: 0.78rem; color: var(--text-secondary); margin-bottom: 0.9rem; line-height: 1.45;">
              ${
                demoMode
                  ? 'Enter the Channel Admin’s username and email to assign them as soon as the channel is created.'
                  : 'Note: The live backend (<code>POST /api/channels/{id}/admins</code>) only accepts a registered <code>userId</code> and has no email/username lookup endpoint.'
              }
            </p>

            <div class="profile-details-grid" style="margin-bottom: 0;">
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label" for="ch-admin-name">Channel Admin Username</label>
                <div class="input-container">
                  <span class="input-icon-left">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </span>
                  <input
                    type="text"
                    id="ch-admin-name"
                    class="form-input"
                    style="background: var(--white);"
                    placeholder="e.g. Alex Rivera"
                  />
                </div>
                <div class="field-error-msg" id="ch-admin-name-err" style="display: none;"></div>
              </div>

              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label" for="ch-admin-email">Channel Admin Email</label>
                <div class="input-container">
                  <span class="input-icon-left">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                      <polyline points="22,6 12,13 2,6"></polyline>
                    </svg>
                  </span>
                  <input
                    type="email"
                    id="ch-admin-email"
                    class="form-input"
                    style="background: var(--white);"
                    placeholder="e.g. admin@samchannel.dev"
                  />
                </div>
                <div class="field-error-msg" id="ch-admin-email-err" style="display: none;"></div>
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 0.75rem; margin-top: 1.35rem; flex-wrap: wrap;">
            <button type="button" class="btn-secondary" id="ch-cancel-btn" style="flex: 1; min-width: 130px;">Cancel</button>
            <button type="submit" class="btn-primary wa-brutal-cta" id="ch-submit-btn" style="flex: 2; min-width: 190px;">
              <span id="ch-btn-label">Create Channel</span>
              <span class="spinner" id="ch-spinner" style="display: none;"></span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  container.querySelector('#wa-create-back')?.addEventListener('click', () => state.setView('dashboard'));
  container.querySelector('#ch-cancel-btn')?.addEventListener('click', () => state.setView('dashboard'));

  const form = container.querySelector('#create-channel-page-form');
  const nameInput = container.querySelector('#ch-name');
  const descInput = container.querySelector('#ch-desc');
  const descCount = container.querySelector('#ch-desc-count');
  const adminNameInput = container.querySelector('#ch-admin-name');
  const adminEmailInput = container.querySelector('#ch-admin-email');
  const alertEl = container.querySelector('#create-ch-alert');
  const nameErr = container.querySelector('#ch-name-err');
  const descErr = container.querySelector('#ch-desc-err');
  const adminNameErr = container.querySelector('#ch-admin-name-err');
  const adminEmailErr = container.querySelector('#ch-admin-email-err');
  const submitBtn = container.querySelector('#ch-submit-btn');
  const btnLabel = container.querySelector('#ch-btn-label');
  const spinner = container.querySelector('#ch-spinner');

  descInput.addEventListener('input', () => {
    descCount.textContent = `${descInput.value.length} / 500`;
  });

  container.querySelectorAll('.type-option-card').forEach(card => {
    card.addEventListener('click', () => {
      container.querySelectorAll('.type-option-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      selectedType = card.getAttribute('data-type');
    });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearAlerts();

    const payload = {
      name: nameInput.value.trim(),
      description: descInput.value.trim(),
      channelType: selectedType,
    };

    const adminProfile = {
      adminName: adminNameInput.value.trim(),
      adminEmail: adminEmailInput.value.trim(),
    };

    const channelValidation = validateCreateChannelForm(payload);
    const adminValidation = validateOptionalAdminProfile(adminProfile);

    if (!channelValidation.valid || !adminValidation.valid) {
      if (channelValidation.errors.name) showErr(nameInput, nameErr, channelValidation.errors.name);
      if (channelValidation.errors.description) showErr(descInput, descErr, channelValidation.errors.description);
      if (adminValidation.errors.adminName) showErr(adminNameInput, adminNameErr, adminValidation.errors.adminName);
      if (adminValidation.errors.adminEmail) showErr(adminEmailInput, adminEmailErr, adminValidation.errors.adminEmail);
      return;
    }

    submitBtn.disabled = true;
    btnLabel.textContent = adminValidation.provided ? 'Creating Channel & Assigning Admin...' : 'Creating Channel...';
    spinner.style.display = 'inline-block';

    let created = null;
    try {
      const res = await api.createChannel(payload);
      created = res.data;
      toast.success(res.message || 'Channel created successfully!', 'Channel Created');

      if (adminValidation.provided) {
        try {
          const assignRes = await api.assignChannelAdminByProfile(created.id, {
            name: adminProfile.adminName,
            email: adminProfile.adminEmail,
          });
          toast.success(assignRes.message || 'Channel admin assigned!', 'Admin Assigned');
        } catch (assignErr) {
          toast.error(assignErr.message, 'Admin Assignment Notice');
          state.setView('channel-detail', true, created.id);
          return;
        }
      }

      state.setView('channel-detail', true, created.id);
    } catch (err) {
      alertEl.className = 'alert-banner error';
      alertEl.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        <div>${escapeHtml(err.message)}</div>
      `;
      alertEl.style.display = 'flex';
      submitBtn.disabled = false;
      btnLabel.textContent = 'Create Channel';
      spinner.style.display = 'none';
    }
  });

  function clearAlerts() {
    alertEl.style.display = 'none';
    [nameInput, descInput, adminNameInput, adminEmailInput].forEach(el => el.classList.remove('has-error'));
    [nameErr, descErr, adminNameErr, adminEmailErr].forEach(el => (el.style.display = 'none'));
  }

  function showErr(input, errEl, msg) {
    input.classList.add('has-error');
    errEl.textContent = msg;
    errEl.style.display = 'flex';
  }
}
