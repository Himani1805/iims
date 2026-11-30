import { DEFAULT_ROLES, PERMISSION_KEYS } from "../constants/permissions.js";
import { Role } from "../models/Role.js";

export async function ensureDefaultRoles() {
  for (const role of DEFAULT_ROLES) {
    await Role.updateOne(
      { name: role.name },
      {
        $set: {
          label: role.label,
          description: role.description,
          isSystem: role.isSystem,
          permissions: role.permissions,
        },
        $setOnInsert: { name: role.name },
      },
      { upsert: true }
    );
  }
}

export async function getRoleByName(name) {
  if (!name) return null;
  return Role.findOne({ name: String(name).toLowerCase().trim() }).lean();
}

export async function getPermissionsForRole(roleName) {
  const role = await getRoleByName(roleName);
  if (!role) {
    // Fallback for legacy data before roles are seeded
    if (roleName === "admin") return [...PERMISSION_KEYS];
    return [
      "access_user_workspace",
      "view_academic",
      "create_records",
      "edit_own_records",
      "delete_own_records",
    ];
  }
  return role.permissions || [];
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
