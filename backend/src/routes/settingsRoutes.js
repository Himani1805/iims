import express from "express";
import { body } from "express-validator";
import { getAppSettings } from "../models/AppSettings.js";
import { protect, requirePermission } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { writeAudit } from "../services/audit.js";

const router = express.Router();

function serialize(doc) {
  return {
    instituteName: doc.instituteName,
    allowPublicSignup: doc.allowPublicSignup,
    supportEmail: doc.supportEmail || "",
    updatedAt: doc.updatedAt,
  };
}

router.get("/public", async (_req, res) => {
  try {
    const settings = await getAppSettings();
    return res.json({
      instituteName: settings.instituteName,
      allowPublicSignup: settings.allowPublicSignup,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load settings" });
  }
});

router.get("/", protect, requirePermission("access_admin_panel"), async (_req, res) => {
  try {
    const settings = await getAppSettings();
    return res.json({ settings: serialize(settings) });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load settings" });
  }
});

router.put(
  "/",
  protect,
  requirePermission("access_admin_panel"),
  body("instituteName").optional().trim().isLength({ min: 2, max: 120 }),
  body("allowPublicSignup").optional().isBoolean(),
  body("supportEmail").optional().isString(),
  validate,
  async (req, res) => {
    try {
      const settings = await getAppSettings();
      if (typeof req.body.instituteName === "string") {
        settings.instituteName = req.body.instituteName.trim();
      }
      if (typeof req.body.allowPublicSignup === "boolean") {
        settings.allowPublicSignup = req.body.allowPublicSignup;
      }
      if (typeof req.body.supportEmail === "string") {
        settings.supportEmail = req.body.supportEmail.trim();
      }
      await settings.save();

      await writeAudit({
        action: "settings.update",
        summary: "Updated portal settings",
        actor: req.user,
        targetType: "settings",
        meta: serialize(settings),
      });

      return res.json({ settings: serialize(settings) });
    } catch (error) {
      return res.status(500).json({ message: error.message || "Failed to save settings" });
    }
  }
);

export default router;
