import { DEFAULT_ROLES, PERMISSION_KEYS } from "../constants/permissions.js";
import { Role } from "../models/Role.js";

const permissionCache = new Map();
const CACHE_TTL_MS = 60_000;

export function clearPermissionCache(roleName) {
  if (roleName) permissionCache.delete(String(roleName).toLowerCase());
  else permissionCache.clear();
}

export async function ensureDefaultRoles() {
  await Role.bulkWrite(
    DEFAULT_ROLES.map((role) => ({
      updateOne: {
        filter: { name: role.name },
        update: {
          $set: {
            label: role.label,
            description: role.description,
            isSystem: role.isSystem,
            permissions: role.permissions,
          },
          $setOnInsert: { name: role.name },
        },
        upsert: true,
      },
    }))
  );
  clearPermissionCache();
}

export async function getRoleByName(name) {
  if (!name) return null;
  return Role.findOne({ name: String(name).toLowerCase().trim() }).lean();
}

export async function getPermissionsForRole(roleName) {
  const key = String(roleName || "").toLowerCase().trim();
  const cached = permissionCache.get(key);
  if (cached && cached.expires > Date.now()) {
    return cached.permissions;
  }

  const role = await getRoleByName(key);
  let permissions;
  if (!role) {
    if (key === "admin") permissions = [...PERMISSION_KEYS];
    else {
      permissions = [
        "access_user_workspace",
        "view_academic",
        "create_records",
        "edit_own_records",
        "delete_own_records",
      ];
    }
  } else {
    permissions = role.permissions || [];
  }

  permissionCache.set(key, { permissions, expires: Date.now() + CACHE_TTL_MS });
  return permissions;
}

export function hasPermission(permissions = [], required) {
  if (!required) return true;
  const needed = Array.isArray(required) ? required : [required];
  return needed.every((key) => permissions.includes(key));
}

export function hasAnyPermission(permissions = [], required = []) {
  if (!required.length) return true;
  return required.some((key) => permissions.includes(key));
}
