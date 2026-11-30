import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import {
  getPermissionsForRole,
  hasAnyPermission,
  hasPermission,
} from "../services/rbac.js";

const COOKIE_NAME = "hs_token";

export function getCookieName() {
  return COOKIE_NAME;
}

export function cookieOptions() {
  const secure =
    process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

export function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    ...cookieOptions(),
    maxAge: 0,
  });
}

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  if (req.cookies?.[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
  return null;
}

export async function protect(req, res, next) {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({ message: "Login required" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    if (user.isActive === false) {
      return res.status(403).json({ message: "Account is deactivated" });
    }

    const permissions = await getPermissionsForRole(user.role);
    req.user = user;
    req.permissions = permissions;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

export function requirePermission(...required) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Login required" });
    }
    if (!hasPermission(req.permissions || [], required)) {
      return res.status(403).json({
        message: `Missing permission: ${required.join(", ")}`,
      });
    }
    return next();
  };
}

export function requireAnyPermission(...required) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Login required" });
    }
    if (!hasAnyPermission(req.permissions || [], required)) {
      return res.status(403).json({
        message: `Missing one of permissions: ${required.join(", ")}`,
      });
    }
    return next();
  };
}

/** @deprecated prefer requirePermission — kept for compatibility */
export function adminOnly(req, res, next) {
  return requirePermission("manage_users")(req, res, next);
}
