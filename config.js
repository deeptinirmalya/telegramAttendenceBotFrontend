/**
 * Application Configuration
 * Centralizes API base URL, CSRF cookie handling, and authenticated fetch requests.
 */

const CONFIG = {
  BASE_URL: "https://otherimportantprojectapi.onrender.com/api/telegram-attendence-bot/",
  CSRF_COOKIE_NAME: "csrf_token",
  CSRF_HEADER_NAME: "X-CSRF-Token",
};

/**
 * Reads the CSRF token from localStorage (with document.cookie fallback).
 * Key/cookie name is defined inside CONFIG.CSRF_COOKIE_NAME for easy updates.
 * @returns {string|null} The CSRF token value, or null if not found.
 */
function getCsrfToken() {
  const cookieName = CONFIG.CSRF_COOKIE_NAME;
  const storedToken = localStorage.getItem(cookieName);
  if (storedToken) {
    return storedToken;
  }

  const cookies = document.cookie ? document.cookie.split(";") : [];

  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i].trim();
    if (cookie.startsWith(cookieName + "=")) {
      return decodeURIComponent(cookie.substring(cookieName.length + 1));
    }
  }
  return null;
}

/**
 * Wrapper around fetch() that automatically:
 * - Prepends CONFIG.BASE_URL
 * - Includes credentials (cookies)
 * - Attaches the X-Defender-Token header from getCsrfToken()
 *
 * @param {string} endpoint - API path (e.g. "/login")
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<Response>}
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${CONFIG.BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers || {});

  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const csrfToken = getCsrfToken();
  if (csrfToken) {
    headers.set(CONFIG.CSRF_HEADER_NAME, csrfToken);
  }

  return fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });
}
