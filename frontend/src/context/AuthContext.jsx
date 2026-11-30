import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);
const TOKEN_KEY = "hs_token";
const USER_KEY = "hs_user";

function homePathFor(user) {
  const perms = user?.permissions || [];
  if (user?.role === "admin" || perms.includes("access_admin_panel")) {
    return "/admin/dashboard";
  }
  return "/user/dashboard";
}

function readCachedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const cachedUser = readCachedUser();
  const cachedToken = localStorage.getItem(TOKEN_KEY) || "";
  const [user, setUser] = useState(cachedUser);
  const [token, setToken] = useState(cachedToken);
  // Don't block UI when we already have a cached session
  const [loading, setLoading] = useState(Boolean(cachedToken && !cachedUser));

  useEffect(() => {
    let alive = true;
    async function loadMe() {
      if (!token && !cachedUser) {
        if (alive) setLoading(false);
        return;
      }
      try {
        const { data } = await api.get("/auth/me");
        if (!alive) return;
        setUser(data.user);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      } catch {
        if (!alive) return;
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken("");
        setUser(null);
      } finally {
        if (alive) setLoading(false);
      }
    }
    loadMe();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function persistSession(nextToken, nextUser) {
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
    }
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    persistSession(data.token, data.user);
    return data.user;
  }

  async function signup(name, email, password) {
    const { data } = await api.post("/auth/signup", { name, email, password });
    persistSession(data.token, data.user);
    return data.user;
  }

  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch {
      // cookie/session may already be gone
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setUser(null);
  }

  function setSessionUser(nextUser) {
    setUser(nextUser);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  }

  async function updateProfile({ name }) {
    const { data } = await api.patch("/auth/me", { name });
    setSessionUser(data.user);
    return data.user;
  }

  async function changePassword({ currentPassword, newPassword }) {
    const { data } = await api.post("/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return data;
  }

  const permissions = user?.permissions || [];

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      permissions,
      isAuthenticated: Boolean(user && (token || user)),
      isAdmin: user?.role === "admin" || permissions.includes("access_admin_panel"),
      hasPermission: (key) => permissions.includes(key),
      hasAnyPermission: (keys = []) => keys.some((key) => permissions.includes(key)),
      homePath: homePathFor(user),
      login,
      signup,
      logout,
      updateProfile,
      changePassword,
      setSessionUser,
    }),
    [user, token, loading, permissions]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export { homePathFor };
