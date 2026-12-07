import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AdminAuthContext = createContext(null);

const TOKEN_KEY = 'mehfil_admin_token';
const USER_KEY  = 'mehfil_admin_user';
const API_BASE  = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/* ── Safe localStorage helpers (quota-safe) ─────────────────── */
function safeSave(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    // Quota exceeded — clear everything non-essential and retry once
    console.warn('[AdminAuth] localStorage quota exceeded — clearing stale data and retrying.');
    try {
      // Remove every key that isn't our two auth keys
      const keysToKeep = new Set([TOKEN_KEY, USER_KEY]);
      Object.keys(localStorage).forEach((k) => {
        if (!keysToKeep.has(k)) localStorage.removeItem(k);
      });
      localStorage.setItem(key, value);
    } catch {
      console.error('[AdminAuth] localStorage still full after cleanup. Auth will not persist across reloads.');
    }
  }
}

function safeRemove(...keys) {
  keys.forEach((k) => { try { localStorage.removeItem(k); } catch {} });
}

/* ── Keep only the fields we actually need ───────────────────── */
function pickUser(user) {
  return {
    id:     user.id    || user._id  || '',
    name:   user.name  || '',
    email:  user.email || '',
    role:   user.role  || user.urole || 'admin',
    avatar: user.avatar || user.image || '',
  };
}

/* ═══════════════════════════════════════════════════════════════
   PROVIDER
═══════════════════════════════════════════════════════════════ */
export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  /* ── Restore session on mount ── */
  useEffect(() => {
    const token    = localStorage.getItem(TOKEN_KEY);
    const userJson = localStorage.getItem(USER_KEY);
    if (token && userJson) {
      try {
        // Basic JWT expiry check without a library — decode payload and check exp
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          if (payload.exp && Date.now() / 1000 > payload.exp) {
            // Token expired — clear session silently
            safeRemove(TOKEN_KEY, USER_KEY);
            setIsLoading(false);
            return;
          }
        }
        setAdminUser(JSON.parse(userJson));
      } catch {
        safeRemove(TOKEN_KEY, USER_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  /* ── Login ── */
  const login = useCallback(async (email, password) => {
    const res = await fetch(`${API_BASE}/api/admin/login`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Authentication failed. Please check your credentials.');
    }

    const { token, user } = data.data;

    /* Store only the slim version — prevents quota errors */
    const slim = pickUser(user);
    safeSave(TOKEN_KEY, token);
    safeSave(USER_KEY, JSON.stringify(slim));

    setAdminUser(slim);
    return slim;
  }, []);

  /* ── Logout ── */
  const logout = useCallback(() => {
    safeRemove(TOKEN_KEY, USER_KEY);
    setAdminUser(null);
  }, []);

  /* ── Helpers ── */
  const getToken = useCallback(() => localStorage.getItem(TOKEN_KEY), []);

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  /**
   * apiFetch — drop-in fetch wrapper that:
   *   1. Auto-injects the Authorization header
   *   2. Auto-logs out on 401 (expired / invalid token)
   */
  const apiFetch = useCallback(async (url, options = {}) => {
    const token = localStorage.getItem(TOKEN_KEY);
    const headers = {
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      // Token expired or invalid — clear session and redirect to login
      safeRemove(TOKEN_KEY, USER_KEY);
      setAdminUser(null);
    }
    return res;
  }, []);

  return (
    <AdminAuthContext.Provider value={{
      adminUser,
      isAuthenticated: !!adminUser,
      isLoading,
      login,
      logout,
      getToken,
      getAuthHeaders,
      apiFetch,
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  return ctx;
}
