import api from "./api";

export async function listUsers({ page = 1, limit = 20, q = "", status = "all" } = {}) {
  const { data } = await api.get("/auth/users", {
    params: { page, limit, q: q || undefined, status },
  });
  return data;
}

export async function updateUserRole(id, role) {
  const { data } = await api.patch(`/auth/users/${id}/role`, { role });
  return data.user;
}

export async function updateUserDesignation(id, designation) {
  const { data } = await api.patch(`/auth/users/${id}/designation`, { designation });
  return data.user;
}

export async function updateUserStatus(id, isActive) {
  const { data } = await api.patch(`/auth/users/${id}/status`, { isActive });
  return data.user;
}
