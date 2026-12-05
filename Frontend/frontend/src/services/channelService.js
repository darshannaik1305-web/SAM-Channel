/**
 * Channel Management Domain Service (/api/channels/*)
 * Routes to mockBackend when VITE_DEMO_MODE=true, or live Spring Boot backend otherwise.
 */

import { getStoredToken, httpRequest, isDemoMode } from './httpClient';
import { mockBackend } from './mockData';

export const channelService = {
  async getAllChannels() {
    if (isDemoMode()) {
      return mockBackend.getAllChannels(getStoredToken());
    }
    return httpRequest('/channels', {
      method: 'GET',
    });
  },

  async getChannelById(channelId) {
    if (isDemoMode()) {
      return mockBackend.getChannelById(getStoredToken(), channelId);
    }
    return httpRequest(`/channels/${encodeURIComponent(String(channelId || '').trim())}`, {
      method: 'GET',
    });
  },

  async createChannel({ name, description, channelType }) {
    if (isDemoMode()) {
      return mockBackend.createChannel(getStoredToken(), { name, description, channelType });
    }
    return httpRequest('/channels', {
      method: 'POST',
      body: JSON.stringify({
        name: String(name || '').trim(),
        description: description ? String(description).trim() : '',
        channelType,
      }),
    });
  },

  async getChannelAdmins(channelId) {
    if (isDemoMode()) {
      return mockBackend.getChannelAdmins(getStoredToken(), channelId);
    }
    return httpRequest(`/channels/${encodeURIComponent(String(channelId || '').trim())}/admins`, {
      method: 'GET',
    });
  },

  async assignChannelAdmin(channelId, userId) {
    if (isDemoMode()) {
      return mockBackend.assignChannelAdmin(getStoredToken(), channelId, userId);
    }
    return httpRequest(`/channels/${encodeURIComponent(String(channelId || '').trim())}/admins`, {
      method: 'POST',
      body: JSON.stringify({
        userId: String(userId || '').trim(),
      }),
    });
  },

  async assignChannelAdminByProfile(channelId, { name, email }) {
    if (isDemoMode()) {
      return mockBackend.assignChannelAdminByProfile(getStoredToken(), channelId, { name, email });
    }
    const err = new Error(
      'Live backend POST /api/channels/{channelId}/admins requires a registered userId (no email/username lookup endpoint exists in sam-channel-backend).'
    );
    err.status = 400;
    throw err;
  },

  async getChannelUsers(channelId) {
    if (isDemoMode()) {
      return mockBackend.getChannelUsers(getStoredToken(), channelId);
    }
    const err = new Error(
      'Listing channel users is unavailable on the unmodified live backend (no GET /api/channels/{channelId}/users endpoint exists in sam-channel-backend).'
    );
    err.status = 501;
    throw err;
  },

  async demoteChannelAdmin(channelId, userId) {
    if (isDemoMode()) {
      return mockBackend.demoteChannelAdmin(getStoredToken(), channelId, userId);
    }
    const err = new Error(
      'Demoting a channel admin is unavailable on the unmodified live backend (no DELETE /api/channels/{channelId}/admins/{userId} endpoint exists in sam-channel-backend).'
    );
    err.status = 501;
    throw err;
  },

  async promoteUserToAdmin(channelId, userId) {
    if (isDemoMode()) {
      return mockBackend.promoteUserToAdmin(getStoredToken(), channelId, userId);
    }
    return this.assignChannelAdmin(channelId, userId);
  },

  async addChannelUser(channelId, { name, email }) {
    if (isDemoMode()) {
      return mockBackend.addChannelUser(getStoredToken(), channelId, { name, email });
    }
    const err = new Error(
      'Adding channel users is unavailable on the unmodified live backend (no POST /api/channels/{channelId}/users endpoint exists in sam-channel-backend).'
    );
    err.status = 501;
    throw err;
  },

  async removeChannelUser(channelId, userId) {
    if (isDemoMode()) {
      return mockBackend.removeChannelUser(getStoredToken(), channelId, userId);
    }
    const err = new Error(
      'Removing channel users is unavailable on the unmodified live backend (no DELETE /api/channels/{channelId}/users/{userId} endpoint exists in sam-channel-backend).'
    );
    err.status = 501;
    throw err;
  },

  async deleteChannel(channelId) {
    if (isDemoMode()) {
      return mockBackend.deleteChannel(getStoredToken(), channelId);
    }
    const err = new Error(
      'Deleting a channel is unavailable on the unmodified live backend (no DELETE /api/channels/{channelId} endpoint exists in sam-channel-backend).'
    );
    err.status = 501;
    throw err;
  },

  async getMyMembershipStatus(channelId) {
    if (isDemoMode()) {
      return mockBackend.getMyMembershipStatus(getStoredToken(), channelId);
    }
    return { success: true, data: { isAdmin: false, isMember: false, hasPendingRequest: false } };
  },

  async getPrivateChannelRequests(channelId = null) {
    if (isDemoMode()) {
      return mockBackend.getPrivateChannelRequests(getStoredToken(), channelId);
    }
    const err = new Error(
      'Private channel join requests are unavailable on the unmodified live backend (no /api/channels/{channelId}/join-requests endpoints exist in sam-channel-backend).'
    );
    err.status = 501;
    throw err;
  },

  async requestJoinPrivateChannel(channelId, note = '') {
    if (isDemoMode()) {
      return mockBackend.requestJoinPrivateChannel(getStoredToken(), channelId, note);
    }
    const err = new Error(
      'Sending private channel join requests is unavailable on the unmodified live backend (no POST /api/channels/{channelId}/join-requests endpoint exists in sam-channel-backend).'
    );
    err.status = 501;
    throw err;
  },

  async acceptPrivateChannelRequest(channelId, requestId) {
    if (isDemoMode()) {
      return mockBackend.acceptPrivateChannelRequest(getStoredToken(), channelId, requestId);
    }
    const err = new Error(
      'Accepting private channel join requests is unavailable on the unmodified live backend (no approve endpoint exists in sam-channel-backend).'
    );
    err.status = 501;
    throw err;
  },

  async rejectPrivateChannelRequest(channelId, requestId) {
    if (isDemoMode()) {
      return mockBackend.rejectPrivateChannelRequest(getStoredToken(), channelId, requestId);
    }
    const err = new Error(
      'Declining private channel join requests is unavailable on the unmodified live backend (no reject endpoint exists in sam-channel-backend).'
    );
    err.status = 501;
    throw err;
  },
};
