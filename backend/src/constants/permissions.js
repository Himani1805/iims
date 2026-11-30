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
    name: "registrar",
    label: "Registrar",
    description: "Users, master data, academic + admin modules, audit logs",
    isSystem: false,
    permissions: [
      "access_admin_panel",
      "access_user_workspace",
      "view_academic",
      "view_admin_modules",
      "create_records",
      "edit_all_records",
      "delete_own_records",
      "manage_master_data",
      "manage_users",
      "view_audit_logs",
    ],
  },
  {
    name: "hod",
    label: "HOD",
    description: "Head of Department — academic modules + department records",
    isSystem: false,
    permissions: [
      "access_user_workspace",
      "view_academic",
      "view_admin_modules",
      "create_records",
      "edit_own_records",
      "edit_all_records",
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
  {
    name: "staff",
    label: "Staff",
    description: "Admin modules and own records",
    isSystem: false,
    permissions: [
      "access_user_workspace",
      "view_admin_modules",
      "create_records",
      "edit_own_records",
      "delete_own_records",
    ],
  },
  {
    name: "student",
    label: "Student",
    description: "View academic modules only (limited)",
    isSystem: false,
    permissions: ["access_user_workspace", "view_academic"],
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
];

/** Demo accounts for role-wise login testing (password: demo1234) */
export const DEMO_USERS = [
  {
    name: "Himani Sharma",
    email: "himani@hsacademic.com",
    password: "admin123",
    role: "admin",
    designation: "Director",
  },
  {
    name: "Ravi Registrar",
    email: "registrar@hsacademic.com",
    password: "demo1234",
    role: "registrar",
    designation: "Registrar",
  },
  {
    name: "Neha HOD",
    email: "hod@hsacademic.com",
    password: "demo1234",
    role: "hod",
    designation: "Head of Department",
  },
  {
    name: "Amit Faculty",
    email: "faculty@hsacademic.com",
    password: "demo1234",
    role: "faculty",
    designation: "Assistant Professor",
  },
  {
    name: "Suman Staff",
    email: "staff@hsacademic.com",
    password: "demo1234",
    role: "staff",
    designation: "Office Staff",
  },
  {
    name: "Priya Student",
    email: "student@hsacademic.com",
    password: "demo1234",
    role: "student",
    designation: "Student",
  },
  {
    name: "Guest User",
    email: "user@hsacademic.com",
    password: "demo1234",
    role: "user",
    designation: "Guest Faculty",
  },
];
