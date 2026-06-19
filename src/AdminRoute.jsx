import React from "react";
import { Navigate } from "react-router-dom";

export default function AdminRoute({
  isAuthenticated,
  user,
  children,
}) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
