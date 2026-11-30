import { AuditLog } from "../models/AuditLog.js";

export async function writeAudit({
  action,
  summary,
  actor = null,
  targetType = "",
  targetId = "",
  meta = {},
}) {
  try {
    await AuditLog.create({
      action,
      summary,
      actorId: actor?._id || actor?.id || null,
      actorName: actor?.name || "",
      actorEmail: actor?.email || "",
      targetType,
      targetId: targetId ? String(targetId) : "",
      meta,
    });
  } catch (error) {
    console.error("Audit write failed:", error.message);
  }
}
