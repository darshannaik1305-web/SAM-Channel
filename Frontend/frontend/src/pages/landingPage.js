// Landing Page — WhatsApp Web Inspired Floating Card × White & Purple + Subtle Soft-Brutal Accent

import { api } from '../services/api';
import { state } from '../services/state';
import { escapeHtml } from '../utils/formatters';

export function renderLandingPage(container) {
  const isAuth = api.isAuthenticated();
  const user = state.user || api.getUser();
  const demoMode = api.isDemoMode();

  container.innerHTML = `
    <div class="wa-landing-card">
      <div class="wa-landing-hero">
        <!-- Left Column: WhatsApp Web Onboarding Copy & CTAs -->
        <section class="wa-landing-left">
          <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
            <span class="wa-brutal-sticker">SAM CHANNEL WEB</span>
            ${
              demoMode
                ? `<span class="wa-brutal-sticker purple" style="box-shadow: none; border-width: 1.5px;">DEMO MODE READY</span>`
                : ''
            }
          </div>

          <h1 class="wa-landing-title">
            Connect, Verify &amp;
            <span class="purple-word">Chat-Style Channels.</span>
          </h1>

          <p class="wa-landing-subtitle">
            A clean, WhatsApp-inspired channel workspace in White &amp; Purple. Verify accounts via 6-digit email OTP,
            authenticate with stateless JWT tokens, and manage Public &amp; Private channels.
          </p>

          <ol class="wa-setup-steps">
            <li>
              <span class="wa-step-num">1</span>
              <span>Register with your email and receive a <strong>6-digit OTP</strong></span>
            </li>
            <li>
              <span class="wa-step-num">2</span>
              <span>Verify your code and sign in for a <strong>Bearer JWT session</strong></span>
            </li>
            <li>
              <span class="wa-step-num">3</span>
              <span>Browse <strong>Public &amp; Private channels</strong> or assign Channel Admins</span>
            </li>
          </ol>

          <div class="wa-landing-actions">
            ${
              isAuth
                ? `
              <button type="button" class="btn-primary wa-brutal-cta" id="hero-dashboard-btn" style="width: auto; padding: 0 1.6rem;">
                Open Workspace (${escapeHtml(user?.name || 'User')}) →
              </button>
              <button type="button" class="btn-secondary" id="hero-login-btn" style="width: auto; padding: 0 1.4rem;">
                Switch Account
              </button>
            `
                : `
              <button type="button" class="btn-primary wa-brutal-cta" id="hero-login-btn" style="width: auto; padding: 0 1.75rem;">
                Continue to Login →
              </button>
              <button type="button" class="btn-secondary" id="hero-register-btn" style="width: auto; padding: 0 1.4rem;">
                Create Free Account
              </button>
            `
            }
          </div>
        </section>

        <!-- Right Column: Interactive WhatsApp Web Chat Window Mockup -->
        <aside class="wa-landing-right">
          <div class="wa-mock-window">
            <div class="wa-mock-header">
              <div class="wa-mock-avatar">GA</div>
              <div style="flex: 1; min-width: 0;">
                <div style="font-size: 0.9rem; font-weight: 700; color: var(--text-primary);">General Announcements</div>
                <div style="font-size: 0.72rem; color: var(--purple-700); font-weight: 600;">PUBLIC CHANNEL • OTP VERIFIED</div>
              </div>
              <span class="wa-type-mini public">LIVE</span>
            </div>

            <div class="wa-mock-body">
              <span class="wa-date-chip">Today</span>

              <div class="wa-bubble in">
                Welcome to <strong>SAM Channel</strong>! Request your 6-digit OTP via <code>/api/auth/send-otp</code>.
                <div class="wa-bubble-meta"><span>10:30 AM</span></div>
              </div>

              <div class="wa-bubble out">
                Verified OTP &amp; signed in! Exploring our Public and Private channels now.
                <div class="wa-bubble-meta">
                  <span>10:31 AM</span>
                  <span class="wa-checks">✓✓</span>
                </div>
              </div>

              <div class="wa-bubble in">
                Super Admins can also create new channels &amp; assign Channel Admins right from the sidebar.
                <div class="wa-bubble-meta"><span>10:32 AM</span></div>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span style="font-size: 0.78rem; color: var(--text-secondary); font-weight: 600;">Quick jump:</span>
            <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
              <button type="button" class="chip-action-btn" id="card-goto-login">Login</button>
              <button type="button" class="chip-action-btn" id="card-goto-register">Register</button>
              <button type="button" class="chip-action-btn" id="card-goto-otp">Verify OTP</button>
            </div>
          </div>
        </aside>
      </div>

      <!-- Bottom Quick-Links & Endpoint Strip -->
      <div class="wa-landing-bottom-strip">
        <div style="font-size: 0.82rem; color: var(--text-secondary); font-weight: 600;">
          Connected to SAM Channel REST API (<code>/api/auth/*</code> &amp; <code>/api/channels/*</code>)
        </div>
        <div class="wa-feature-pills">
          <button type="button" class="wa-feature-pill" data-nav="login">Sign In</button>
          <button type="button" class="wa-feature-pill" data-nav="register">OTP Registration</button>
          <button type="button" class="wa-feature-pill" data-nav="otp">6-Digit Verify</button>
          ${isAuth ? `<button type="button" class="wa-feature-pill" data-nav="dashboard">Open Channels</button>` : ''}
        </div>
      </div>
    </div>
  `;

  container.querySelector('#hero-login-btn')?.addEventListener('click', () => state.setView('login'));
  container.querySelector('#hero-register-btn')?.addEventListener('click', () => state.setView('register'));
  container.querySelector('#hero-dashboard-btn')?.addEventListener('click', () => state.setView('dashboard'));

  container.querySelector('#card-goto-login')?.addEventListener('click', () => state.setView('login'));
  container.querySelector('#card-goto-register')?.addEventListener('click', () => state.setView('register'));
  container.querySelector('#card-goto-otp')?.addEventListener('click', () => state.setView('otp'));

  container.querySelectorAll('.wa-feature-pill[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => state.setView(btn.getAttribute('data-nav')));
  });
}
