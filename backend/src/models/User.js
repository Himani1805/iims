import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 8 },
    role: {
      type: String,
      required: true,
      default: "user",
      lowercase: true,
      trim: true,
    },
    designation: {
      type: String,
      default: "",
      trim: true,
    },
    isActive: { type: Boolean, default: true, index: true },
    emailVerified: { type: Boolean, default: false },
    emailVerifyTokenHash: { type: String, default: "" },
    emailVerifyExpires: { type: Date, default: null },
    resetPasswordTokenHash: { type: String, default: "" },
    resetPasswordExpires: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  return next();
});

userSchema.methods.matchPassword = function matchPassword(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON(permissions = []) {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    designation: this.designation || "",
    isActive: this.isActive !== false,
    emailVerified: Boolean(this.emailVerified),
    permissions,
  };
};

export const User = mongoose.model("User", userSchema);
