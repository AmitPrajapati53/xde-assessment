const TOKEN_STORAGE_KEY = "moodboard_token";
const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(
  /\/+$/,
  ""
);

export class ApiError extends Error {
  constructor(message, { status = 0, code = "REQUEST_FAILED", details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function apiRequest(
  path,
  { method = "GET", body, auth = true, signal } = {}
) {
  const headers = { Accept: "application/json" };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError(
      "Could not connect to the server. Please check that the API is running.",
      { status: 0, code: "NETWORK_ERROR" }
    );
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const errObj = payload?.error;
    const message =
      errObj?.message ||
      (response.status === 401
        ? "Please log in to continue."
        : `Request failed (${response.status}).`);
    const code = errObj?.code || `HTTP_${response.status}`;
    const details = errObj?.details ?? null;

    if (response.status === 401 && auth && typeof unauthorizedHandler === "function") {
      unauthorizedHandler();
    }

    throw new ApiError(message, {
      status: response.status,
      code,
      details,
    });
  }

  return payload;
}

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: "GET" }),
  post: (path, body, options) => apiRequest(path, { ...options, method: "POST", body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: "PUT", body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: "PATCH", body }),
  delete: (path, options) => apiRequest(path, { ...options, method: "DELETE" }),
};

const ARTIC_IIIF_RE = /^https?:\/\/www\.artic\.edu\/iiif\/2\/([0-9a-fA-F-]+)\//;

export function resolveImageUrl(url) {
  if (!url) return "";
  if (url.startsWith("/")) {
    return `${API_BASE_URL}${url}`;
  }
  const match = url.match(ARTIC_IIIF_RE);
  if (match) {
    return `${API_BASE_URL}/search/image/${match[1]}?w=400`;
  }
  return url;
}
