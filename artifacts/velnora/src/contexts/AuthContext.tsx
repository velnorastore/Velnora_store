import { createContext, useContext, useState, useEffect } from "react";

const ADMIN_PASSWORD = "velnora@sameer";
const SESSION_KEY = "velnora_admin_session";

interface AuthContextType {
  isAdmin: boolean;
  loading: boolean;
  signIn: (password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = localStorage.getItem(SESSION_KEY);
    setIsAdmin(session === "true");
    setLoading(false);
  }, []);

  const signIn = async (password: string) => {
    if (password !== ADMIN_PASSWORD) {
      throw new Error("Incorrect password");
    }
    localStorage.setItem(SESSION_KEY, "true");
    setIsAdmin(true);
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ isAdmin, loading, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
