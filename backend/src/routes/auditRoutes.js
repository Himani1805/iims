import express from "express";
import { query } from "express-validator";
import { AuditLog } from "../models/AuditLog.js";
import { protect, requirePermission } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

router.get(
  "/",
  protect,
  requirePermission("view_audit_logs"),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  query("q").optional().isString(),
  validate,
  async (req, res) => {
    try {
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 30);
      const q = String(req.query.q || "").trim();
      const filter = {};

      if (q) {
        filter.$or = [
          { summary: { $regex: q, $options: "i" } },
          { action: { $regex: q, $options: "i" } },
          { actorName: { $regex: q, $options: "i" } },
          { actorEmail: { $regex: q, $options: "i" } },
        ];
      }

      const [total, logs] = await Promise.all([
        AuditLog.countDocuments(filter),
        AuditLog.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
      ]);

      return res.json({
        total,
        page,
        limit,
        pages: Math.max(1, Math.ceil(total / limit)),
        logs: logs.map((row) => ({
          id: row._id,
          action: row.action,
          summary: row.summary,
          actorName: row.actorName,
          actorEmail: row.actorEmail,
          targetType: row.targetType,
          targetId: row.targetId,
          meta: row.meta,
          createdAt: row.createdAt,
        })),
      });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to load audit logs" });
    }
  }
);

export default router;
