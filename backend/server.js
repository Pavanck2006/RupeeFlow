
import dotenv from "dotenv";
dotenv.config();

import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import connectMongoDB from "./src/config/mongo.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();       // Existing JSON database
  await connectMongoDB();  // MongoDB Atlas connection

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
