// OTP Verification Page — Step 2: Verify 6-Digit Code & Register (POST /api/auth/register)

import { api } from '../services/api';
import { state } from '../services/state';
import { isValidEmail, validateOtpCode, validateRegisterForm } from '../services/validation';
import { toast } from '../components/toast';
import { escapeHtml } from '../utils/formatters';

export function renderOtpPage(container) {
  const draft = state.registerDraft;
  const currentEmail = state.otpState.email || draft.email || '';
  const cooldown = state.otpState.cooldownSeconds;
  const hasDraftPassword = !!(draft.password && draft.name);
  const demoOtp = api.getDemoOtpCode();

  container.innerHTML = `
    <div class="auth-wrapper ${!hasDraftPassword ? 'wide' : ''}">
      <div class="auth-card">
        <div class="stepper-header">
          <div class="step-item completed">
            <span class="step-circle">&#10003;</span>
            <span>Account Details</span>
          </div>
          <div class="step-divider"></div>
          <div class="step-item active">
            <span class="step-circle">2</span>
            <span>Verify OTP</span>
          </div>
        </div>

        <div class="auth-header">
          <div class="auth-icon-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <polyline points="9 12 11 14 15 10"></polyline>
            </svg>
          </div>
          <h1 class="auth-title">Verify Your Email</h1>
          <p class="auth-subtitle">
            Enter the 6-digit verification code sent to
            <br />
            <span class="highlight-email" id="otp-display-email">${escapeHtml(currentEmail || 'your email address')}</span>
            <button type="button" class="btn-link" id="otp-change-email-btn" style="font-size: 0.78rem; margin-left: 0.4rem;">
              (Change)
            </button>
          </p>
        </div>

        <div id="otp-alert" style="display: none;"></div>

        ${
          demoOtp
            ? `<div class="alert-banner info" style="margin-bottom: 1rem;"><div><strong>Demo Mode:</strong> Enter OTP <code>${escapeHtml(demoOtp)}</code> to complete registration offline.</div></div>`
            : ''
        }

        <div id="otp-email-input-wrapper" class="form-group" style="${currentEmail ? 'display: none;' : ''}">
          <label class="form-label" for="otp-email-input">Email to Verify</label>
          <div class="input-container">
            <span class="input-icon-left">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
            </span>
            <input
              type="email"
              id="otp-email-input"
              class="form-input"
              placeholder="Enter your email"
              value="${escapeHtml(currentEmail)}"
            />
          </div>
        </div>

        <div id="otp-missing-details" style="${hasDraftPassword ? 'display: none;' : 'margin-bottom: 1.25rem;'}">
          <div style="background: var(--purple-50); border: 1px solid var(--wa-border); border-radius: 12px; padding: 1rem; margin-bottom: 1rem;">
            <div style="font-size: 0.82rem; font-weight: 700; color: var(--purple-800); margin-bottom: 0.5rem;">
              Registration Details Required for Account Creation:
            </div>

            <div class="form-group" style="margin-bottom: 0.75rem;">
              <label class="form-label" style="font-size: 0.8rem;" for="otp-fallback-name">Full Name</label>
              <input type="text" id="otp-fallback-name" class="form-input" style="height: 42px; font-size: 0.88rem; padding-left: 0.9rem;" placeholder="Your Name" value="${escapeHtml(draft.name || '')}" />
            </div>

            <div class="form-group" style="margin-bottom: 0.75rem;">
              <label class="form-label" style="font-size: 0.8rem;" for="otp-fallback-password">Password</label>
              <input type="password" id="otp-fallback-password" class="form-input" style="height: 42px; font-size: 0.88rem; padding-left: 0.9rem;" placeholder="Strong password (8+ chars, upper, lower, num, special)" value="${escapeHtml(draft.password || '')}" />
            </div>

            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label" style="font-size: 0.8rem;" for="otp-fallback-confirm">Confirm Password</label>
              <input type="password" id="otp-fallback-confirm" class="form-input" style="height: 42px; font-size: 0.88rem; padding-left: 0.9rem;" placeholder="Confirm password" value="${escapeHtml(draft.confirmPassword || '')}" />
            </div>
          </div>
        </div>

        <form id="otp-form" novalidate>
          <label class="form-label" style="justify-content: center; margin-bottom: 0;">
            Enter 6-Digit Code
          </label>
          <div class="otp-inputs-grid" id="otp-boxes-container">
            <input type="text" inputmode="numeric" maxlength="1" class="otp-box" id="otp-0" autocomplete="off" />
            <input type="text" inputmode="numeric" maxlength="1" class="otp-box" id="otp-1" autocomplete="off" />
            <input type="text" inputmode="numeric" maxlength="1" class="otp-box" id="otp-2" autocomplete="off" />
            <input type="text" inputmode="numeric" maxlength="1" class="otp-box" id="otp-3" autocomplete="off" />
            <input type="text" inputmode="numeric" maxlength="1" class="otp-box" id="otp-4" autocomplete="off" />
            <input type="text" inputmode="numeric" maxlength="1" class="otp-box" id="otp-5" autocomplete="off" />
          </div>

          <div class="otp-meta-info">
            <span class="otp-timer-badge">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              Expires in 5 mins
            </span>

            <button type="button" class="otp-resend-btn" id="otp-resend-btn" ${cooldown > 0 ? 'disabled' : ''}>
              ${cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend Code'}
            </button>
          </div>

          <button type="submit" class="btn-primary" id="otp-submit-btn">
            <span id="otp-btn-label">Verify &amp; Create Account</span>
            <span class="spinner" id="otp-spinner" style="display: none;"></span>
          </button>
        </form>

        <div class="auth-footer">
          Entered the wrong email or need to restart?
          <button type="button" id="otp-goto-register">Back to Register</button>
          <div style="margin-top: 0.5rem;">
            <button type="button" class="btn-link" id="otp-goto-login" style="font-size: 0.82rem;">
              Already verified? Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const form = container.querySelector('#otp-form');
  const alertEl = container.querySelector('#otp-alert');
  const submitBtn = container.querySelector('#otp-submit-btn');
  const btnLabel = container.querySelector('#otp-btn-label');
  const spinner = container.querySelector('#otp-spinner');
  const resendBtn = container.querySelector('#otp-resend-btn');
  const emailInputWrapper = container.querySelector('#otp-email-input-wrapper');
  const emailInput = container.querySelector('#otp-email-input');
  const displayEmail = container.querySelector('#otp-display-email');
  const changeEmailBtn = container.querySelector('#otp-change-email-btn');
  const fallbackName = container.querySelector('#otp-fallback-name');
  const fallbackPassword = container.querySelector('#otp-fallback-password');
  const fallbackConfirm = container.querySelector('#otp-fallback-confirm');

  const otpBoxes = [0, 1, 2, 3, 4, 5].map(i => container.querySelector(`#otp-${i}`));

  setTimeout(() => otpBoxes[0]?.focus(), 80);

  otpBoxes.forEach((box, index) => {
    box.addEventListener('input', e => {
      const val = e.target.value.replace(/\D/g, '');
      box.value = val ? val[0] : '';
      if (box.value) {
        box.classList.add('filled');
        box.classList.remove('error');
        if (index < 5) otpBoxes[index + 1].focus();
      } else {
        box.classList.remove('filled');
      }
    });

    box.addEventListener('keydown', e => {
      if (e.key === 'Backspace') {
        if (!box.value && index > 0) {
          otpBoxes[index - 1].focus();
          otpBoxes[index - 1].value = '';
          otpBoxes[index - 1].classList.remove('filled');
        } else {
          box.value = '';
          box.classList.remove('filled');
        }
      } else if (e.key === 'ArrowLeft' && index > 0) {
        otpBoxes[index - 1].focus();
      } else if (e.key === 'ArrowRight' && index < 5) {
        otpBoxes[index + 1].focus();
      }
    });

    box.addEventListener('paste', e => {
      e.preventDefault();
      const pasteData = (e.clipboardData || window.clipboardData).getData('text');
      const cleanDigits = pasteData.replace(/\D/g, '').slice(0, 6);
      if (cleanDigits) {
        cleanDigits.split('').forEach((digit, i) => {
          if (otpBoxes[i]) {
            otpBoxes[i].value = digit;
            otpBoxes[i].classList.add('filled');
            otpBoxes[i].classList.remove('error');
          }
        });
        otpBoxes[Math.min(cleanDigits.length, 5)].focus();
      }
    });
  });

  changeEmailBtn.addEventListener('click', () => {
    emailInputWrapper.style.display = emailInputWrapper.style.display === 'none' ? 'block' : 'none';
    if (emailInputWrapper.style.display === 'block') emailInput.focus();
  });

  emailInput.addEventListener('input', () => {
    const val = emailInput.value.trim();
    displayEmail.textContent = val || 'your email address';
    state.setOtpEmail(val);
  });

  resendBtn.addEventListener('click', async () => {
    const emailToUse = (emailInput.value.trim() || currentEmail).toLowerCase();
    if (!isValidEmail(emailToUse)) {
      showAlert('Please provide a valid email to resend OTP.');
      emailInputWrapper.style.display = 'block';
      emailInput.focus();
      return;
    }

    resendBtn.disabled = true;
    resendBtn.textContent = 'Sending...';
    try {
      const res = await api.sendOtp(emailToUse);
      toast.success(res.message || 'New OTP sent to your email!', 'OTP Resent');
      state.startOtpCooldown(60);
      otpBoxes.forEach(b => {
        b.value = '';
        b.classList.remove('filled', 'error');
      });
      otpBoxes[0].focus();
    } catch (err) {
      showAlert(err.message);
      if (state.otpState.cooldownSeconds === 0) {
        resendBtn.disabled = false;
        resendBtn.textContent = 'Resend Code';
      }
    }
  });

  container.querySelector('#otp-goto-register').addEventListener('click', () => state.setView('register'));
  container.querySelector('#otp-goto-login').addEventListener('click', () => state.setView('login'));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearAlerts();

    const otp = otpBoxes.map(b => b.value).join('');
    const email = (emailInput.value.trim() || currentEmail).toLowerCase();
    const name = (draft.name || fallbackName?.value || '').trim();
    const password = draft.password || fallbackPassword?.value || '';
    const confirmPassword = draft.confirmPassword || fallbackConfirm?.value || '';

    if (!validateOtpCode(otp)) {
      showAlert('Please enter the complete 6-digit OTP code.');
      otpBoxes.forEach(b => {
        if (!b.value) b.classList.add('error');
      });
      return;
    }

    const regValidation = validateRegisterForm({ name, email, password, confirmPassword });
    if (!regValidation.valid) {
      const firstErr = Object.values(regValidation.errors)[0];
      showAlert(firstErr);
      if (regValidation.errors.email) {
        emailInputWrapper.style.display = 'block';
        emailInput.focus();
      } else {
        container.querySelector('#otp-missing-details').style.display = 'block';
      }
      return;
    }

    setLoading(true);
    try {
      const response = await api.register({ name, email, otp, password, confirmPassword });
      const user = response.data;
      toast.success(`Account successfully registered for ${user.name}!`, 'Registration Complete');
      state.setRegisterDraft({ email });

      container.querySelector('.auth-card').innerHTML = `
        <div class="auth-header" style="padding: 1.5rem 0;">
          <div class="auth-icon-badge" style="background: var(--accent-mint); width: 68px; height: 68px;">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <h1 class="auth-title">Account Verified!</h1>
          <p class="auth-subtitle">
            Welcome to SAM Channel, <strong>${escapeHtml(user.name)}</strong>.<br />
            Your email <strong>${escapeHtml(user.email)}</strong> is now active with role <code>${escapeHtml(user.role)}</code>.
          </p>
        </div>

        <button type="button" class="btn-primary" id="success-goto-login-btn">
          Proceed to Sign In →
        </button>
      `;

      container.querySelector('#success-goto-login-btn')?.addEventListener('click', () => {
        state.setView('login');
      });
    } catch (err) {
      showAlert(err.message);
      otpBoxes.forEach(b => b.classList.add('error'));
    } finally {
      setLoading(false);
    }
  });

  function clearAlerts() {
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    otpBoxes.forEach(b => b.classList.remove('error'));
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
    btnLabel.textContent = loading ? 'Verifying Code...' : 'Verify & Create Account';
    spinner.style.display = loading ? 'inline-block' : 'none';
  }
}
