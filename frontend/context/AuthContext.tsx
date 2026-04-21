"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authService } from "@/services/authService";
import { cacheUserJournalKey } from "@/lib/journalEncryption";

const TOKEN_STORAGE_KEY = "mc_session_token";

type AuthState = {
  authenticated: boolean;
  role: "user" | "anonymous" | "peer" | "counselor" | null;
  username: string | null;
  anonymousId: string | null;
  loading: boolean;
};

type AuthContextValue = AuthState & {
  startAnonymousSession: () => Promise<void>;
  signup: (data: any) => Promise<void>;
  login: (data: any) => Promise<void>;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getStoredToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

function setStoredToken(token: string | null) {
  if (typeof window === "undefined") {
    return;
  }
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    authenticated: false,
    role: null,
    username: null,
    anonymousId: null,
    loading: true,
  });

  const refreshAuth = useCallback(async () => {
    try {
      const token = getStoredToken();
      if (!token) {
        setState({
          authenticated: false,
          role: null,
          username: null,
          anonymousId: null,
          loading: false,
        });
        return;
      }
      const response = await authService.getMe(token);
      const role = response.role === "admin" ? null : response.role;
      setState({
        authenticated: response.authenticated,
        role,
        username: response.username ?? null,
        anonymousId: response.anonymousId ?? null,
        loading: false,
      });
    } catch {
      setState({
        authenticated: false,
        role: null,
        username: null,
        anonymousId: null,
        loading: false,
      });
    }
  }, []);

  const startAnonymousSession = useCallback(async () => {
    try {
      const response = await authService.createAnonymousSession();
      setStoredToken(response.token);
      // The anonymous auth endpoint returns userId in the response
      setState({
        authenticated: true,
        role: "anonymous",
        username: null,
        anonymousId: response.userId ?? null,
        loading: false,
      });
    } catch (error) {
      setState({
        authenticated: false,
        role: null,
        username: null,
        anonymousId: null,
        loading: false,
      });
      throw error;
    }
  }, []);

  const signup = useCallback(async (data: any) => {
    try {
      const response = await authService.signup(data);
      if (data?.username && data?.password) {
        await cacheUserJournalKey(data.username, data.password);
      }
      setStoredToken(response.sessionToken);
      setState({
        authenticated: true,
        role: response.role as any,
        username: data?.username ?? response.username ?? null,
        anonymousId: response.anonymousId ?? null,
        loading: false,
      });
    } catch (error) {
      throw error;
    }
  }, []);

  const login = useCallback(async (data: any) => {
    try {
      const response = await authService.login(data);
      if (data?.username && data?.password) {
        await cacheUserJournalKey(data.username, data.password);
      }
      setStoredToken(response.sessionToken);
      setState({
        authenticated: true,
        role: response.role as any,
        username: data?.username ?? response.username ?? null,
        anonymousId: response.anonymousId ?? null,
        loading: false,
      });
    } catch (error) {
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const token = getStoredToken() ?? undefined;
      await authService.logout(token);
    } finally {
      setStoredToken(null);
      setState({
        authenticated: false,
        role: null,
        username: null,
        anonymousId: null,
        loading: false,
      });
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth, startAnonymousSession]);

  useEffect(() => {
    const handler = (event: StorageEvent) => {
      if (event.key !== TOKEN_STORAGE_KEY) {
        return;
      }
      if (!event.newValue) {
        setState({
          authenticated: false,
          role: null,
          username: null,
          anonymousId: null,
          loading: false,
        });
        return;
      }
      void refreshAuth();
    };

    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [refreshAuth]);

  const value = useMemo(
    () => ({
      ...state,
      startAnonymousSession,
      signup,
      login,
      refreshAuth,
      logout,
    }),
    [state, startAnonymousSession, signup, login, refreshAuth, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

export function useAuthGuard() {
  const { authenticated, loading } = useAuth();
  return { authenticated, loading };
}
