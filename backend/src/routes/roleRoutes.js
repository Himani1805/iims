import express from "express";
import { body, param } from "express-validator";
import { PERMISSION_KEYS, PERMISSIONS } from "../constants/permissions.js";
import { protect, requirePermission } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { Role } from "../models/Role.js";
import { User } from "../models/User.js";
import { clearPermissionCache } from "../services/rbac.js";

const router = express.Router();

router.get("/permissions", protect, requirePermission("manage_roles"), (_req, res) => {
  return res.json({ permissions: PERMISSIONS });
});

router.get("/", protect, requirePermission("manage_roles"), async (_req, res) => {
  const roles = await Role.find().sort({ isSystem: -1, name: 1 }).lean();
  return res.json({
    roles: roles.map((role) => ({
      id: role._id,
      name: role.name,
      label: role.label,
      description: role.description,
      permissions: role.permissions,
      isSystem: role.isSystem,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    })),
  });
});

// Lightweight list for user-role assignment dropdown
router.get("/options", protect, requirePermission("manage_users"), async (_req, res) => {
  const roles = await Role.find().select("name label").sort({ name: 1 }).lean();
  return res.json({
    roles: roles.map((role) => ({ name: role.name, label: role.label })),
  });
});

router.post(
  "/",
  protect,
  requirePermission("manage_roles"),
  body("name")
    .trim()
    .matches(/^[a-z0-9_-]+$/)
    .withMessage("Role name must be lowercase letters, numbers, _ or -"),
  body("label").trim().notEmpty().withMessage("Label is required"),
  body("description").optional().isString(),
  body("permissions").isArray().withMessage("Permissions must be an array"),
  body("permissions.*").isIn(PERMISSION_KEYS).withMessage("Invalid permission"),
  validate,
  async (req, res) => {
    try {
      const name = String(req.body.name).toLowerCase().trim();
      const exists = await Role.findOne({ name });
      if (exists) {
        return res.status(400).json({ message: "Role name already exists" });
      }

      const role = await Role.create({
        name,
        label: String(req.body.label).trim(),
        description: String(req.body.description || "").trim(),
        permissions: [...new Set(req.body.permissions || [])],
        isSystem: false,
      });

      return res.status(201).json({
        role: {
          id: role._id,
          name: role.name,
          label: role.label,
          description: role.description,
          permissions: role.permissions,
          isSystem: role.isSystem,
        },
      });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to create role" });
    }
  }
);

router.put(
  "/:id",
  protect,
  requirePermission("manage_roles"),
  param("id").isMongoId().withMessage("Invalid role id"),
  body("label").optional().trim().notEmpty().withMessage("Label cannot be empty"),
  body("description").optional().isString(),
  body("permissions").optional().isArray().withMessage("Permissions must be an array"),
  body("permissions.*").optional().isIn(PERMISSION_KEYS).withMessage("Invalid permission"),
  validate,
  async (req, res) => {
    try {
      const role = await Role.findById(req.params.id);
      if (!role) return res.status(404).json({ message: "Role not found" });

      if (typeof req.body.label === "string") role.label = req.body.label.trim();
      if (typeof req.body.description === "string") {
        role.description = req.body.description.trim();
      }
      if (Array.isArray(req.body.permissions)) {
        role.permissions = [...new Set(req.body.permissions)];
      }

      // Keep admin with manage_roles always so lockout is harder
      if (role.name === "admin" && !role.permissions.includes("manage_roles")) {
        role.permissions.push("manage_roles");
      }

      await role.save();
      clearPermissionCache(role.name);

      return res.json({
        role: {
          id: role._id,
          name: role.name,
          label: role.label,
          description: role.description,
          permissions: role.permissions,
          isSystem: role.isSystem,
        },
      });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to update role" });
    }
  }
);

router.delete(
  "/:id",
  protect,
  requirePermission("manage_roles"),
  param("id").isMongoId().withMessage("Invalid role id"),
  validate,
  async (req, res) => {
    try {
      const role = await Role.findById(req.params.id);
      if (!role) return res.status(404).json({ message: "Role not found" });
      if (role.isSystem) {
        return res.status(400).json({ message: "System roles cannot be deleted" });
      }

      const inUse = await User.countDocuments({ role: role.name });
      if (inUse > 0) {
        return res.status(400).json({
          message: `Role is assigned to ${inUse} user(s). Reassign them first.`,
        });
      }

      const roleName = role.name;
      await role.deleteOne();
      clearPermissionCache(roleName);
      return res.json({ message: "Role deleted" });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to delete role" });
    }
  }
);

export default router;
