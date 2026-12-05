// Register Page — Step 1: Collect Details & Send OTP (POST /api/auth/send-otp)

import { api } from '../services/api';
import { state } from '../services/state';
import { evaluatePassword, validateRegisterForm } from '../services/validation';
import { toast } from '../components/toast';
import { escapeHtml } from '../utils/formatters';

export function renderRegisterPage(container) {
  const draft = state.registerDraft;

  container.innerHTML = `
    <div class="auth-wrapper wide">
      <div class="auth-card">
        <div class="stepper-header">
          <div class="step-item active">
            <span class="step-circle">1</span>
            <span>Account Details</span>
          </div>
          <div class="step-divider"></div>
          <div class="step-item">
            <span class="step-circle">2</span>
            <span>Verify OTP</span>
          </div>
        </div>

        <div class="auth-header">
          <div class="auth-icon-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <line x1="20" y1="8" x2="20" y2="14"></line>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
          </div>
          <h1 class="auth-title">Create Account</h1>
          <p class="auth-subtitle">Join SAM Channel — complete your details to receive a 6-digit OTP</p>
        </div>

        <div id="register-alert" style="display: none;"></div>

        <form id="register-form" novalidate>
          <div class="form-group">
            <label class="form-label" for="reg-name">Full Name</label>
            <div class="input-container">
              <span class="input-icon-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </span>
              <input
                type="text"
                id="reg-name"
                class="form-input"
                placeholder="e.g. John Doe"
                value="${escapeHtml(draft.name || '')}"
                autocomplete="name"
                required
              />
            </div>
            <div id="reg-name-error" class="field-error-msg" style="display: none;"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-email">Email Address</label>
            <div class="input-container">
              <span class="input-icon-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
              </span>
              <input
                type="email"
                id="reg-email"
                class="form-input"
                placeholder="e.g. john@example.com"
                value="${escapeHtml(draft.email || '')}"
                autocomplete="email"
                required
              />
            </div>
            <div id="reg-email-error" class="field-error-msg" style="display: none;"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-password">Password</label>
            <div class="input-container">
              <span class="input-icon-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </span>
              <input
                type="password"
                id="reg-password"
                class="form-input"
                placeholder="Create strong password"
                value="${escapeHtml(draft.password || '')}"
                autocomplete="new-password"
                required
              />
              <button type="button" id="toggle-reg-pwd" class="input-btn-right" aria-label="Toggle password visibility">
                <svg class="eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg class="eye-closed" style="display: none;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
            <div id="reg-password-error" class="field-error-msg" style="display: none;"></div>

            <div class="password-requirements-card">
              <div class="password-meter-header">
                <span class="password-meter-title">Password Security</span>
                <span id="strength-label" class="password-meter-score weak">Too Weak</span>
              </div>
              <div class="strength-bar-track">
                <div class="strength-segment" id="seg-1"></div>
                <div class="strength-segment" id="seg-2"></div>
                <div class="strength-segment" id="seg-3"></div>
                <div class="strength-segment" id="seg-4"></div>
              </div>
              <ul class="password-rules-list">
                <li class="password-rule-item" id="rule-len">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="8"></circle></svg>
                  <span>At least 8 characters</span>
                </li>
                <li class="password-rule-item" id="rule-upper">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="8"></circle></svg>
                  <span>1 uppercase letter (A-Z)</span>
                </li>
                <li class="password-rule-item" id="rule-lower">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="8"></circle></svg>
                  <span>1 lowercase letter (a-z)</span>
                </li>
                <li class="password-rule-item" id="rule-number">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="8"></circle></svg>
                  <span>1 number (0-9)</span>
                </li>
                <li class="password-rule-item" id="rule-special" style="grid-column: span 2;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="8"></circle></svg>
                  <span>1 special symbol (@$!%*?&#^()_+-=[]...)</span>
                </li>
              </ul>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-confirm">Confirm Password</label>
            <div class="input-container">
              <span class="input-icon-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </span>
              <input
                type="password"
                id="reg-confirm"
                class="form-input"
                placeholder="Re-enter your password"
                value="${escapeHtml(draft.confirmPassword || '')}"
                autocomplete="new-password"
                required
              />
            </div>
            <div id="reg-confirm-error" class="field-error-msg" style="display: none;"></div>
          </div>

          <button type="submit" id="reg-submit-btn" class="btn-primary" style="margin-top: 0.75rem;">
            <span class="btn-text">Send OTP &amp; Continue</span>
            <div class="spinner" style="display: none;"></div>
          </button>
        </form>

        <div style="text-align: center; margin-top: 1.1rem;">
          <button type="button" id="jump-to-otp-btn" class="btn-link">
            Already requested an OTP? Enter Code
          </button>
        </div>

        <div class="auth-footer">
          Already have an account?
          <button type="button" id="goto-login-btn">Sign in here</button>
        </div>
      </div>
    </div>
  `;

  const form = container.querySelector('#register-form');
  const nameInput = container.querySelector('#reg-name');
  const emailInput = container.querySelector('#reg-email');
  const passwordInput = container.querySelector('#reg-password');
  const confirmInput = container.querySelector('#reg-confirm');
  const togglePwdBtn = container.querySelector('#toggle-reg-pwd');
  const submitBtn = container.querySelector('#reg-submit-btn');
  const btnText = submitBtn.querySelector('.btn-text');
  const spinner = submitBtn.querySelector('.spinner');
  const alertEl = container.querySelector('#register-alert');
  const nameError = container.querySelector('#reg-name-error');
  const emailError = container.querySelector('#reg-email-error');
  const passwordError = container.querySelector('#reg-password-error');
  const confirmError = container.querySelector('#reg-confirm-error');

  const ruleLen = container.querySelector('#rule-len');
  const ruleUpper = container.querySelector('#rule-upper');
  const ruleLower = container.querySelector('#rule-lower');
  const ruleNumber = container.querySelector('#rule-number');
  const ruleSpecial = container.querySelector('#rule-special');
  const strengthLabel = container.querySelector('#strength-label');
  const segments = [
    container.querySelector('#seg-1'),
    container.querySelector('#seg-2'),
    container.querySelector('#seg-3'),
    container.querySelector('#seg-4'),
  ];

  const checkIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
  const circleIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="8"></circle></svg>`;

  function updatePasswordStrength() {
    const evalRes = evaluatePassword(passwordInput.value);
    setRule(ruleLen, evalRes.rules.minLength);
    setRule(ruleUpper, evalRes.rules.hasUpper);
    setRule(ruleLower, evalRes.rules.hasLower);
    setRule(ruleNumber, evalRes.rules.hasNumber);
    setRule(ruleSpecial, evalRes.rules.hasSpecial);

    segments.forEach(s => (s.className = 'strength-segment'));
    strengthLabel.textContent = evalRes.label;
    strengthLabel.className = `password-meter-score ${evalRes.level}`;

    const activeCount =
      evalRes.level === 'weak' && passwordInput.value.length > 0
        ? 1
        : evalRes.level === 'fair'
        ? 2
        : evalRes.level === 'good'
        ? 3
        : evalRes.level === 'strong'
        ? 4
        : 0;

    for (let i = 0; i < activeCount; i++) {
      segments[i].classList.add(`active-${evalRes.level}`);
    }
  }

  function setRule(el, valid) {
    if (valid) {
      el.classList.add('valid');
      el.querySelector('svg').outerHTML = checkIcon;
    } else {
      el.classList.remove('valid');
      el.querySelector('svg').outerHTML = circleIcon;
    }
  }

  passwordInput.addEventListener('input', updatePasswordStrength);
  if (passwordInput.value) updatePasswordStrength();

  let pwdVis = false;
  togglePwdBtn.addEventListener('click', () => {
    pwdVis = !pwdVis;
    passwordInput.type = pwdVis ? 'text' : 'password';
    togglePwdBtn.querySelector('.eye-open').style.display = pwdVis ? 'none' : 'block';
    togglePwdBtn.querySelector('.eye-closed').style.display = pwdVis ? 'block' : 'none';
  });

  container.querySelector('#goto-login-btn').addEventListener('click', () => state.setView('login'));
  container.querySelector('#jump-to-otp-btn').addEventListener('click', () => {
    state.setRegisterDraft({
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      password: passwordInput.value,
      confirmPassword: confirmInput.value,
    });
    state.setView('otp');
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearAlerts();

    const payload = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      password: passwordInput.value,
      confirmPassword: confirmInput.value,
    };

    const validation = validateRegisterForm(payload);
    if (!validation.valid) {
      if (validation.errors.name) showInputError(nameInput, nameError, validation.errors.name);
      if (validation.errors.email) showInputError(emailInput, emailError, validation.errors.email);
      if (validation.errors.password) showInputError(passwordInput, passwordError, validation.errors.password);
      if (validation.errors.confirmPassword) showInputError(confirmInput, confirmError, validation.errors.confirmPassword);
      return;
    }

    state.setRegisterDraft(payload);
    setLoading(true);
    try {
      const res = await api.sendOtp(payload.email);
      toast.success(res.message || 'OTP sent to your email.', 'Verification Code Sent');
      state.startOtpCooldown(60);
      state.setView('otp');
    } catch (err) {
      showAlert(err.message);
      if (err.fieldErrors) {
        if (err.fieldErrors.name) showInputError(nameInput, nameError, err.fieldErrors.name);
        if (err.fieldErrors.email) showInputError(emailInput, emailError, err.fieldErrors.email);
        if (err.fieldErrors.password) showInputError(passwordInput, passwordError, err.fieldErrors.password);
      }
    } finally {
      setLoading(false);
    }
  });

  function clearAlerts() {
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    [nameInput, emailInput, passwordInput, confirmInput].forEach(i => i.classList.remove('has-error'));
    [nameError, emailError, passwordError, confirmError].forEach(e => (e.style.display = 'none'));
  }

  function showInputError(input, errEl, msg) {
    input.classList.add('has-error');
    errEl.textContent = msg;
    errEl.style.display = 'flex';
  }

  function showAlert(message) {
    alertEl.className = 'alert-banner error';
    alertEl.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
      <div>${escapeHtml(message)}</div>
    `;
    alertEl.style.display = 'flex';
  }

  function setLoading(loading) {
    submitBtn.disabled = loading;
    btnText.textContent = loading ? 'Sending Verification OTP...' : 'Send OTP & Continue';
    spinner.style.display = loading ? 'inline-block' : 'none';
  }
}
