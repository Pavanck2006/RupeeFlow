import "dotenv/config";
import mongoose from "mongoose";
import connectMongoDB from "../src/config/mongo.js";

try {
  await connectMongoDB();
} finally {
  await mongoose.disconnect();
}
