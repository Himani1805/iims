import mongoose from "mongoose";
import { PERMISSION_KEYS } from "../constants/permissions.js";

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_-]+$/, "Role name must be lowercase letters, numbers, _ or -"],
    },
    label: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    permissions: {
      type: [String],
      default: [],
      validate: {
        validator(list) {
          return list.every((key) => PERMISSION_KEYS.includes(key));
        },
        message: "One or more permissions are invalid",
      },
    },
    isSystem: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Role = mongoose.model("Role", roleSchema);
