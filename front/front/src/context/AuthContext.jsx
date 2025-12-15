import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";

const STORAGE_KEY = "userToken";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY) || "");

  useEffect(() => {
    if (token) {
      localStorage.setItem(STORAGE_KEY, token);
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      localStorage.removeItem(STORAGE_KEY);
      delete axios.defaults.headers.common.Authorization;
    }
  }, [token]);

  const login = async (email, password) => {
    const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });
    if (!data?.token) throw new Error("Token manquant");
    setToken(data.token);
    return data.token;
  };

  const signup = async (name, email, password) => {
    const { data } = await axios.post(`${API_URL}/auth/signup`, { name, email, password });
    if (!data?.token) throw new Error("Token manquant");
    setToken(data.token);
    return data.token;
  };

  const logout = () => setToken("");

  const value = useMemo(
    () => ({
      token,
      isAuthenticated: Boolean(token),
      login,
      signup,
      logout,
    }),
    [token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

