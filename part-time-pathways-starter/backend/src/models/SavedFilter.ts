import mongoose, { Schema } from "mongoose";

const savedFilterSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    query: { type: String, default: "" },
    category: { type: String, default: "" },
    location: { type: String, default: "" },
    minAmount: { type: Number, default: 0 },
    maxDistanceKm: { type: Number, default: 0 },
    date: { type: String, default: "" },
    shift: { type: String, enum: ["ANY", "MORNING", "AFTERNOON", "EVENING", "NIGHT"], default: "ANY" },
    alertEnabled: { type: Boolean, default: true }
  },
  { timestamps: true }
);

savedFilterSchema.index({ userId: 1, name: 1 }, { unique: true });

export const SavedFilter = mongoose.model("SavedFilter", savedFilterSchema);
