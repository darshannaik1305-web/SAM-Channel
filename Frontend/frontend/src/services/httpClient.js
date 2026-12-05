/**
 * Low-level HTTP Transport Layer
 * Handles Vite proxy (/api), CORS direct fallback, Bearer JWT header, and Spring Boot ApiResponse normalization.
 */

const PROXY_BASE = '/api';
const DIRECT_TARGETS = ['http://127.0.0.1:8080/api', 'http://localhost:8080/api'];
const TOKEN_KEY = 'sam_access_token';

export function isDemoMode() {
  return import.meta.env.VITE_DEMO_MODE === 'true';
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || null;
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function httpRequest(endpoint, options = {}) {
  const token = getStoredToken();

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  let response = null;
  let isProxyBadGateway = false;

  // 1. Primary: Vite dev proxy
  try {
    response = await fetch(`${PROXY_BASE}${endpoint}`, config);
    if (response.status === 502 || response.status === 503 || response.status === 504) {
      isProxyBadGateway = true;
    }
  } catch {
    isProxyBadGateway = true;
  }

  // 2. Fallback: Direct CORS call to Spring Boot (port 8080)
  if (isProxyBadGateway) {
    for (const directBase of DIRECT_TARGETS) {
      try {
        const directResp = await fetch(`${directBase}${endpoint}`, {
          ...config,
          credentials: 'include',
        });
        if (directResp.status !== 502 && directResp.status !== 503 && directResp.status !== 504) {
          response = directResp;
          isProxyBadGateway = false;
          break;
        }
      } catch {
        // Direct target unreachable
      }
    }
  }

  // 3. Backend offline
  if (isProxyBadGateway || !response) {
    const error = new Error(
      'Backend server is not running on port 8080. Please start the Spring Boot backend using: ./mvnw spring-boot:run'
    );
    error.status = 502;
    throw error;
  }

  // 4. Parse JSON response body if present
  let json = null;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      json = await response.json();
    } catch {
      json = null;
    }
  }

  // 5. Normalize non-2xx backend responses
  if (!response.ok) {
    const errorMessage = (json && json.message) || `Request failed with status ${response.status}`;
    const fieldErrors =
      json && json.data && typeof json.data === 'object' && !Array.isArray(json.data) ? json.data : null;

    const error = new Error(errorMessage);
    error.status = response.status;
    error.fieldErrors = fieldErrors;
    error.raw = json;
    throw error;
  }

  return json;
}

export async function checkBackendHealth() {
  if (isDemoMode()) {
    return true;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${PROXY_BASE}/auth/send-otp`, {
      method: 'OPTIONS',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (res.status !== 502 && res.status !== 503 && res.status !== 504 && res.status !== 0) {
      return true;
    }
  } catch {
    // Fall through to direct targets
  }

  for (const directBase of DIRECT_TARGETS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${directBase}/auth/send-otp`, {
        method: 'OPTIONS',
        signal: controller.signal,
        credentials: 'include',
      });
      clearTimeout(timeoutId);
      if (res.status !== 502 && res.status !== 503 && res.status !== 504 && res.status !== 0) {
        return true;
      }
    } catch {
      // Unreachable
    }
  }

  return false;
}
