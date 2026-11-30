import api from "./api";

export async function fetchAuditLogs({ page = 1, limit = 30, q = "" } = {}) {
  const { data } = await api.get("/audit-logs", {
    params: { page, limit, q: q || undefined },
  });
  return data;
}
