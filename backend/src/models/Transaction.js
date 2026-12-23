import crypto from "node:crypto";
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => crypto.randomBytes(12).toString("hex"),
    },
    user: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    type: { type: String, required: true, enum: ["income", "expense"] },
    category: { type: String, required: true },
    date: { type: Date, required: true, index: true },
    paymentMethod: { type: String, required: true },
    description: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  {
    timestamps: true,
    collection: "transactions",
    versionKey: false,
    toJSON: {
      transform: (_document, value) => {
        value.id = String(value._id);
        delete value._id;
        return value;
      },
    },
  }
);

export default mongoose.models.Transaction ||
  mongoose.model("Transaction", transactionSchema);
