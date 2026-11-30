import api from "./api";

export async function listPermissions() {
  const { data } = await api.get("/roles/permissions");
  return data.permissions || [];
}

export async function listRoles() {
  const { data } = await api.get("/roles");
  return data.roles || [];
}

export async function listRoleOptions() {
  const { data } = await api.get("/roles/options");
  return data.roles || [];
}

export async function createRole(payload) {
  const { data } = await api.post("/roles", payload);
  return data.role;
}

export async function updateRole(id, payload) {
  const { data } = await api.put(`/roles/${id}`, payload);
  return data.role;
}

export async function deleteRole(id) {
  await api.delete(`/roles/${id}`);
}
