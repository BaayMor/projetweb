import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import axios from "axios";

const AdminAuthContext = createContext(null);
const STORAGE_KEY = "adminToken";

// Fonction pour décoder le JWT et vérifier le rôle admin
const parseJWT = (token) => {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload));
    return decoded;
  } catch {
    return null;
  }
};

export const AdminAuthProvider = ({ children }) => {
  const [token, setToken] = useState(
    () => localStorage.getItem(STORAGE_KEY) || ""
  );
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    if (token) {
      const decoded = parseJWT(token);
      if (decoded && decoded.role === "admin") {
        setUserRole("admin");
        localStorage.setItem(STORAGE_KEY, token);
        axios.defaults.headers.common.Authorization = `Bearer ${token}`;
      } else {
        // Token invalide ou utilisateur pas admin
        setToken("");
        setUserRole(null);
        localStorage.removeItem(STORAGE_KEY);
        delete axios.defaults.headers.common.Authorization;
      }
    } else {
      setUserRole(null);
      localStorage.removeItem(STORAGE_KEY);
      delete axios.defaults.headers.common.Authorization;
    }
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      userRole,
      login: setToken,
      logout: () => {
        setToken("");
        setUserRole(null);
      },
      isAuthenticated: Boolean(token && userRole === "admin"),
      isAdmin: userRole === "admin",
    }),
    [token, userRole]
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => useContext(AdminAuthContext);
