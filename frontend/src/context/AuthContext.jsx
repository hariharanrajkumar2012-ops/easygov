import { createContext, useCallback, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const publicUser = useMemo(() => ({
    id: "sindhu-public-user",
    name: "SINDHU",
    email: "hariharanrajkumar2012@gmail.com",
    phone: "9384141613",
    role: "citizen",
    college: "PGPCET"
  }), []);
  const [demoMode] = useState(true);
  const [user] = useState(publicUser);
  const [offline] = useState(false);
  const [loading] = useState(false);
  const logout = useCallback(() => {}, []);
  const authenticate = useCallback(() => {}, []);
  const authenticateDemo = useCallback(() => {}, []);
  const refreshProfile = useCallback(() => Promise.resolve(), []);
  const value = useMemo(() => ({ user, loading, offline, demoMode, authenticate, authenticateDemo, logout, retryConnection: refreshProfile }), [user, loading, offline, demoMode, authenticate, authenticateDemo, logout, refreshProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
