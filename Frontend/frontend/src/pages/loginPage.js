// Login Page — POST /api/auth/login

import { api } from '../services/api';
import { state } from '../services/state';
import { validateLoginForm } from '../services/validation';
import { toast } from '../components/toast';
import { escapeHtml } from '../utils/formatters';

export function renderLoginPage(container) {
  const initialEmail = state.registerDraft.email || '';
  const demoCreds = api.getDemoCredentials();

  container.innerHTML = `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <div class="auth-icon-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
              <polyline points="10 17 15 12 10 7"></polyline>
              <line x1="15" y1="12" x2="3" y2="12"></line>
            </svg>
          </div>
          <h1 class="auth-title">Welcome Back</h1>
          <p class="auth-subtitle">Sign in to your SAM Channel account</p>
        </div>

        <div id="login-alert" style="display: none;"></div>

        <form id="login-form" autocomplete="on" novalidate>
          <div class="form-group">
            <label class="form-label" for="login-email">Email Address</label>
            <div class="input-container">
              <span class="input-icon-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
              </span>
              <input
                type="email"
                id="login-email"
                class="form-input"
                placeholder="you@example.com"
                value="${escapeHtml(initialEmail)}"
                required
                autocomplete="username"
              />
            </div>
            <div class="field-error-msg" id="login-email-err" style="display: none;"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="login-password">Password</label>
            <div class="input-container">
              <span class="input-icon-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </span>
              <input
                type="password"
                id="login-password"
                class="form-input"
                placeholder="Enter your password"
                required
                autocomplete="current-password"
              />
              <button type="button" class="input-btn-right" id="login-toggle-password" title="Show/Hide Password" aria-label="Toggle password visibility">
                <svg id="login-eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </button>
            </div>
            <div class="field-error-msg" id="login-password-err" style="display: none;"></div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; font-size: 0.84rem;">
            <label style="display: flex; align-items: center; gap: 0.5rem; color: var(--slate-600); cursor: pointer; font-weight: 600;">
              <input type="checkbox" id="login-remember" checked style="accent-color: var(--purple-600); width: 16px; height: 16px;" />
              Remember me
            </label>
            <button type="button" class="btn-link" id="login-help-btn" style="font-size: 0.82rem;">Need help?</button>
          </div>

          <button type="submit" class="btn-primary wa-brutal-cta" id="login-submit-btn">
            <span id="login-btn-label">Sign In</span>
            <span class="spinner" id="login-spinner" style="display: none;"></span>
          </button>
        </form>

        ${
          demoCreds.length > 0
            ? `
          <div style="margin-top: 1.35rem; background: var(--accent-yellow); border: 2px solid var(--ink); border-radius: 14px; padding: 0.9rem; box-shadow: var(--shadow-brutal-accent);">
            <div style="font-family: var(--font-mono); font-size: 0.72rem; font-weight: 700; text-transform: uppercase; margin-bottom: 0.55rem; color: var(--ink);">
              Demo Mode Credentials (Click to Fill)
            </div>
            <div style="display: flex; flex-direction: column; gap: 0.45rem;">
              ${demoCreds
                .map(
                  (c, idx) => `
                <button type="button" class="chip-action-btn demo-fill-btn" data-demo-idx="${idx}" style="display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 0.45rem 0.75rem; text-align: left; border-radius: 10px;">
                  <span><strong>${escapeHtml(c.label)}</strong> (${escapeHtml(c.email)})</span>
                  <span style="font-family: var(--font-mono); font-size: 0.68rem;">${escapeHtml(c.role)}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }

        <div class="auth-footer">
          Don't have an account?
          <button type="button" id="login-goto-register">Create an account</button>
          <div style="margin-top: 0.55rem; display: flex; justify-content: center; gap: 1rem;">
            <button type="button" class="btn-link" id="login-goto-otp" style="font-size: 0.82rem;">Verify OTP Code</button>
            <button type="button" class="btn-link" id="login-goto-landing" style="font-size: 0.82rem;">← Back to Home</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const form = container.querySelector('#login-form');
  const emailInput = container.querySelector('#login-email');
  const passwordInput = container.querySelector('#login-password');
  const toggleBtn = container.querySelector('#login-toggle-password');
  const eyeIcon = container.querySelector('#login-eye-icon');
  const alertEl = container.querySelector('#login-alert');
  const submitBtn = container.querySelector('#login-submit-btn');
  const btnLabel = container.querySelector('#login-btn-label');
  const spinner = container.querySelector('#login-spinner');
  const emailErr = container.querySelector('#login-email-err');
  const passwordErr = container.querySelector('#login-password-err');

  let isPasswordVisible = false;
  toggleBtn.addEventListener('click', () => {
    isPasswordVisible = !isPasswordVisible;
    passwordInput.type = isPasswordVisible ? 'text' : 'password';
    eyeIcon.innerHTML = isPasswordVisible
      ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>`
      : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>`;
  });

  container.querySelector('#login-goto-register').addEventListener('click', () => state.setView('register'));
  container.querySelector('#login-goto-otp').addEventListener('click', () => state.setView('otp'));
  container.querySelector('#login-goto-landing').addEventListener('click', () => state.setView('landing'));
  container.querySelector('#login-help-btn').addEventListener('click', () => {
    toast.info('Contact your Super Admin if your account is disabled, or register a new account via OTP.', 'Login Help');
  });

  container.querySelectorAll('.demo-fill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-demo-idx'));
      const cred = demoCreds[idx];
      if (cred) {
        emailInput.value = cred.email;
        passwordInput.value = cred.password;
        clearAlerts();
        toast.info(`Filled ${cred.label} credentials. Click Sign In!`, 'Demo Mode');
      }
    });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearAlerts();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    const validation = validateLoginForm({ email, password });
    if (!validation.valid) {
      if (validation.errors.email) showInputError(emailInput, emailErr, validation.errors.email);
      if (validation.errors.password) showInputError(passwordInput, passwordErr, validation.errors.password);
      return;
    }

    setLoading(true);
    try {
      const res = await api.login({ email, password });
      toast.success(res.message || 'Login successful!', 'Welcome Back');
      state.loginUser(res.data.user);
    } catch (err) {
      showAlert(err.message);
      if (err.fieldErrors) {
        if (err.fieldErrors.email) showInputError(emailInput, emailErr, err.fieldErrors.email);
        if (err.fieldErrors.password) showInputError(passwordInput, passwordErr, err.fieldErrors.password);
      }
    } finally {
      setLoading(false);
    }
  });

  function clearAlerts() {
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    emailInput.classList.remove('has-error');
    passwordInput.classList.remove('has-error');
    emailErr.style.display = 'none';
    passwordErr.style.display = 'none';
  }

  function showInputError(input, errEl, msg) {
    input.classList.add('has-error');
    errEl.textContent = msg;
    errEl.style.display = 'flex';
  }

  function showAlert(message) {
    alertEl.className = 'alert-banner error';
    alertEl.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <div>${escapeHtml(message)}</div>
    `;
    alertEl.style.display = 'flex';
  }

  function setLoading(loading) {
    submitBtn.disabled = loading;
    btnLabel.textContent = loading ? 'Signing In...' : 'Sign In';
    spinner.style.display = loading ? 'inline-block' : 'none';
  }
}
