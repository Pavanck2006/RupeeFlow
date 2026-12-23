import crypto from "node:crypto";
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => crypto.randomBytes(12).toString("hex"),
    },
    user: { type: String, default: null, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, enum: ["income", "expense"] },
    color: { type: String, default: "#64748b" },
    icon: { type: String, default: "Tag" },
    isDefault: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: "categories",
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

export default mongoose.models.Category ||
  mongoose.model("Category", categorySchema);
