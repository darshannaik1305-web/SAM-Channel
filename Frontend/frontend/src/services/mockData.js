/**
 * Pure Frontend Demo Mode Data & Simulation Store
 * Used ONLY when import.meta.env.VITE_DEMO_MODE === 'true'.
 * Leaves sam-channel-backend completely untouched.
 */

export const DEMO_OTP_CODE = '123456';

export const DEMO_CREDENTIALS = [
  {
    label: 'Super Admin',
    email: 'superadmin@samchannel.dev',
    password: 'DemoUser@123',
    role: 'SUPER_ADMIN',
    id: 'demo-super-admin-001',
    name: 'Samira Vance',
  },
  {
    label: 'Standard User',
    email: 'user@samchannel.dev',
    password: 'DemoUser@123',
    role: 'USER',
    id: 'demo-user-002',
    name: 'Alex Rivera',
  },
  {
    label: 'Channel Admin',
    email: 'channeladmin@samchannel.dev',
    password: 'DemoUser@123',
    role: 'CHANNEL_ADMIN',
    id: 'demo-channel-admin-003',
    name: 'Jordan Patel',
  },
];

const demoUsers = [
  ...DEMO_CREDENTIALS.map(u => ({ ...u })),
  {
    id: 'demo-user-004',
    name: 'Maya Chen',
    email: 'maya@samchannel.dev',
    password: 'DemoUser@123',
    role: 'USER',
  },
  {
    id: 'demo-user-005',
    name: 'Priya Nair',
    email: 'priya@samchannel.dev',
    password: 'DemoUser@123',
    role: 'USER',
  },
  {
    id: 'demo-user-006',
    name: 'Rohan Mehta',
    email: 'rohan@samchannel.dev',
    password: 'DemoUser@123',
    role: 'USER',
  },
  {
    id: 'demo-user-007',
    name: 'Elena Brooks',
    email: 'elena@samchannel.dev',
    password: 'DemoUser@123',
    role: 'USER',
  },
];

const demoChannels = [
  {
    id: 'ch-public-announcements',
    name: 'General Announcements',
    description: 'Company-wide updates, release milestones, and verified platform broadcasts.',
    channelType: 'PUBLIC',
    createdBy: 'demo-super-admin-001',
    createdAt: '2026-12-01T09:00:00Z',
    updatedAt: '2026-12-04T14:30:00Z',
    active: true,
  },
  {
    id: 'ch-private-engineering',
    name: 'Engineering Core',
    description: 'Private architecture channel for Spring Boot security, MongoDB schemas, and API design.',
    channelType: 'PRIVATE',
    createdBy: 'demo-super-admin-001',
    createdAt: '2026-12-02T11:15:00Z',
    updatedAt: '2026-12-05T08:45:00Z',
    active: true,
  },
  {
    id: 'ch-public-editorial',
    name: 'Design & Editorial',
    description: 'Soft Neo-Brutalist brand guidelines, Swiss grid typography, and Bento component specs.',
    channelType: 'PUBLIC',
    createdBy: 'demo-super-admin-001',
    createdAt: '2026-12-03T16:20:00Z',
    updatedAt: '2026-12-03T16:20:00Z',
    active: true,
  },
  {
    id: 'ch-private-secops',
    name: 'Security Operations',
    description: 'Restricted channel covering OTP rate limits, JWT rotation policies, and audit trails.',
    channelType: 'PRIVATE',
    createdBy: 'demo-super-admin-001',
    createdAt: '2026-12-04T10:05:00Z',
    updatedAt: '2026-12-05T09:10:00Z',
    active: true,
  },
];

// Map of channelId -> [{ userId, assignedAt }]
const demoAssignments = {
  'ch-public-announcements': [
    { userId: 'demo-user-002', assignedAt: '2026-12-01T10:00:00Z' },
  ],
  'ch-private-engineering': [
    { userId: 'demo-user-004', assignedAt: '2026-12-03T10:00:00Z' },
    { userId: 'demo-channel-admin-003', assignedAt: '2026-12-03T11:00:00Z' },
  ],
  'ch-private-secops': [
    { userId: 'demo-user-004', assignedAt: '2026-12-04T12:15:00Z' },
    { userId: 'demo-channel-admin-003', assignedAt: '2026-12-04T13:00:00Z' },
  ],
};

// Pending & handled join requests for PRIVATE channels
const demoJoinRequests = [
  {
    id: 'req-001',
    channelId: 'ch-private-engineering',
    userId: 'demo-user-005',
    name: 'Priya Nair',
    email: 'priya@samchannel.dev',
    note: 'Need access to Spring Boot API architecture updates.',
    status: 'PENDING',
    requestedAt: '2026-12-05T08:15:00Z',
  },
  {
    id: 'req-002',
    channelId: 'ch-private-engineering',
    userId: 'demo-user-006',
    name: 'Rohan Mehta',
    email: 'rohan@samchannel.dev',
    note: 'Joining the backend integration sprint.',
    status: 'PENDING',
    requestedAt: '2026-12-05T09:40:00Z',
  },
  {
    id: 'req-003',
    channelId: 'ch-private-secops',
    userId: 'demo-user-007',
    name: 'Elena Brooks',
    email: 'elena@samchannel.dev',
    note: 'Requesting access for JWT security review.',
    status: 'PENDING',
    requestedAt: '2026-12-05T10:20:00Z',
  },
];

// Map of channelId -> [{ userId, joinedAt }] (regular non-admin members per channel)
const demoChannelMembers = {
  'ch-public-announcements': [
    { userId: 'demo-user-004', joinedAt: '2026-12-02T09:15:00Z' },
    { userId: 'demo-channel-admin-003', joinedAt: '2026-12-02T11:30:00Z' },
  ],
  'ch-private-engineering': [
    { userId: 'demo-user-004', joinedAt: '2026-12-03T14:20:00Z' },
  ],
  'ch-public-editorial': [
    { userId: 'demo-user-002', joinedAt: '2026-12-04T08:45:00Z' },
    { userId: 'demo-user-004', joinedAt: '2026-12-04T09:10:00Z' },
  ],
  'ch-private-secops': [
    { userId: 'demo-user-004', joinedAt: '2026-12-04T15:00:00Z' },
  ],
};

function toBase64Url(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach(b => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function buildDemoJwt(user) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = toBase64Url({ alg: 'HS256', typ: 'JWT' });
  const payload = toBase64Url({
    sub: user.email,
    userId: user.id,
    role: user.role,
    demoMode: true,
    iat: nowSec,
    exp: nowSec + 86400,
  });
  return `${header}.${payload}.demo-signature-not-for-backend`;
}

function createError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
  };
}

function getActiveDemoUser(token) {
  if (!token) return null;
  try {
    const payloadPart = token.split('.')[1];
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const decoded = JSON.parse(atob(padded));
    return demoUsers.find(u => u.id === decoded.userId || u.email === decoded.sub) || null;
  } catch {
    return null;
  }
}

export const mockBackend = {
  async sendOtp(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized) {
      throw createError('Email is required', 400);
    }
    if (demoUsers.some(u => u.email === normalized)) {
      throw createError('An account with this email is already registered', 409);
    }
    return {
      success: true,
      message: `Demo OTP ready! Use code ${DEMO_OTP_CODE} on the next step.`,
    };
  },

  async register({ name, email, otp, password, confirmPassword }) {
    if (password !== confirmPassword) {
      throw createError('Passwords do not match', 401);
    }
    const normalized = String(email || '').trim().toLowerCase();
    if (demoUsers.some(u => u.email === normalized)) {
      throw createError('An account with this email is already registered', 409);
    }
    if (String(otp || '').trim() !== DEMO_OTP_CODE) {
      throw createError(`Invalid Demo OTP. Please enter ${DEMO_OTP_CODE}.`, 400);
    }

    const newUser = {
      id: `demo-user-${String(demoUsers.length + 1).padStart(3, '0')}`,
      name: String(name || '').trim(),
      email: normalized,
      password,
      role: 'USER',
    };
    demoUsers.push(newUser);

    return {
      success: true,
      message: 'Registration successful (Demo Mode)',
      data: sanitizeUser(newUser),
    };
  },

  async login(email, password) {
    const normalized = String(email || '').trim().toLowerCase();
    const user = demoUsers.find(u => u.email === normalized);
    if (!user || user.password !== password) {
      throw createError('Invalid email or password', 401);
    }

    const accessToken = buildDemoJwt(user);
    return {
      success: true,
      message: 'Login successful (Demo Mode)',
      data: {
        accessToken,
        tokenType: 'Bearer',
        user: sanitizeUser(user),
      },
    };
  },

  async getCurrentUser(token) {
    const user = getActiveDemoUser(token);
    if (!user) {
      throw createError('Unauthorized access', 401);
    }
    return {
      success: true,
      message: 'User details fetched successfully (Demo Mode)',
      data: sanitizeUser(user),
    };
  },

  async getAllChannels(token) {
    const user = getActiveDemoUser(token);
    if (!user) throw createError('Unauthorized access', 401);
    return {
      success: true,
      message: 'Channels retrieved successfully (Demo Mode)',
      data: [...demoChannels],
    };
  },

  async getChannelById(token, channelId) {
    const user = getActiveDemoUser(token);
    if (!user) throw createError('Unauthorized access', 401);
    const channel = demoChannels.find(c => c.id === String(channelId || '').trim());
    if (!channel) {
      throw createError(`Channel not found with ID: ${channelId}`, 404);
    }
    return {
      success: true,
      message: 'Channel details retrieved successfully (Demo Mode)',
      data: { ...channel },
    };
  },

  async createChannel(token, { name, description, channelType }) {
    const user = getActiveDemoUser(token);
    if (!user) throw createError('Unauthorized access', 401);
    if (user.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const normalizedName = String(name || '').trim();
    if (demoChannels.some(c => c.name.toLowerCase() === normalizedName.toLowerCase())) {
      throw createError(`A channel with name '${normalizedName}' already exists.`, 409);
    }

    const now = new Date().toISOString();
    const created = {
      id: `ch-${normalizedName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom'}-${Date.now().toString().slice(-4)}`,
      name: normalizedName,
      description: description ? String(description).trim() : '',
      channelType,
      createdBy: user.id,
      createdAt: now,
      updatedAt: now,
      active: true,
    };
    demoChannels.unshift(created);

    return {
      success: true,
      message: 'Channel created successfully (Demo Mode)',
      data: { ...created },
    };
  },

  async getChannelAdmins(token, channelId) {
    const user = getActiveDemoUser(token);
    if (!user) throw createError('Unauthorized access', 401);
    if (user.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const channel = demoChannels.find(c => c.id === String(channelId || '').trim());
    if (!channel) {
      throw createError(`Channel not found with ID: ${channelId}`, 404);
    }

    const records = demoAssignments[channel.id] || [];
    const admins = records
      .map(rec => {
        const target = demoUsers.find(u => u.id === rec.userId);
        if (!target) return null;
        return {
          userId: target.id,
          name: target.name,
          email: target.email,
          role: target.role,
          assignedAt: rec.assignedAt,
        };
      })
      .filter(Boolean);

    return {
      success: true,
      message: 'Assigned channel admins retrieved successfully (Demo Mode)',
      data: admins,
    };
  },

  async assignChannelAdmin(token, channelId, userId) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);
    if (actor.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const channel = demoChannels.find(c => c.id === String(channelId || '').trim());
    if (!channel) {
      throw createError(`Channel not found with ID: ${channelId}`, 404);
    }

    const target = demoUsers.find(u => u.id === String(userId || '').trim());
    if (!target) {
      throw createError(`User not found with ID: ${userId}`, 404);
    }

    if (target.role === 'SUPER_ADMIN') {
      throw createError('Super Admin accounts cannot be assigned as Channel Admins.', 400);
    }
    if (target.role !== 'USER') {
      throw createError('Only registered users with USER role can be assigned as Channel Admins.', 400);
    }

    const existing = demoAssignments[channel.id] || [];
    if (existing.some(a => a.userId === target.id)) {
      throw createError(`User '${target.email}' is already an assigned admin for channel '${channel.name}'.`, 409);
    }

    const assignedAt = new Date().toISOString();
    demoAssignments[channel.id] = [...existing, { userId: target.id, assignedAt }];

    return {
      success: true,
      message: 'Channel admin assigned successfully (Demo Mode)',
      data: {
        userId: target.id,
        name: target.name,
        email: target.email,
        role: target.role,
        assignedAt,
      },
    };
  },

  async assignChannelAdminByProfile(token, channelId, { name, email }) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);
    if (actor.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const channel = demoChannels.find(c => c.id === String(channelId || '').trim());
    if (!channel) {
      throw createError(`Channel not found with ID: ${channelId}`, 404);
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const trimmedName = String(name || '').trim();

    let target = demoUsers.find(u => u.email === normalizedEmail);
    if (!target) {
      target = {
        id: `demo-user-${String(demoUsers.length + 1).padStart(3, '0')}`,
        name: trimmedName,
        email: normalizedEmail,
        password: 'DemoUser@123',
        role: 'USER',
      };
      demoUsers.push(target);
    } else {
      if (target.role === 'SUPER_ADMIN') {
        throw createError('Super Admin accounts cannot be assigned as Channel Admins.', 400);
      }
      if (target.role !== 'USER') {
        throw createError('Only registered users with USER role can be assigned as Channel Admins.', 400);
      }
    }

    const existing = demoAssignments[channel.id] || [];
    if (existing.some(a => a.userId === target.id)) {
      throw createError(`User '${target.email}' is already an assigned admin for channel '${channel.name}'.`, 409);
    }

    const assignedAt = new Date().toISOString();
    demoAssignments[channel.id] = [...existing, { userId: target.id, assignedAt }];
    demoChannelMembers[channel.id] = (demoChannelMembers[channel.id] || []).filter(m => m.userId !== target.id);

    return {
      success: true,
      message: `Assigned '${target.name}' (${target.email}) as Channel Admin (Demo Mode)`,
      data: {
        userId: target.id,
        name: target.name,
        email: target.email,
        role: target.role,
        assignedAt,
      },
    };
  },

  async getChannelUsers(token, channelId) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);
    if (actor.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const channel = demoChannels.find(c => c.id === String(channelId || '').trim());
    if (!channel) {
      throw createError(`Channel not found with ID: ${channelId}`, 404);
    }

    const adminIds = new Set((demoAssignments[channel.id] || []).map(a => a.userId));
    const members = (demoChannelMembers[channel.id] || [])
      .filter(m => !adminIds.has(m.userId))
      .map(m => {
        const u = demoUsers.find(user => user.id === m.userId);
        if (!u) return null;
        return {
          userId: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          joinedAt: m.joinedAt,
        };
      })
      .filter(Boolean);

    return {
      success: true,
      message: 'Channel users retrieved successfully (Demo Mode)',
      data: members,
    };
  },

  async demoteChannelAdmin(token, channelId, userId) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);
    if (actor.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const channel = demoChannels.find(c => c.id === String(channelId || '').trim());
    if (!channel) throw createError(`Channel not found with ID: ${channelId}`, 404);

    const targetId = String(userId || '').trim();
    const existingAdmins = demoAssignments[channel.id] || [];
    if (!existingAdmins.some(a => a.userId === targetId)) {
      throw createError('User is not an admin of this channel.', 404);
    }

    demoAssignments[channel.id] = existingAdmins.filter(a => a.userId !== targetId);
    const currentMembers = demoChannelMembers[channel.id] || [];
    if (!currentMembers.some(m => m.userId === targetId)) {
      demoChannelMembers[channel.id] = [...currentMembers, { userId: targetId, joinedAt: new Date().toISOString() }];
    }

    const target = demoUsers.find(u => u.id === targetId);
    return {
      success: true,
      message: `Demoted '${target ? target.name : targetId}' to Channel User (Demo Mode)`,
    };
  },

  async promoteUserToAdmin(token, channelId, userId) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);
    if (actor.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const channel = demoChannels.find(c => c.id === String(channelId || '').trim());
    if (!channel) throw createError(`Channel not found with ID: ${channelId}`, 404);

    const targetId = String(userId || '').trim();
    const target = demoUsers.find(u => u.id === targetId);
    if (!target) throw createError(`User not found with ID: ${targetId}`, 404);
    if (target.role === 'SUPER_ADMIN') {
      throw createError('Super Admin accounts cannot be assigned as Channel Admins.', 400);
    }

    const existingAdmins = demoAssignments[channel.id] || [];
    if (!existingAdmins.some(a => a.userId === target.id)) {
      demoAssignments[channel.id] = [...existingAdmins, { userId: target.id, assignedAt: new Date().toISOString() }];
    }
    demoChannelMembers[channel.id] = (demoChannelMembers[channel.id] || []).filter(m => m.userId !== target.id);

    return {
      success: true,
      message: `Promoted '${target.name}' to Channel Admin (Demo Mode)`,
    };
  },

  async addChannelUser(token, channelId, { name, email }) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);
    if (actor.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const channel = demoChannels.find(c => c.id === String(channelId || '').trim());
    if (!channel) throw createError(`Channel not found with ID: ${channelId}`, 404);

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const trimmedName = String(name || '').trim();

    let target = demoUsers.find(u => u.email === normalizedEmail);
    if (!target) {
      target = {
        id: `demo-user-${String(demoUsers.length + 1).padStart(3, '0')}`,
        name: trimmedName,
        email: normalizedEmail,
        password: 'DemoUser@123',
        role: 'USER',
      };
      demoUsers.push(target);
    }

    if (target.role === 'SUPER_ADMIN') {
      throw createError('Super Admin accounts cannot be added as channel users.', 400);
    }

    const isAdmin = (demoAssignments[channel.id] || []).some(a => a.userId === target.id);
    if (isAdmin) {
      throw createError(`'${target.email}' is already a Channel Admin in this channel.`, 409);
    }

    const currentMembers = demoChannelMembers[channel.id] || [];
    if (currentMembers.some(m => m.userId === target.id)) {
      throw createError(`'${target.email}' is already a member of '${channel.name}'.`, 409);
    }

    const joinedAt = new Date().toISOString();
    demoChannelMembers[channel.id] = [...currentMembers, { userId: target.id, joinedAt }];

    return {
      success: true,
      message: `Added '${target.name}' (${target.email}) to channel (Demo Mode)`,
      data: {
        userId: target.id,
        name: target.name,
        email: target.email,
        role: target.role,
        joinedAt,
      },
    };
  },

  async removeChannelUser(token, channelId, userId) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);
    if (actor.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const channel = demoChannels.find(c => c.id === String(channelId || '').trim());
    if (!channel) throw createError(`Channel not found with ID: ${channelId}`, 404);

    const targetId = String(userId || '').trim();
    demoChannelMembers[channel.id] = (demoChannelMembers[channel.id] || []).filter(m => m.userId !== targetId);

    return {
      success: true,
      message: 'User removed from channel (Demo Mode)',
    };
  },

  async deleteChannel(token, channelId) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);
    if (actor.role !== 'SUPER_ADMIN') {
      throw createError('Access denied. Insufficient permissions.', 403);
    }

    const idx = demoChannels.findIndex(c => c.id === String(channelId || '').trim());
    if (idx === -1) {
      throw createError(`Channel not found with ID: ${channelId}`, 404);
    }

    const [removed] = demoChannels.splice(idx, 1);
    delete demoAssignments[removed.id];
    delete demoChannelMembers[removed.id];
    for (let i = demoJoinRequests.length - 1; i >= 0; i--) {
      if (demoJoinRequests[i].channelId === removed.id) {
        demoJoinRequests.splice(i, 1);
      }
    }

    return {
      success: true,
      message: `Channel '${removed.name}' deleted (Demo Mode)`,
    };
  },

  async getMyMembershipStatus(token, channelId) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);

    const chId = String(channelId || '').trim();
    const isAdmin =
      actor.role === 'SUPER_ADMIN' ||
      actor.role === 'CHANNEL_ADMIN' ||
      (demoAssignments[chId] || []).some(a => a.userId === actor.id);
    const isMember = (demoChannelMembers[chId] || []).some(m => m.userId === actor.id);
    const pendingRequest = demoJoinRequests.find(
      r => r.channelId === chId && r.userId === actor.id && r.status === 'PENDING'
    );

    return {
      success: true,
      data: {
        isAdmin,
        isMember,
        hasPendingRequest: !!pendingRequest,
      },
    };
  },

  async getPrivateChannelRequests(token, channelId = null) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);

    const canManageChannel = chId =>
      actor.role === 'SUPER_ADMIN' ||
      actor.role === 'CHANNEL_ADMIN' ||
      (demoAssignments[chId] || []).some(a => a.userId === actor.id);

    if (channelId) {
      const chId = String(channelId).trim();
      const channel = demoChannels.find(c => c.id === chId);
      if (!channel) throw createError(`Channel not found with ID: ${channelId}`, 404);
      if (!canManageChannel(chId)) {
        throw createError('Only a Channel Admin or Super Admin can view private channel requests.', 403);
      }
      const list = demoJoinRequests
        .filter(r => r.channelId === chId)
        .map(r => ({ ...r, channelName: channel.name, channelType: channel.channelType }));
      return { success: true, data: list };
    }

    const list = demoJoinRequests
      .filter(r => {
        const ch = demoChannels.find(c => c.id === r.channelId);
        return ch && ch.channelType === 'PRIVATE' && canManageChannel(ch.id);
      })
      .map(r => {
        const ch = demoChannels.find(c => c.id === r.channelId);
        return { ...r, channelName: ch ? ch.name : r.channelId, channelType: ch ? ch.channelType : 'PRIVATE' };
      });

    return { success: true, data: list };
  },

  async requestJoinPrivateChannel(token, channelId, note = '') {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);

    const chId = String(channelId || '').trim();
    const channel = demoChannels.find(c => c.id === chId);
    if (!channel) throw createError(`Channel not found with ID: ${channelId}`, 404);
    if (channel.channelType !== 'PRIVATE') {
      throw createError('Join requests are only required for PRIVATE channels.', 400);
    }

    const isAdmin =
      actor.role === 'SUPER_ADMIN' || (demoAssignments[chId] || []).some(a => a.userId === actor.id);
    const isMember = (demoChannelMembers[chId] || []).some(m => m.userId === actor.id);
    if (isAdmin || isMember) {
      throw createError('You already have access to this private channel.', 409);
    }

    if (demoJoinRequests.some(r => r.channelId === chId && r.userId === actor.id && r.status === 'PENDING')) {
      throw createError('You already have a pending join request for this channel.', 409);
    }

    const req = {
      id: `req-${Date.now().toString().slice(-5)}`,
      channelId: chId,
      userId: actor.id,
      name: actor.name,
      email: actor.email,
      note: String(note || '').trim() || 'Requesting access to join this private channel.',
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
    };
    demoJoinRequests.unshift(req);

    return {
      success: true,
      message: `Join request sent for '${channel.name}' (Demo Mode)`,
      data: { ...req },
    };
  },

  async acceptPrivateChannelRequest(token, channelId, requestId) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);

    const chId = String(channelId || '').trim();
    const canManage =
      actor.role === 'SUPER_ADMIN' ||
      actor.role === 'CHANNEL_ADMIN' ||
      (demoAssignments[chId] || []).some(a => a.userId === actor.id);

    if (!canManage) {
      throw createError('Access denied. Only Channel Admins can accept join requests.', 403);
    }

    const req = demoJoinRequests.find(r => r.id === requestId && r.channelId === chId);
    if (!req) throw createError('Join request not found.', 404);
    if (req.status !== 'PENDING') {
      throw createError(`Request has already been ${req.status.toLowerCase()}.`, 400);
    }

    req.status = 'APPROVED';
    const currentMembers = demoChannelMembers[chId] || [];
    if (!currentMembers.some(m => m.userId === req.userId)) {
      demoChannelMembers[chId] = [...currentMembers, { userId: req.userId, joinedAt: new Date().toISOString() }];
    }

    return {
      success: true,
      message: `Accepted ${req.name}'s request to join the channel (Demo Mode)`,
      data: { ...req },
    };
  },

  async rejectPrivateChannelRequest(token, channelId, requestId) {
    const actor = getActiveDemoUser(token);
    if (!actor) throw createError('Unauthorized access', 401);

    const chId = String(channelId || '').trim();
    const canManage =
      actor.role === 'SUPER_ADMIN' ||
      actor.role === 'CHANNEL_ADMIN' ||
      (demoAssignments[chId] || []).some(a => a.userId === actor.id);

    if (!canManage) {
      throw createError('Access denied. Only Channel Admins can decline join requests.', 403);
    }

    const req = demoJoinRequests.find(r => r.id === requestId && r.channelId === chId);
    if (!req) throw createError('Join request not found.', 404);
    if (req.status !== 'PENDING') {
      throw createError(`Request has already been ${req.status.toLowerCase()}.`, 400);
    }

    req.status = 'REJECTED';
    return {
      success: true,
      message: `Declined ${req.name}'s join request (Demo Mode)`,
      data: { ...req },
    };
  },
};
