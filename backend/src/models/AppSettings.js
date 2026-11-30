import mongoose from "mongoose";

const appSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    instituteName: { type: String, default: "HS Academic Portal", trim: true },
    allowPublicSignup: { type: Boolean, default: true },
    supportEmail: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export const AppSettings = mongoose.model("AppSettings", appSettingsSchema);

export async function getAppSettings() {
  let doc = await AppSettings.findOne({ key: "default" });
  if (!doc) {
    doc = await AppSettings.create({ key: "default" });
  }
  return doc;
}
