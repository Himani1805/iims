import express from "express";
import { body, param, query } from "express-validator";
import { User } from "../models/User.js";
import { Role } from "../models/Role.js";
import { getAppSettings } from "../models/AppSettings.js";
import {
  clearAuthCookie,
  protect,
  requirePermission,
  setAuthCookie,
  signToken,
} from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { getPermissionsForRole } from "../services/rbac.js";
import { writeAudit } from "../services/audit.js";
import { getClientUrl, includeDevLinks, sendMail } from "../services/mail.js";
import { createRawToken, hashToken } from "../utils/tokens.js";

const router = express.Router();

const passwordRule = (field = "password") =>
  body(field)
    .isString()
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Za-z]/)
    .withMessage("Password must include a letter")
    .matches(/[0-9]/)
    .withMessage("Password must include a number");

async function buildAuthUser(user) {
  const permissions = await getPermissionsForRole(user.role);
  return user.toSafeJSON(permissions);
}

function issueSession(res, user, token) {
  setAuthCookie(res, token);
  return token;
}

async function queueVerificationEmail(user) {
  const raw = createRawToken();
  user.emailVerifyTokenHash = hashToken(raw);
  user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  const verifyUrl = `${getClientUrl()}/verify-email?token=${raw}`;
  await sendMail({
    to: user.email,
    subject: "Verify your HS Academic Portal email",
    text: `Verify your email: ${verifyUrl}`,
    html: `<p>Welcome to HS Academic Portal.</p><p><a href="${verifyUrl}">Verify email</a></p><p>This link expires in 24 hours.</p>`,
  });

  return includeDevLinks() ? verifyUrl : null;
}

router.post(
  "/signup",
  authLimiter,
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  passwordRule("password"),
  validate,
  async (req, res) => {
    try {
      const { name, email, password } = req.body;
      const userCount = await User.countDocuments();
      const settings = await getAppSettings();

      if (userCount > 0 && !settings.allowPublicSignup) {
        return res.status(403).json({
          message: "Public signup is disabled. Ask an admin to create your account.",
        });
      }

      const exists = await User.findOne({ email: String(email).toLowerCase() });
      if (exists) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const nextRole = userCount === 0 ? "admin" : "user";

      const user = await User.create({
        name: String(name).trim(),
        email: String(email).toLowerCase().trim(),
        password,
        role: nextRole,
        emailVerified: nextRole === "admin",
        isActive: true,
      });

      let verifyUrl = null;
      if (!user.emailVerified) {
        verifyUrl = await queueVerificationEmail(user);
      }

      await writeAudit({
        action: "auth.signup",
        summary: `New account created: ${user.email}`,
        actor: user,
        targetType: "user",
        targetId: user._id,
        meta: { role: user.role },
      });

      const token = signToken(user);
      issueSession(res, user, token);
      return res.status(201).json({
        token,
        user: await buildAuthUser(user),
        verifyUrl,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Signup failed" });
    }
  }
);

router.post(
  "/login",
  authLimiter,
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  validate,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email: String(email).toLowerCase().trim() });
      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      if (user.isActive === false) {
        return res.status(403).json({ message: "Account is deactivated. Contact an admin." });
      }

      await writeAudit({
        action: "auth.login",
        summary: `Login: ${user.email}`,
        actor: user,
        targetType: "user",
        targetId: user._id,
      });

      const token = signToken(user);
      issueSession(res, user, token);
      return res.json({
        token,
        user: await buildAuthUser(user),
      });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Login failed" });
    }
  }
);

router.post("/logout", protect, async (req, res) => {
  await writeAudit({
    action: "auth.logout",
    summary: `Logout: ${req.user.email}`,
    actor: req.user,
    targetType: "user",
    targetId: req.user._id,
  });
  clearAuthCookie(res);
  return res.json({ message: "Logged out" });
});

router.post(
  "/forgot-password",
  authLimiter,
  body("email").isEmail().withMessage("Valid email is required"),
  validate,
  async (req, res) => {
    try {
      const email = String(req.body.email).toLowerCase().trim();
      const user = await User.findOne({ email });
      let resetUrl = null;

      if (user && user.isActive !== false) {
        const raw = createRawToken();
        user.resetPasswordTokenHash = hashToken(raw);
        user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
        await user.save();

        resetUrl = `${getClientUrl()}/reset-password?token=${raw}`;
        await sendMail({
          to: user.email,
          subject: "Reset your HS Academic Portal password",
          text: `Reset password: ${resetUrl}`,
          html: `<p>Reset your password:</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in 1 hour.</p>`,
        });

        await writeAudit({
          action: "auth.forgot_password",
          summary: `Password reset requested for ${user.email}`,
          actor: user,
          targetType: "user",
          targetId: user._id,
        });
      }

      const payload = {
        message: "If that email exists, a reset link has been sent.",
      };
      if (resetUrl && includeDevLinks()) payload.resetUrl = resetUrl;
      return res.json(payload);
    } catch (error) {
      return res.status(500).json({ message: error.message || "Request failed" });
    }
  }
);

router.post(
  "/reset-password",
  authLimiter,
  body("token").notEmpty().withMessage("Token is required"),
  passwordRule("password"),
  validate,
  async (req, res) => {
    try {
      const tokenHash = hashToken(req.body.token);
      const user = await User.findOne({
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpires: { $gt: new Date() },
      });

      if (!user) {
        return res.status(400).json({ message: "Invalid or expired reset link" });
      }

      user.password = req.body.password;
      user.resetPasswordTokenHash = "";
      user.resetPasswordExpires = null;
      await user.save();

      await writeAudit({
        action: "auth.reset_password",
        summary: `Password reset completed for ${user.email}`,
        actor: user,
        targetType: "user",
        targetId: user._id,
      });

      return res.json({ message: "Password updated. You can sign in now." });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Reset failed" });
    }
  }
);

router.post(
  "/verify-email",
  authLimiter,
  body("token").notEmpty().withMessage("Token is required"),
  validate,
  async (req, res) => {
    try {
      const tokenHash = hashToken(req.body.token);
      const user = await User.findOne({
        emailVerifyTokenHash: tokenHash,
        emailVerifyExpires: { $gt: new Date() },
      });

      if (!user) {
        return res.status(400).json({ message: "Invalid or expired verification link" });
      }

      user.emailVerified = true;
      user.emailVerifyTokenHash = "";
      user.emailVerifyExpires = null;
      await user.save();

      await writeAudit({
        action: "auth.verify_email",
        summary: `Email verified: ${user.email}`,
        actor: user,
        targetType: "user",
        targetId: user._id,
      });

      return res.json({ message: "Email verified successfully" });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Verification failed" });
    }
  }
);

router.post("/resend-verification", protect, authLimiter, async (req, res) => {
  try {
    if (req.user.emailVerified) {
      return res.json({ message: "Email already verified" });
    }
    const user = await User.findById(req.user._id);
    const verifyUrl = await queueVerificationEmail(user);
    return res.json({
      message: "Verification email sent",
      verifyUrl: includeDevLinks() ? verifyUrl : undefined,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not resend" });
  }
});

function serializeUser(u) {
  return {
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    designation: u.designation || "",
    isActive: u.isActive !== false,
    emailVerified: Boolean(u.emailVerified),
    createdAt: u.createdAt,
  };
}

router.get("/me", protect, async (req, res) => {
  return res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      designation: req.user.designation || "",
      isActive: req.user.isActive !== false,
      emailVerified: Boolean(req.user.emailVerified),
      permissions: req.permissions || [],
    },
  });
});

router.patch(
  "/me",
  protect,
  body("name").optional().trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2-80 characters"),
  validate,
  async (req, res) => {
    try {
      if (typeof req.body.name !== "string") {
        return res.status(400).json({ message: "Nothing to update" });
      }

      req.user.name = req.body.name.trim();
      await req.user.save();

      await writeAudit({
        action: "profile.update",
        summary: `Updated profile name to ${req.user.name}`,
        actor: req.user,
        targetType: "user",
        targetId: req.user._id,
      });

      return res.json({
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          designation: req.user.designation || "",
          isActive: req.user.isActive !== false,
          emailVerified: Boolean(req.user.emailVerified),
          permissions: req.permissions || [],
        },
      });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to update profile" });
    }
  }
);

router.post(
  "/change-password",
  protect,
  authLimiter,
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  passwordRule("newPassword"),
  validate,
  async (req, res) => {
    try {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: "User not found" });

      const ok = await user.matchPassword(req.body.currentPassword);
      if (!ok) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      user.password = req.body.newPassword;
      await user.save();

      await writeAudit({
        action: "auth.password_change",
        summary: `Password changed for ${user.email}`,
        actor: user,
        targetType: "user",
        targetId: user._id,
      });

      return res.json({ message: "Password updated" });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to change password" });
    }
  }
);

router.get(
  "/users",
  protect,
  requirePermission("manage_users"),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  query("q").optional().isString(),
  query("status").optional().isIn(["all", "active", "inactive"]),
  validate,
  async (req, res) => {
    try {
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 20);
      const q = String(req.query.q || "").trim();
      const status = req.query.status || "all";
      const filter = {};

      if (status === "active") filter.isActive = { $ne: false };
      if (status === "inactive") filter.isActive = false;

      if (q) {
        filter.$or = [
          { name: { $regex: q, $options: "i" } },
          { email: { $regex: q, $options: "i" } },
          { designation: { $regex: q, $options: "i" } },
          { role: { $regex: q, $options: "i" } },
        ];
      }

      const [total, users] = await Promise.all([
        User.countDocuments(filter),
        User.find(filter)
          .select("-password")
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit),
      ]);

      return res.json({
        total,
        page,
        limit,
        pages: Math.max(1, Math.ceil(total / limit)),
        users: users.map(serializeUser),
      });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to load users" });
    }
  }
);

router.patch(
  "/users/:id/role",
  protect,
  requirePermission("manage_users"),
  param("id").isMongoId().withMessage("Invalid user id"),
  body("role").trim().notEmpty().withMessage("Role is required"),
  validate,
  async (req, res) => {
    try {
      const roleName = String(req.body.role).toLowerCase().trim();
      const roleExists = await Role.findOne({ name: roleName });
      if (!roleExists) {
        return res.status(400).json({ message: "Role does not exist" });
      }

      const target = await User.findById(req.params.id);
      if (!target) {
        return res.status(404).json({ message: "User not found" });
      }

      if (String(target._id) === String(req.user._id) && roleName !== "admin") {
        return res.status(400).json({ message: "You cannot demote your own account" });
      }

      if (target.role === "admin" && roleName !== "admin") {
        const adminCount = await User.countDocuments({ role: "admin", isActive: { $ne: false } });
        if (adminCount <= 1) {
          return res.status(400).json({ message: "At least one admin is required" });
        }
      }

      const previous = target.role;
      target.role = roleName;
      await target.save();

      await writeAudit({
        action: "user.role_change",
        summary: `Changed role for ${target.email}: ${previous} → ${roleName}`,
        actor: req.user,
        targetType: "user",
        targetId: target._id,
        meta: { previous, next: roleName },
      });

      return res.json({ user: serializeUser(target) });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to update role" });
    }
  }
);

router.patch(
  "/users/:id/designation",
  protect,
  requirePermission("manage_users"),
  param("id").isMongoId().withMessage("Invalid user id"),
  body("designation").isString().withMessage("Designation is required"),
  validate,
  async (req, res) => {
    try {
      const target = await User.findById(req.params.id);
      if (!target) {
        return res.status(404).json({ message: "User not found" });
      }

      const previous = target.designation || "";
      target.designation = String(req.body.designation || "").trim();
      await target.save();

      await writeAudit({
        action: "user.designation_change",
        summary: `Updated designation for ${target.email}: ${previous || "(none)"} → ${target.designation || "(none)"}`,
        actor: req.user,
        targetType: "user",
        targetId: target._id,
        meta: { previous, next: target.designation },
      });

      return res.json({ user: serializeUser(target) });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to update designation" });
    }
  }
);

router.patch(
  "/users/:id/status",
  protect,
  requirePermission("manage_users"),
  param("id").isMongoId().withMessage("Invalid user id"),
  body("isActive").isBoolean().withMessage("isActive must be boolean"),
  validate,
  async (req, res) => {
    try {
      const target = await User.findById(req.params.id);
      if (!target) {
        return res.status(404).json({ message: "User not found" });
      }

      if (String(target._id) === String(req.user._id) && req.body.isActive === false) {
        return res.status(400).json({ message: "You cannot deactivate your own account" });
      }

      if (target.role === "admin" && req.body.isActive === false) {
        const adminCount = await User.countDocuments({ role: "admin", isActive: { $ne: false } });
        if (adminCount <= 1) {
          return res.status(400).json({ message: "At least one active admin is required" });
        }
      }

      target.isActive = Boolean(req.body.isActive);
      await target.save();

      await writeAudit({
        action: target.isActive ? "user.activate" : "user.deactivate",
        summary: `${target.isActive ? "Activated" : "Deactivated"} ${target.email}`,
        actor: req.user,
        targetType: "user",
        targetId: target._id,
      });

      return res.json({ user: serializeUser(target) });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to update status" });
    }
  }
);

export default router;
