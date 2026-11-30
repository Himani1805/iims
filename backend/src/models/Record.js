import mongoose from "mongoose";

const recordSchema = new mongoose.Schema(
  {
    moduleKey: { type: String, required: true, index: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    deletedAt: { type: Date, default: null, index: true },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

recordSchema.index({ moduleKey: 1, deletedAt: 1, createdAt: -1 });

export const Record = mongoose.model("Record", recordSchema);

/** Active (non-deleted) records filter */
export const notDeleted = { deletedAt: null };
