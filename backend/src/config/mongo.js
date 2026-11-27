
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/User.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Safely migrate legacy users from backend/data/rupeeflow.json into MongoDB
 * without deleting or modifying the JSON database or backup files, and without
 * double-hashing existing bcrypt passwords.
 */
const migrateJsonUsersToMongo = async () => {
  try {
    const dataFile = path.join(__dirname, "..", "..", "data", "rupeeflow.json");
    if (!fs.existsSync(dataFile)) return;

    const raw = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    const legacyUsers = Array.isArray(raw.users) ? raw.users : [];
    if (legacyUsers.length === 0) return;

    let migratedCount = 0;
    for (const u of legacyUsers) {
      const normalizedEmail = u.email?.toLowerCase()?.trim();
      if (!normalizedEmail || !u.password) continue;

      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) continue;

      const doc = {
        name: (u.name || "User").trim(),
        email: normalizedEmail,
        password: u.password,
        currency: u.currency || "INR",
        theme: u.theme || "light",
        dateFormat: u.dateFormat || "dd MMM yyyy",
        role: u.role || "user",
        createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
        updatedAt: u.updatedAt ? new Date(u.updatedAt) : new Date(),
      };

      if (u._id && mongoose.Types.ObjectId.isValid(u._id)) {
        doc._id = new mongoose.Types.ObjectId(u._id);
      }

      // Insert directly into the collection so existing bcrypt hashes are preserved
      await User.collection.insertOne(doc);
      migratedCount++;
    }

    if (migratedCount > 0) {
      console.log(`Migrated ${migratedCount} legacy user(s) to MongoDB`);
    }
  } catch (error) {
    console.error("Legacy user migration warning:", error.message);
  }
};

const connectMongoDB = async () => {
  try {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGO_URI is not configured in environment variables");
    }
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await User.syncIndexes();
    await migrateJsonUsersToMongo();
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

export default connectMongoDB;
