export const SESSION_EVENT = "oltenita:session-changed";
export const SESSION_EXPIRED_MESSAGE =
  "Sesiunea ta a expirat. Autentifică-te din nou pentru a continua.";

// This is a client-side UX check only. The API still verifies the JWT signature.
export function tokenExpiresAt(token) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((p) => !/^[A-Za-z0-9_-]+$/.test(p))) return null;
  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = payload.padEnd(Math.ceil(payload.length / 4) * 4, "=");
    const { exp } = JSON.parse(atob(padded));
    return typeof exp === "number" && Number.isFinite(exp * 1000) && exp > 0
      ? exp * 1000
      : null;
  } catch {
    return null;
  }
}

export function isTokenCurrent(token, now = Date.now()) {
  const expiresAt = tokenExpiresAt(token);
  return expiresAt !== null && expiresAt > now;
}

export function getSessionToken(storage = globalThis.localStorage, now = Date.now()) {
  const token = storage?.getItem("token");
  return isTokenCurrent(token, now) ? token : null;
}

function announceSession() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(SESSION_EVENT));
}

// Do not invalidate a newer login if a request made with an old token returns 401.
export function clearSession(
  expectedToken = undefined,
  storage = globalThis.localStorage,
  notify = announceSession
) {
  if (!storage) return false;
  if (expectedToken !== undefined && storage.getItem("token") !== expectedToken) {
    return false;
  }
  for (const key of ["token", "user", "userPhone"]) storage.removeItem(key);
  notify();
  return true;
}

export function clearInvalidSession(
  storage = globalThis.localStorage,
  notify = announceSession,
  now = Date.now()
) {
  const raw = storage?.getItem("token");
  if (raw !== null && raw !== undefined && !isTokenCurrent(raw, now)) {
    return clearSession(raw, storage, notify);
  }
  return false;
}

export function saveSession(
  { token, phone, user },
  storage = globalThis.localStorage,
  notify = announceSession,
  now = Date.now()
) {
  if (!storage || !isTokenCurrent(token, now)) return false;
  if (user) storage.setItem("user", JSON.stringify(user));
  else storage.removeItem("user");
  storage.setItem("userPhone", phone);
  storage.setItem("token", token);
  notify();
  return true;
}

export function handleSessionResponse(
  response,
  sentToken,
  storage = globalThis.localStorage,
  notify = announceSession
) {
  if (response?.status !== 401) return false;
  // A request without a token must not clear a login completed meanwhile.
  if (sentToken) clearSession(sentToken, storage, notify);
  return true;
}

export function apiErrorMessage(data, fallback) {
  for (const value of [data?.error, data?.message]) {
    if (typeof value === "string" && value.trim()) return value;
  }
  return fallback;
}
