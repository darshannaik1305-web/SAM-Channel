/**
 * Client-Side Router & Shell Dispatcher
 * Public pages render in WhatsApp Web's floating card shell.
 * Authenticated pages render in WhatsApp Web's split-pane workspace shell.
 */

import { api } from './services/api';
import { state } from './services/state';
import { renderNavbar } from './components/navbar';
import { renderWhatsappShell } from './components/whatsappShell';
import { renderLandingPage } from './pages/landingPage';
import { renderLoginPage } from './pages/loginPage';
import { renderRegisterPage } from './pages/registerPage';
import { renderOtpPage } from './pages/otpPage';
import { renderDashboardPage } from './pages/dashboardPage';
import { renderChannelsPage } from './pages/channelsPage';
import { renderChannelDetailPage } from './pages/channelDetailPage';
import { renderCreateChannelPage } from './pages/createChannelPage';
import { renderAdminDashboardPage } from './pages/adminDashboardPage';
import { renderChannelRequestsPage } from './pages/channelRequestsPage';
import { renderDiscoverChannelsPage } from './pages/discoverChannelsPage';
import { renderProfilePage } from './pages/profilePage';
import { renderAccessDeniedPage } from './pages/accessDeniedPage';

const AUTH_REQUIRED_VIEWS = [
  'dashboard',
  'channels',
  'discover',
  'channel-detail',
  'create-channel',
  'admin-dashboard',
  'channel-requests',
  'profile',
  'unauthorized',
];

const SUPER_ADMIN_ONLY_VIEWS = ['create-channel', 'admin-dashboard'];
const ADMIN_OR_SUPER_VIEWS = ['channel-requests'];

export function renderAppRoute(appRoot) {
  const view = state.currentView;
  const param = state.routeParam;
  const isAuth = api.isAuthenticated();
  const user = state.user || api.getUser();

  if (AUTH_REQUIRED_VIEWS.includes(view) && !isAuth) {
    state.setView('login', true);
    return;
  }

  // Authenticated WhatsApp Web Split-Pane Shell
  if (AUTH_REQUIRED_VIEWS.includes(view)) {
    const rightPane = renderWhatsappShell(appRoot);

    if (SUPER_ADMIN_ONLY_VIEWS.includes(view) && user?.role !== 'SUPER_ADMIN') {
      renderAccessDeniedPage(rightPane);
      return;
    }

    if (
      ADMIN_OR_SUPER_VIEWS.includes(view) &&
      !['CHANNEL_ADMIN', 'SUPER_ADMIN'].includes(user?.role)
    ) {
      renderAccessDeniedPage(rightPane);
      return;
    }

    switch (view) {
      case 'channels':
        renderChannelsPage(rightPane);
        break;
      case 'discover':
        renderDiscoverChannelsPage(rightPane);
        break;
      case 'channel-detail':
        renderChannelDetailPage(rightPane, param);
        break;
      case 'create-channel':
        renderCreateChannelPage(rightPane);
        break;
      case 'admin-dashboard':
        renderAdminDashboardPage(rightPane);
        break;
      case 'channel-requests':
        renderChannelRequestsPage(rightPane);
        break;
      case 'profile':
        renderProfilePage(rightPane);
        break;
      case 'unauthorized':
        renderAccessDeniedPage(rightPane);
        break;
      case 'dashboard':
      default:
        renderDashboardPage(rightPane);
        break;
    }
    return;
  }

  // Public Onboarding Shell (Purple Top Ribbon + Floating White Card)
  appRoot.innerHTML = `
    <div class="public-shell">
      <div class="public-top-ribbon"></div>
      <div id="navbar-root"></div>
      <main class="public-main" id="public-view-root"></main>
    </div>
  `;

  const navbarRoot = document.getElementById('navbar-root');
  const publicViewRoot = document.getElementById('public-view-root');
  renderNavbar(navbarRoot);

  switch (view) {
    case 'login':
      renderLoginPage(publicViewRoot);
      break;
    case 'register':
      renderRegisterPage(publicViewRoot);
      break;
    case 'otp':
      renderOtpPage(publicViewRoot);
      break;
    case 'landing':
    default:
      renderLandingPage(publicViewRoot);
      break;
  }
}
