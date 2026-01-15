import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  isAdmin: boolean;
  role: string | null;
  login: (token: string, userId: string, role: string, expiration: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const token = localStorage.getItem("token");
    const expiration = localStorage.getItem("tokenExpiration");
    
    // Token var ve süresi dolmamışsa giriş yapmış say
    if (token && expiration) {
      return new Date(expiration) > new Date();
    }
    return false;
  });
  
  const [role, setRole] = useState<string | null>(() => {
    return localStorage.getItem("role");
  });

  // Token süresini kontrol et
  useEffect(() => {
    const checkTokenExpiration = () => {
      const expiration = localStorage.getItem("tokenExpiration");
      
      if (expiration && new Date(expiration) <= new Date()) {
        console.warn("Token süresi doldu, çıkış yapılıyor...");
        performLogout();
      }
    };

    // Sayfa yüklendiğinde kontrol et
    checkTokenExpiration();

    // Her 30 saniyede bir kontrol et
    const interval = setInterval(checkTokenExpiration, 30000);

    return () => clearInterval(interval);
  }, []);

  const login = (token: string, userId: string, userRole: string, expiration: string) => {
    localStorage.setItem("token", token);
    localStorage.setItem("userId", userId);
    localStorage.setItem("role", userRole);
    localStorage.setItem("tokenExpiration", expiration);
    setIsAuthenticated(true);
    setRole(userRole);
  };

  const performLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    localStorage.removeItem("tokenExpiration");
    setIsAuthenticated(false);
    setRole(null);
  };

  const logout = () => {
    performLogout();
    window.location.href = "/";
  };

  const isAdmin = role?.toLowerCase() === "admin";

  return (
    <AuthContext.Provider value={{ isAuthenticated, isAdmin, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth, AuthProvider içinde kullanılmalı");
  return context;
}