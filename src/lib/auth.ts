import { useEffect, useState } from "react";

const KEY = "estimator_auth_user";

export interface AuthUser { username: string; }

export function getUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  useEffect(() => { setUser(getUser()); }, []);
  const login = (username: string) => {
    const u = { username };
    localStorage.setItem(KEY, JSON.stringify(u));
    setUser(u);
  };
  const logout = () => { localStorage.removeItem(KEY); setUser(null); };
  return { user, login, logout };
}
