import test from "node:test";
import assert from "node:assert/strict";
import {
  tokenExpiresAt,
  isTokenCurrent,
  getSessionToken,
  clearSession,
  clearInvalidSession,
  saveSession,
  handleSessionResponse,
  apiErrorMessage,
} from "../src/utils/session.js";

const now = 1_800_000_000_000;
const jwt = (exp, id = "test") =>
  [Buffer.from('{"alg":"HS256"}').toString("base64url"),
    Buffer.from(JSON.stringify({ id, exp })).toString("base64url"),
    "signature"].join(".");
const current = jwt(now / 1000 + 60);
const expired = jwt(now / 1000);
const newer = jwt(now / 1000 + 120, "new");
const mockStorage = (data = {}) => {
  const map = new Map(Object.entries(data));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  };
};

test("valid seven-day-style JWT is usable until its expiration boundary", () => {
  assert.equal(tokenExpiresAt(current), now + 60000);
  assert.equal(isTokenCurrent(current, now), true);
  assert.equal(isTokenCurrent(current, now + 60000), false);
  assert.equal(getSessionToken(mockStorage({ token: expired }), now), null);
  assert.equal(getSessionToken(mockStorage({ token: current }), now), current);
});

test("malformed, missing, null-like or exp-less tokens cannot appear logged in", () => {
  for (const invalid of [null, undefined, "", "null", "undefined", "a.b.c", jwt(undefined), jwt("1800000060"), jwt(0)]) {
    assert.equal(isTokenCurrent(invalid, now), false);
  }
});

test("clearing expired credentials preserves other browser data", () => {
  const storage = mockStorage({ token: expired, user: "old", userPhone: "test", favorites: "keep" });
  let notices = 0;
  assert.equal(clearInvalidSession(storage, () => notices++, now), true);
  for (const key of ["token", "user", "userPhone"]) assert.equal(storage.getItem(key), null);
  assert.equal(storage.getItem("favorites"), "keep");
  assert.equal(notices, 1);
});

test("a current session is not pruned or overwritten by an invalid login response", () => {
  const storage = mockStorage({ token: current, user: "old" });
  assert.equal(clearInvalidSession(storage, () => assert.fail(), now), false);
  assert.equal(saveSession({ token: expired, phone: "test" }, storage, () => assert.fail(), now), false);
  assert.equal(storage.getItem("token"), current);
});

test("successful SMS login updates token and cleans stale identity metadata", () => {
  const storage = mockStorage({ token: expired, user: "old" });
  let notices = 0;
  assert.equal(saveSession({ token: current, phone: "test" }, storage, () => notices++, now), true);
  assert.equal(storage.getItem("token"), current);
  assert.equal(storage.getItem("userPhone"), "test");
  assert.equal(storage.getItem("user"), null);
  assert.equal(notices, 1);
});

test("401 invalidates only the credentials used for that request", () => {
  const storage = mockStorage({ token: current, user: "old", userPhone: "test" });
  assert.equal(handleSessionResponse({ status: 401 }, current, storage, () => {}), true);
  assert.equal(storage.getItem("token"), null);
  assert.equal(storage.getItem("userPhone"), null);
});

test("late 401 cannot clear a new login or credentials from another tab", () => {
  const storage = mockStorage({ token: newer, userPhone: "new" });
  assert.equal(handleSessionResponse({ status: 401 }, current, storage, () => assert.fail()), true);
  assert.equal(handleSessionResponse({ status: 401 }, null, storage, () => assert.fail()), true);
  assert.equal(storage.getItem("token"), newer);
  assert.equal(storage.getItem("userPhone"), "new");
});

test("payment-required, duplicate, forbidden and server errors do not clear sessions", () => {
  const storage = mockStorage({ token: current });
  for (const status of [200, 201, 402, 403, 409, 500]) {
    assert.equal(handleSessionResponse({ status }, current, storage, () => assert.fail()), false);
  }
  assert.equal(storage.getItem("token"), current);
});

test("API error messages use error or message without accepting non-text values", () => {
  assert.equal(apiErrorMessage({ error: "duplicate", message: "other" }, "fallback"), "duplicate");
  assert.equal(apiErrorMessage({ message: "Token invalid sau expirat." }, "fallback"), "Token invalid sau expirat.");
  assert.equal(apiErrorMessage({ error: {}, message: "" }, "fallback"), "fallback");
  assert.equal(apiErrorMessage(null, "fallback"), "fallback");
});

test("explicit sign-out removes the account session but not unrelated data", () => {
  const storage = mockStorage({ token: current, user: "test", userPhone: "test", favorites: "keep" });
  assert.equal(clearSession(undefined, storage, () => {}), true);
  assert.equal(storage.getItem("token"), null);
  assert.equal(storage.getItem("favorites"), "keep");
});
