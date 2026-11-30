import { Box, Spinner } from "@chakra-ui/react";
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
  children,
  adminOnly = false,
  permission = null,
  anyPermission = null,
}) {
  const { isAuthenticated, isAdmin, loading, hasPermission, hasAnyPermission, homePath } =
    useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box minH="50vh" display="grid" placeItems="center">
        <Spinner size="lg" color="#1B3A4B" />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to={homePath || "/user/dashboard"} replace />;
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to={homePath || "/user/dashboard"} replace />;
  }

  if (anyPermission?.length && !hasAnyPermission(anyPermission)) {
    return <Navigate to={homePath || "/user/dashboard"} replace />;
  }

  return children;
}
