import mongoose, { Schema } from "mongoose";

const messageSchema = new Schema(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["SENT", "DELIVERED", "READ"], default: "SENT" },
    readAt: { type: Date, default: null }
  },
  { timestamps: true }
);

messageSchema.index({ bookingId: 1, createdAt: 1 });
messageSchema.index({ receiverId: 1, status: 1 });

export const Message = mongoose.model("Message", messageSchema);
