import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [demoMode, setDemoMode] = useState(() => import.meta.env.DEV && localStorage.getItem("easygov_demo_mode") === "true");
  const [user, setUser] = useState(() => {
    const hasDemoSession = import.meta.env.DEV && localStorage.getItem("easygov_demo_mode") === "true";
    if (!localStorage.getItem("easygov_token") && !hasDemoSession) {
      localStorage.removeItem("easygov_user");
      return null;
    }
    try {
      return JSON.parse(localStorage.getItem("easygov_user") || "null");
    } catch {
      localStorage.removeItem("easygov_user");
      return null;
    }
  });
  const [offline, setOffline] = useState(!navigator.onLine);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("easygov_token")) && !user);

  const logout = useCallback(() => {
    localStorage.removeItem("easygov_token");
    localStorage.removeItem("easygov_user");
    localStorage.removeItem("easygov_demo_mode");
    setUser(null);
    setDemoMode(false);
    setOffline(!navigator.onLine);
  }, []);

  const refreshProfile = useCallback(() => {
    if (!navigator.onLine) {
      setOffline(true);
      setLoading(false);
      return Promise.resolve();
    }
    return api.get("/auth/profile")
      .then(({ data }) => {
        localStorage.setItem("easygov_user", JSON.stringify(data.user));
        setUser(data.user);
        setOffline(false);
      })
      .catch((error) => {
        if ([401, 403].includes(error.status)) {
          logout();
        } else {
          setOffline(true);
        }
      })
      .finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    if (demoMode || !localStorage.getItem("easygov_token")) {
      setLoading(false);
      return undefined;
    }
    refreshProfile();
    const handleOnline = () => refreshProfile();
    const handleOffline = () => setOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [demoMode, refreshProfile]);

  const authenticate = useCallback((data) => {
    localStorage.removeItem("easygov_demo_mode");
    localStorage.setItem("easygov_token", data.token);
    localStorage.setItem("easygov_user", JSON.stringify(data.user));
    setUser(data.user);
    setDemoMode(false);
    setOffline(false);
  }, []);

  const authenticateDemo = useCallback((userData) => {
    if (!import.meta.env.DEV) throw new Error("Demo sign-in is only available in development.");
    localStorage.removeItem("easygov_token");
    localStorage.setItem("easygov_demo_mode", "true");
    localStorage.setItem("easygov_user", JSON.stringify(userData));
    setUser(userData);
    setDemoMode(true);
    setOffline(false);
  }, []);

  const value = useMemo(() => ({ user, loading, offline, demoMode, authenticate, authenticateDemo, logout, retryConnection: refreshProfile }), [user, loading, offline, demoMode, authenticate, authenticateDemo, logout, refreshProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
