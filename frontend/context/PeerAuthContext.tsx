"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { peerDashboardService } from "@/services/peerDashboardService";

type PeerAuthState = {
  authenticated: boolean;
  trainingVerified: boolean;
  loading: boolean;
};

type PeerAuthContextValue = PeerAuthState & {
  login: (email: string, password: string) => Promise<boolean>;
  checkAuth: () => Promise<void>;
  logout: () => void;
};

const PeerAuthContext = createContext<PeerAuthContextValue | undefined>(
  undefined,
);

export function PeerAuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PeerAuthState>({
    authenticated: false,
    trainingVerified: false,
    loading: true,
  });

  const checkAuth = useCallback(async () => {
    try {
      const response = await peerDashboardService.getAuthState();
      setState({
        authenticated: response.authenticated,
        trainingVerified: response.trainingVerified,
        loading: false,
      });
    } catch {
      setState({
        authenticated: false,
        trainingVerified: false,
        loading: false,
      });
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      try {
        const response = await peerDashboardService.login({ email, password });
        if (response.authenticated) {
          if (response.token) {
            window.localStorage.setItem("mc_peer_token", response.token);
          }
          setState({
            authenticated: true,
            trainingVerified: false,
            loading: false,
          });
          // Fetch full auth state to get trainingVerified
          await checkAuth();
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    [checkAuth],
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem("mc_peer_token");
    setState({ authenticated: false, trainingVerified: false, loading: false });
  }, []);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  const value = useMemo(
    () => ({ ...state, login, checkAuth, logout }),
    [state, login, checkAuth, logout],
  );

  return (
    <PeerAuthContext.Provider value={value}>
      {children}
    </PeerAuthContext.Provider>
  );
}

export function usePeerAuth() {
  const context = useContext(PeerAuthContext);
  if (!context) {
    throw new Error("usePeerAuth must be used within PeerAuthProvider");
  }
  return context;
}
