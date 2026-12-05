/**
 * Unified API Facade (Preserves clean separation while offering convenient imports)
 */

import { authService } from './authService';
import { channelService } from './channelService';
import { checkBackendHealth, isDemoMode } from './httpClient';
import { DEMO_CREDENTIALS, DEMO_OTP_CODE } from './mockData';

export const api = {
  // Mode
  isDemoMode: () => isDemoMode(),
  getDemoCredentials: () => (isDemoMode() ? DEMO_CREDENTIALS : []),
  getDemoOtpCode: () => (isDemoMode() ? DEMO_OTP_CODE : null),

  // Auth
  sendOtp: email => authService.sendOtp(email),
  register: payload => authService.register(payload),
  login: (emailOrCreds, pwd) => authService.login(emailOrCreds, pwd),
  getCurrentUser: () => authService.getCurrentUser(),

  // Channels
  getChannels: () => channelService.getAllChannels(),
  getChannelById: channelId => channelService.getChannelById(channelId),
  createChannel: payload => channelService.createChannel(payload),
  getChannelAdmins: channelId => channelService.getChannelAdmins(channelId),
  assignChannelAdmin: (channelId, userId) => channelService.assignChannelAdmin(channelId, userId),
  assignChannelAdminByProfile: (channelId, profile) =>
    channelService.assignChannelAdminByProfile(channelId, profile),
  getChannelUsers: channelId => channelService.getChannelUsers(channelId),
  demoteChannelAdmin: (channelId, userId) => channelService.demoteChannelAdmin(channelId, userId),
  promoteUserToAdmin: (channelId, userId) => channelService.promoteUserToAdmin(channelId, userId),
  addChannelUser: (channelId, profile) => channelService.addChannelUser(channelId, profile),
  removeChannelUser: (channelId, userId) => channelService.removeChannelUser(channelId, userId),
  deleteChannel: channelId => channelService.deleteChannel(channelId),
  getMyMembershipStatus: channelId => channelService.getMyMembershipStatus(channelId),
  getPrivateChannelRequests: (channelId = null) => channelService.getPrivateChannelRequests(channelId),
  requestJoinPrivateChannel: (channelId, note = '') => channelService.requestJoinPrivateChannel(channelId, note),
  acceptPrivateChannelRequest: (channelId, requestId) =>
    channelService.acceptPrivateChannelRequest(channelId, requestId),
  rejectPrivateChannelRequest: (channelId, requestId) =>
    channelService.rejectPrivateChannelRequest(channelId, requestId),

  // Health & Session
  checkHealth: () => checkBackendHealth(),
  saveSession: authData => authService.saveSession(authData),
  clearSession: () => authService.clearSession(),
  getToken: () => authService.getToken(),
  getUser: () => authService.getUser(),
  isAuthenticated: () => authService.isAuthenticated(),
};
