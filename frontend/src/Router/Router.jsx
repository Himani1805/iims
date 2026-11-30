import { Box, Spinner } from "@chakra-ui/react";
import React, { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../Components/ProtectedRoute";
import Error from "../Pages/Error";
import Home from "../Pages/Home";
import Login from "../Pages/Login";
import Signup from "../Pages/Signup";

const Profile = lazy(() => import("../Pages/Profile"));
const AdminDashboard = lazy(() => import("../Pages/admin/AdminDashboard"));
const AuditLogs = lazy(() => import("../Pages/admin/AuditLogs"));
const MasterDataAdmin = lazy(() => import("../Pages/admin/MasterDataAdmin"));
const Roles = lazy(() => import("../Pages/admin/Roles"));
const Settings = lazy(() => import("../Pages/admin/Settings"));
const Users = lazy(() => import("../Pages/admin/Users"));
const UserDashboard = lazy(() => import("../Pages/user/UserDashboard"));
const Redirect = lazy(() => import("../Pages/Redirect"));
const ForgotPassword = lazy(() => import("../Pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../Pages/ResetPassword"));
const VerifyEmail = lazy(() => import("../Pages/VerifyEmail"));

function PageFallback() {
  return (
    <Box minH="40vh" display="grid" placeItems="center">
      <Spinner size="lg" color="#1B3A4B" />
    </Box>
  );
}

export default function Router() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute permission="access_admin_panel">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute permission="manage_users">
              <Users />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/roles"
          element={
            <ProtectedRoute permission="manage_roles">
              <Roles />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/master-data"
          element={
            <ProtectedRoute permission="manage_master_data">
              <MasterDataAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/audit-logs"
          element={
            <ProtectedRoute permission="view_audit_logs">
              <AuditLogs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute permission="access_admin_panel">
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard/:name"
          element={
            <ProtectedRoute
              anyPermission={["access_admin_panel", "view_academic", "view_admin_modules"]}
            >
              <Redirect />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/dashboard"
          element={
            <ProtectedRoute permission="access_user_workspace">
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/dashboard/:name"
          element={
            <ProtectedRoute
              anyPermission={["access_user_workspace", "view_academic", "view_admin_modules"]}
            >
              <Redirect />
            </ProtectedRoute>
          }
        />

        <Route path="/*" element={<Error />} />
      </Routes>
    </Suspense>
  );
}
