/**
 * Pure Client-Side Validation Rules
 * Mirrors Spring Boot Jakarta Bean Validation constraints in sam-channel-backend
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-={}\[\]:;"'<>,./|~`])[A-Za-z\d@$!%*?&#^()_+\-={}\[\]:;"'<>,./|~`]{8,}$/;
const OTP_REGEX = /^\d{6}$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export function evaluatePassword(password) {
  const pwd = password || '';
  const rules = {
    minLength: pwd.length >= 8,
    maxLength: pwd.length <= 64,
    hasUpper: /[A-Z]/.test(pwd),
    hasLower: /[a-z]/.test(pwd),
    hasNumber: /\d/.test(pwd),
    hasSpecial: /[@$!%*?&#^()_+\-={}\[\]:;"'<>,./|~`]/.test(pwd),
  };

  const score = [rules.minLength, rules.hasUpper, rules.hasLower, rules.hasNumber, rules.hasSpecial].filter(Boolean).length;

  let level = 'weak';
  let label = 'Too Weak';
  if (pwd.length === 0) {
    level = 'weak';
    label = 'Too Weak';
  } else if (score <= 2) {
    level = 'weak';
    label = 'Weak';
  } else if (score <= 4) {
    level = 'fair';
    label = 'Fair';
  } else if (pwd.length < 12) {
    level = 'good';
    label = 'Good';
  } else {
    level = 'strong';
    label = 'Strong & Valid';
  }

  return {
    rules,
    score,
    level,
    label,
    isValid: PASSWORD_REGEX.test(pwd) && rules.maxLength,
  };
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const trimmedEmail = (email || '').trim();

  if (!trimmedEmail) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Invalid email format';
  }

  if (!password) {
    errors.password = 'Password is required';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {};
  const trimmedName = (name || '').trim();
  const trimmedEmail = (email || '').trim();

  if (!trimmedName) {
    errors.name = 'Name is required';
  } else if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters';
  }

  if (!trimmedEmail) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Invalid email format';
  }

  const pwdCheck = evaluatePassword(password);
  if (!password) {
    errors.password = 'Password is required';
  } else if (password.length < 8 || password.length > 64) {
    errors.password = 'Password must be between 8 and 64 characters long';
  } else if (!pwdCheck.isValid) {
    errors.password =
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm password is required';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateOtpCode(otp) {
  return typeof otp === 'string' && OTP_REGEX.test(otp.trim());
}

export function validateCreateChannelForm({ name, description, channelType }) {
  const errors = {};
  const trimmedName = (name || '').trim();
  const trimmedDesc = (description || '').trim();

  if (!trimmedName) {
    errors.name = 'Channel name is required';
  } else if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Channel name must be between 3 and 100 characters';
  }

  if (trimmedDesc.length > 500) {
    errors.description = 'Description must not exceed 500 characters';
  }

  if (!['PUBLIC', 'PRIVATE'].includes(channelType)) {
    errors.channelType = 'Channel type is required (PUBLIC or PRIVATE)';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateAssignAdminForm({ userId }) {
  const errors = {};
  if (!userId || !userId.trim()) {
    errors.userId = 'User ID is required';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateOptionalAdminProfile({ adminName, adminEmail }) {
  const errors = {};
  const name = (adminName || '').trim();
  const email = (adminEmail || '').trim();

  if (!name && !email) {
    return { valid: true, provided: false, errors };
  }

  if (!name || name.length < 2 || name.length > 100) {
    errors.adminName = 'Channel admin username must be between 2 and 100 characters';
  }

  if (!email) {
    errors.adminEmail = 'Channel admin email is required';
  } else if (!isValidEmail(email)) {
    errors.adminEmail = 'Invalid email format';
  }

  return { valid: Object.keys(errors).length === 0, provided: true, errors };
}
