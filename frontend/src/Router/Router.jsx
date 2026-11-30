import React from "react";
import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../Components/ProtectedRoute";
import Error from "../Pages/Error";
import Home from "../Pages/Home";
import Login from "../Pages/Login";
import Profile from "../Pages/Profile";
import Redirect from "../Pages/Redirect";
import Signup from "../Pages/Signup";
import AdminDashboard from "../Pages/admin/AdminDashboard";
import AuditLogs from "../Pages/admin/AuditLogs";
import MasterDataAdmin from "../Pages/admin/MasterDataAdmin";
import Roles from "../Pages/admin/Roles";
import Settings from "../Pages/admin/Settings";
import Users from "../Pages/admin/Users";
import UserDashboard from "../Pages/user/UserDashboard";

export default function Router() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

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
          <ProtectedRoute permission="access_admin_panel">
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
  );
}
