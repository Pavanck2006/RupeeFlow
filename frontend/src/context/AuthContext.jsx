import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [account, setAccount] = useState({ exists: false, name: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const status = await authService.getAccountStatus();
        setAccount(status);

        if (!authService.isAuthenticated()) {
          setUser(null);
          return;
        }

        const data = await authService.getMe();
        setUser(data.user || data);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const register = useCallback(async (userData) => {
    const data = await authService.register(userData);
    setUser(data.user || data);
    setAccount({ exists: true, name: data.user?.name || userData.name });
    return data;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    setUser(data.user || data);
    setAccount({ exists: true, name: data.user?.name || data.name || null });
    return data;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = {
    user,
    account,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    forgotPassword: async () => null,
    validateResetToken: async () => null,
    resetPassword: async () => null,
    updatePassword: async () => null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
