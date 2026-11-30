import express from "express";
import { body, param } from "express-validator";
import { User } from "../models/User.js";
import { Role } from "../models/Role.js";
import { protect, requirePermission, signToken } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { getPermissionsForRole } from "../services/rbac.js";

const router = express.Router();

const passwordRule = body("password")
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

router.post(
  "/signup",
  authLimiter,
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  passwordRule,
  validate,
  async (req, res) => {
    try {
      const { name, email, password } = req.body;

      const exists = await User.findOne({ email: String(email).toLowerCase() });
      if (exists) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const userCount = await User.countDocuments();
      const nextRole = userCount === 0 ? "admin" : "user";

      const user = await User.create({
        name: String(name).trim(),
        email: String(email).toLowerCase().trim(),
        password,
        role: nextRole,
      });

      const token = signToken(user);
      return res.status(201).json({
        token,
        user: await buildAuthUser(user),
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

      const token = signToken(user);
      return res.json({
        token,
        user: await buildAuthUser(user),
      });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Login failed" });
    }
  }
);

function serializeUser(u) {
  return {
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    designation: u.designation || "",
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
      permissions: req.permissions || [],
    },
  });
});

router.get("/users", protect, requirePermission("manage_users"), async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  return res.json({
    users: users.map(serializeUser),
  });
});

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
        const adminCount = await User.countDocuments({ role: "admin" });
        if (adminCount <= 1) {
          return res.status(400).json({ message: "At least one admin is required" });
        }
      }

      target.role = roleName;
      await target.save();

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

      target.designation = String(req.body.designation || "").trim();
      await target.save();

      return res.json({ user: serializeUser(target) });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to update designation" });
    }
  }
);

export default router;
