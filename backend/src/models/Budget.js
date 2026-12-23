import crypto from "node:crypto";
import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => crypto.randomBytes(12).toString("hex"),
    },
    user: { type: String, required: true, index: true },
    category: { type: String, required: true },
    month: { type: Number, required: true, min: 0, max: 11 },
    year: { type: Number, required: true },
    limit: { type: Number, required: true },
  },
  {
    timestamps: true,
    collection: "budgets",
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

export default mongoose.models.Budget || mongoose.model("Budget", budgetSchema);
