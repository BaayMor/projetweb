import React from "react";
import { Navigate } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthContext";

const RequireAdmin = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAdminAuth();

  // Rediriger vers login si pas authentifié ou pas admin
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default RequireAdmin;
