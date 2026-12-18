import { useEffect, useState } from "react";
import {
  SESSION_EVENT,
  clearInvalidSession,
  getSessionToken,
  tokenExpiresAt,
} from "../utils/session.js";

export default function useAuth() {
  const [token, setToken] = useState(() => getSessionToken());

  useEffect(() => {
    let timer;
    const refresh = () => {
      clearTimeout(timer);
      clearInvalidSession();
      const current = getSessionToken();
      setToken(current);
      if (current) {
        const delay = Math.min(
          Math.max(tokenExpiresAt(current) - Date.now(), 0),
          2147483647
        );
        timer = setTimeout(refresh, delay);
      }
    };
    window.addEventListener(SESSION_EVENT, refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    refresh();
    return () => {
      clearTimeout(timer);
      window.removeEventListener(SESSION_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return { isLoggedIn: Boolean(token), token };
}

