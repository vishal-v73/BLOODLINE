import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

interface User {
  id: string;
  name: string;
  email: string;
  bloodType: string;
  phoneNumber?: string;
  isEmailVerified?: boolean;
  accountType?: 'individual' | 'organization';
  orgName?: string;
  orgType?: string;
  isAdmin?: boolean;
}

interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, bloodType: string, phoneNumber: string, accountType: string, orgName?: string, orgType?: string) => Promise<void>;
  logout: () => void;
  verifyEmail: (token: string, email: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (token: string, email: string, newPassword: string, confirmPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); // Start as true to check localStorage

  // Load user and token from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
    setLoading(false); // Done checking localStorage
  }, []);

  const signup = async (name: string, email: string, password: string, bloodType: string, phoneNumber: string, accountType: string, orgName?: string, orgType?: string) => {
    setLoading(true);
    try {
      const response = await axios.post<AuthResponse>(`${API_URL}/auth/signup`, {
        name,
        email,
        password,
        bloodType,
        phoneNumber,
        accountType,
        orgName,
        orgType,
      });

      const { token: newToken, user: newUser } = response.data;
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
    } catch (error: any) {
      const message = error.response?.data?.error || 'Sign up failed';
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await axios.post<AuthResponse>(`${API_URL}/auth/signin`, {
        email,
        password,
      });

      const { token: newToken, user: newUser } = response.data;
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
    } catch (error: any) {
      const message = error.response?.data?.error || 'Sign in failed';
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const verifyEmail = async (token: string, email: string) => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/verify-email`, {
        token,
        email,
      });
    } catch (error: any) {
      const message = error.response?.data?.error || 'Email verification failed';
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const requestPasswordReset = async (email: string) => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/request-password-reset`, {
        email,
      });
    } catch (error: any) {
      const message = error.response?.data?.error || 'Password reset request failed';
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (token: string, email: string, newPassword: string, confirmPassword: string) => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/reset-password`, {
        token,
        email,
        newPassword,
        confirmPassword,
      });
    } catch (error: any) {
      const message = error.response?.data?.error || 'Password reset failed';
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user && !!token,
        token,
        loading,
        login,
        signup,
        logout,
        verifyEmail,
        requestPasswordReset,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
