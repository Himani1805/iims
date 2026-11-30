export const PERMISSIONS = [
  {
    key: "access_admin_panel",
    label: "Access admin panel",
    group: "Access",
  },
  {
    key: "access_user_workspace",
    label: "Access user workspace",
    group: "Access",
  },
  {
    key: "view_academic",
    label: "View academic modules",
    group: "Modules",
  },
  {
    key: "view_admin_modules",
    label: "View administration modules",
    group: "Modules",
  },
  {
    key: "create_records",
    label: "Create records",
    group: "Records",
  },
  {
    key: "edit_own_records",
    label: "Edit own records",
    group: "Records",
  },
  {
    key: "edit_all_records",
    label: "Edit all records",
    group: "Records",
  },
  {
    key: "delete_own_records",
    label: "Delete own records",
    group: "Records",
  },
  {
    key: "delete_all_records",
    label: "Delete all records",
    group: "Records",
  },
  {
    key: "manage_master_data",
    label: "Manage master data",
    group: "Admin",
  },
  {
    key: "manage_users",
    label: "Manage users",
    group: "Admin",
  },
  {
    key: "manage_roles",
    label: "Manage roles & permissions",
    group: "Admin",
  },
  {
    key: "view_audit_logs",
    label: "View audit logs",
    group: "Admin",
  },
];

export const PERMISSION_KEYS = PERMISSIONS.map((p) => p.key);

export const DEFAULT_ROLES = [
  {
    name: "admin",
    label: "Admin",
    description: "Full access to all modules and settings",
    isSystem: true,
    permissions: [...PERMISSION_KEYS],
  },
  {
    name: "user",
    label: "User",
    description: "Academic workspace with own-record edit/delete",
    isSystem: true,
    permissions: [
      "access_user_workspace",
      "view_academic",
      "create_records",
      "edit_own_records",
      "delete_own_records",
    ],
  },
  {
    name: "faculty",
    label: "Faculty",
    description: "Academic + admin module view, own records",
    isSystem: false,
    permissions: [
      "access_user_workspace",
      "view_academic",
      "view_admin_modules",
      "create_records",
      "edit_own_records",
      "delete_own_records",
    ],
  },
];
